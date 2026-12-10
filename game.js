// Logika game di server: room, pemain, soal serentak, langkah, tangkap ayam.
// Server adalah "wasit": waktu, jawaban, langkah, dan urutan juara dihitung di sini.
import { randomBytes, randomInt } from 'node:crypto';
import { sanitizeLook } from './public/js/look.js';

export const MAX_PLAYERS = 100;
const TICK_MS = 100;
const COUNTDOWN_MS = 5000;
const REVEAL_MS = 3500;
const READY_MS = 3000;          // hitung mundur sebelum tiap soal berikutnya
const END_DELAY_MS = 4500;     // jeda setelah juara terakhir menangkap, supaya animasinya kelihatan
const HOST_SEND_MS = 200;

const tok = () => randomBytes(16).toString('hex');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const str = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// langkah dari sisa waktu saat menjawab benar
// langkah per jawaban: benar & cepat (sisa waktu >= 50%) = 3 (soal bonus: 5), benar lebih lambat = 2, salah = 1, tidak menjawab = 0
export function stepsFor(correct, frac, bonus) { return !correct ? 1 : frac >= 0.5 ? (bonus ? 5 : 3) : 2; }

// gambar soal (opsional): data URL gambar, maks ±600 KB per gambar
const IMG_RE = /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/;
const PATH_RE = /^\/quiz-img\/[a-z0-9-]+\.(jpg|jpeg|png|webp)$/;   // gambar bawaan di folder public/quiz-img
const cleanImg = v => typeof v === 'string' && v.length < 800000 && (IMG_RE.test(v) || PATH_RE.test(v)) ? v : null;
function withImg(q, x) { const img = cleanImg(x.img), imgAns = cleanImg(x.imgAns); if (img) q.img = img; if (imgAns) q.imgAns = imgAns; if (x.wajib === true) q.wajib = true; if (Number.isInteger(x.pos) && x.pos >= 1 && x.pos <= 300) q.pos = x.pos; return q; }

function sanitizeQuiz(q) {
  if (!q || typeof q !== 'object' || !Array.isArray(q.questions)) return null;
  const out = [];
  for (const x of q.questions.slice(0, 300)) {
    if (!x || typeof x !== 'object') continue;
    const text = str(x.text, 300);
    if (!text) continue;
    const t = Number(x.time);
    const time = Number.isFinite(t) && t > 0 ? clamp(Math.round(t), 5, 60) : null;
    if (x.type === 'BS') {
      if (x.answer !== 0 && x.answer !== 1) continue;
      out.push(withImg({ type: 'BS', text, options: ['Benar', 'Salah'], answer: x.answer, time }, x));
    } else {
      const raw = (Array.isArray(x.options) ? x.options : []).slice(0, 4).map(o => str(o, 120));
      if (!Number.isInteger(x.answer) || !raw[x.answer]) continue;
      const options = [], map = {};
      raw.forEach((o, i) => { if (o) { map[i] = options.length; options.push(o); } });
      if (options.length < 2) continue;
      out.push(withImg({ type: 'PG', text, options, answer: map[x.answer], time }, x));
    }
  }
  return out.length ? { title: str(q.title, 80) || 'Kuis', questions: out } : null;
}

// soal ber-"pos" (mis. tebak gambar) ditaruh tepat di nomor itu; nomor lain diisi acak dari "rest"
function placePinned(qs, wajib, rest, len) {
  const slots = new Array(len).fill(null), loose = [];
  for (const i of wajib) {
    const at = (qs[i].pos || 0) - 1;
    if (at >= 0 && at < len && slots[at] === null) slots[at] = i;
    else if (!qs[i].pos) loose.push(i);
  }
  const fill = shuffle([...loose, ...rest]);
  for (let k = 0; k < len && fill.length; k++) if (slots[k] === null) slots[k] = fill.pop();
  return slots.filter(i => i !== null);
}

export class GameServer {
  constructor(opts = {}) {
    this.verifyHost = opts.verifyHost || (() => true);
    this.rooms = new Map();
    setInterval(() => this.tick(), TICK_MS);
    setInterval(() => this.cleanup(), 60 * 1000);
  }

  attach(ws) {
    ws.on('message', raw => {
      let m;
      try { m = JSON.parse(raw); } catch { return; }
      if (!m || typeof m !== 'object' || typeof m.t !== 'string') return;
      try { this.handle(ws, m); } catch (e) { console.error('handle error', e); }
    });
    ws.on('close', () => this.onClose(ws));
  }

  send(ws, m) { if (ws && ws.readyState === 1) ws.send(JSON.stringify(m)); }
  toHost(room, m) { this.send(room.host, m); }
  toPlayers(room, m) { const s = JSON.stringify(m); for (const p of room.players.values()) if (p.ws && p.ws.readyState === 1) p.ws.send(s); }
  toPlayer(p, m) { this.send(p.ws, m); }

  newPin() {
    for (let i = 0; i < 1000; i++) {
      const pin = String(randomInt(100000, 1000000));
      if (!this.rooms.has(pin)) return pin;
    }
    throw new Error('PIN habis');
  }

  roomMsg(room, resumed = false) {
    return { t: 'room', pin: room.pin, hostToken: room.hostToken, title: room.quiz.title, count: room.quiz.questions.length, settings: room.settings, max: MAX_PLAYERS, resumed };
  }

  handle(ws, m) {
    // ---------------- HOST ----------------
    if (m.t === 'host_create') {
      if (!this.verifyHost(m.auth)) return this.send(ws, { t: 'auth_required' });
      const quiz = sanitizeQuiz(m.quiz);
      if (!quiz) return this.send(ws, { t: 'error', msg: 'Kuis tidak punya soal yang valid.' });
      const st = m.settings || {};
      const settings = {
        total: clamp(Math.round(+st.total || 15), 5, 40),    // jumlah soal per sesi
        dist: clamp(Math.round(+st.dist || 30), 15, 60),     // jarak ke ayam (langkah)
        winners: clamp(Math.round(+st.winners || 5), 1, 10), // game berakhir setelah sekian orang menangkap ayam
        time: clamp(Math.round(+st.time || 15), 5, 60)
      };
      const pin = this.newPin();
      const room = {
        pin, hostToken: tok(), host: ws, quiz, settings, players: new Map(), status: 'lobby',
        lastActive: Date.now(), hostGoneAt: null, nextId: 1, queue: [], results: null,
        events: [], dirty: true, lastHostSend: 0
      };
      this.rooms.set(pin, room);
      ws.role = 'host'; ws.pin = pin;
      this.send(ws, this.roomMsg(room));
      this.sendLobby(room);
      return;
    }
    if (m.t === 'host_resume') {
      const room = this.rooms.get(String(m.pin));
      if (!room || room.hostToken !== m.hostToken) return this.send(ws, { t: 'host_gone' });
      if (room.host && room.host !== ws) { try { room.host.close(); } catch { } }
      room.host = ws; room.hostGoneAt = null; ws.role = 'host'; ws.pin = room.pin;
      this.send(ws, this.roomMsg(room, true));
      this.sendLobby(room);
      if (room.status !== 'lobby' && room.status !== 'ended') {
        this.send(ws, this.gameInit(room));
        if (room.cur) this.send(ws, this.hostQuestion(room, Date.now()));
        if (room.status === 'reveal') this.send(ws, this.revealMsg(room));
        if (room.status === 'ready') this.send(ws, this.readyMsg(room, Date.now()));
        this.send(ws, { t: 'hold', on: !!room.hold });
        room.dirty = true;
      }
      if (room.status === 'ended') this.send(ws, { t: 'results', results: room.results, players: this.playerList(room) });
      return;
    }

    if (ws.role === 'host') {
      const room = this.rooms.get(ws.pin);
      if (!room || room.host !== ws) return;
      room.lastActive = Date.now();
      if (m.t === 'host_start' && room.status === 'lobby') return this.startGame(room);
      if (m.t === 'host_skip' && room.status === 'question') return this.closeQuestion(room, Date.now());
      // Lanjutkan: tutup soal sekarang / langsung ke hitung mundur / langsung mulai soal
      if (m.t === 'host_next') {
        const now = Date.now();
        room.hold = false;
        if (room.status === 'question') this.closeQuestion(room, now);
        else if (room.status === 'reveal') this.advance(room, now);
        else if (room.status === 'ready') this.nextQuestion(room, now);
        this.toHost(room, { t: 'hold', on: false });
        return;
      }
      // Tahan: jeda setelah kunci jawaban (tidak otomatis lanjut) sampai host klik Lanjutkan
      if (m.t === 'host_hold' && !['lobby', 'ended'].includes(room.status)) {
        room.hold = !room.hold;
        this.toHost(room, { t: 'hold', on: room.hold });
        return;
      }
      if (m.t === 'host_end' && !['lobby', 'ended'].includes(room.status)) return this.endGame(room);
      if (m.t === 'host_restart' && room.status === 'ended') return this.backToLobby(room);
      if (m.t === 'host_kick') {
        const p = room.players.get(m.id);
        if (p && room.status === 'lobby') {
          this.toPlayer(p, { t: 'kicked' });
          if (p.ws) p.ws.player = null;
          room.players.delete(p.id);
          this.sendLobby(room);
        }
        return;
      }
      if (m.t === 'host_close') {
        this.toPlayers(room, { t: 'closed' });
        this.rooms.delete(room.pin);
        return;
      }
      return;
    }

    // ---------------- PEMAIN ----------------
    if (m.t === 'join') {
      const room = this.rooms.get(str(m.pin, 6));
      if (!room) return this.send(ws, { t: 'join_error', msg: 'PIN tidak ditemukan. Cek lagi ya.' });
      if (m.token) {
        const p = [...room.players.values()].find(x => x.token === m.token);
        if (p) {
          if (p.ws && p.ws !== ws) { p.ws.player = null; try { p.ws.close(); } catch { } }
          p.ws = ws; p.connected = true; ws.role = 'player'; ws.player = p; ws.pin = room.pin;
          this.send(ws, { t: 'joined', id: p.id, token: p.token, name: p.name, look: p.look, pin: room.pin });
          this.syncPlayer(room, p);
          if (room.status === 'lobby') this.sendLobby(room);
          room.dirty = true;
          return;
        }
      }
      if (room.status !== 'lobby') return this.send(ws, { t: 'join_error', msg: 'Permainan sudah dimulai. Tunggu ronde berikutnya.' });
      if (room.players.size >= MAX_PLAYERS) return this.send(ws, { t: 'join_error', msg: `Room penuh (maksimal ${MAX_PLAYERS} pemain).` });
      let name = str(m.name, 16);
      if (!name) return this.send(ws, { t: 'join_error', msg: 'Nama belum diisi.' });
      const names = new Set([...room.players.values()].map(p => p.name.toLowerCase()));
      if (names.has(name.toLowerCase())) {
        let i = 2; while (names.has(`${name} ${i}`.toLowerCase())) i++;
        name = `${name.slice(0, 13)} ${i}`;
      }
      const p = this.newPlayer(room, name, sanitizeLook(m.look));
      p.ws = ws; ws.role = 'player'; ws.player = p; ws.pin = room.pin;
      room.players.set(p.id, p);
      room.lastActive = Date.now();
      this.send(ws, { t: 'joined', id: p.id, token: p.token, name: p.name, look: p.look, pin: room.pin });
      this.syncPlayer(room, p);
      this.sendLobby(room);
      return;
    }

    const p = ws.player;
    if (!p) return;
    const room = this.rooms.get(ws.pin);
    if (!room) return;

    if (m.t === 'answer') {
      if (room.status === 'question' && room.cur && !p.place && p.ans === null && Number.isInteger(m.c)) this.answer(room, p, m.c, Date.now());
      return;
    }
    if (m.t === 'look' && room.status === 'lobby') {
      p.look = sanitizeLook(m.look);
      this.toPlayer(p, { t: 'lobby', name: p.name, look: p.look });
      this.sendLobby(room);
    }
  }

  onClose(ws) {
    if (ws.role === 'host') {
      const room = this.rooms.get(ws.pin);
      if (room && room.host === ws) { room.host = null; room.hostGoneAt = Date.now(); }
    } else if (ws.role === 'player' && ws.player) {
      const p = ws.player;
      if (p.ws === ws) {
        p.connected = false; p.ws = null;
        const room = this.rooms.get(ws.pin);
        if (room) { room.dirty = true; if (room.status === 'lobby') this.sendLobby(room); }
      }
    }
  }

  newPlayer(room, name, look) {
    const p = { id: room.nextId++, token: tok(), name, look, ws: null, connected: true };
    this.resetPlayer(p);
    return p;
  }

  resetPlayer(p) {
    Object.assign(p, { pos: 0, score: 0, correct: 0, answered: 0, place: 0, caughtAt: null, ans: null, rank: 0, lastSteps: 0 });
  }

  playerList(room) {
    return [...room.players.values()].map(p => ({ id: p.id, name: p.name, look: p.look, on: p.connected }));
  }

  sendLobby(room) {
    this.toHost(room, { t: 'lobby', status: room.status, max: MAX_PLAYERS, players: this.playerList(room) });
  }

  gameInit(room) {
    return {
      t: 'game_init', dist: room.settings.dist, total: room.totalQ, winners: room.winnersTarget,
      status: room.status, startIn: Math.max(0, (room.startAt || 0) - Date.now()), qn: room.qn,
      players: this.playerList(room)
    };
  }

  meInfo(room, p) {
    return { pos: p.pos, dist: room.settings.dist, rank: p.rank, total: room.players.size, score: p.score, place: p.place };
  }

  syncPlayer(room, p) {
    if (room.status === 'lobby') return this.toPlayer(p, { t: 'lobby', name: p.name, look: p.look });
    if (room.status === 'ended') return this.toPlayer(p, this.endMsg(room, p));
    this.toPlayer(p, { ...this.gameInit(room), me: this.meInfo(room, p) });
    if (p.place) return this.toPlayer(p, { t: 'caught', place: p.place, me: this.meInfo(room, p) });
    if (room.status === 'question' && room.cur) {
      if (p.ans === null) this.toPlayer(p, this.playerQuestion(room, Date.now()));
      else this.toPlayer(p, { t: 'wait', n: room.qn, of: room.totalQ, me: this.meInfo(room, p) });
    }
    if (room.status === 'ready') return this.toPlayer(p, this.readyMsg(room, Date.now()));
    if (room.status === 'reveal') this.toPlayer(p, { t: 'reveal', answerText: this.curQ(room).options[this.curQ(room).answer], imgAns: this.curQ(room).imgAns || null, me: this.meInfo(room, p) });
  }

  // ---------------- PERMAINAN ----------------
  startGame(room) {
    for (const p of [...room.players.values()]) if (!p.connected) room.players.delete(p.id);
    if (room.players.size === 0) return this.toHost(room, { t: 'error', msg: 'Belum ada pemain yang masuk.' });
    for (const p of room.players.values()) this.resetPlayer(p);
    // kalau kuis punya soal lebih sedikit dari pengaturan, sesi memakai semua soal kuis (tanpa mengulang)
    room.totalQ = Math.min(room.settings.total, room.quiz.questions.length);
    room.sessionQ = this.buildSession(room);
    room.winnersTarget = Math.min(room.settings.winners, room.players.size);
    room.bonusSet = this.pickBonus(room.totalQ);
    room.hold = false;
    room.qn = 0; room.cur = null; room.catches = 0; room.endAt = null; room.results = null; room.events = [];
    room.status = 'countdown';
    room.startAt = Date.now() + COUNTDOWN_MS;
    this.rank(room);
    const init = this.gameInit(room);
    this.toHost(room, init);
    for (const p of room.players.values()) this.toPlayer(p, { ...init, me: this.meInfo(room, p) });
    this.sendLobby(room);
    room.dirty = true;
  }

  // soal bonus: sekitar 1 dari 5 soal, diacak, tidak pernah soal pertama, tidak berurutan
  pickBonus(total) {
    const want = Math.max(1, Math.round(total / 5)), set = new Set();
    const pool = shuffle(Array.from({ length: Math.max(0, total - 1) }, (_, i) => i + 2));
    for (const n of pool) { if (set.size >= want) break; if (!set.has(n - 1) && !set.has(n + 1)) set.add(n); }
    return set;
  }

  curQ(room) { return room.quiz.questions[room.cur.idx]; }

  readyMsg(room, now) {
    const n = room.qn + 1;
    return { t: 'ready', n, of: room.totalQ, bonus: room.bonusSet?.has(n) || false, remain: Math.max(0, room.readyUntil - now) };
  }
  // setelah kunci jawaban: selesai, atau hitung mundur 3 detik ke soal berikutnya
  advance(room, now) {
    const left = [...room.players.values()].some(p => !p.place);
    if (room.endAt) return; // tunggu animasi tangkap selesai
    if (!left || room.qn >= room.totalQ) { room.endAt = now + (left ? 1200 : END_DELAY_MS); return; }
    room.status = 'ready';
    room.readyUntil = now + READY_MS;
    const msg = this.readyMsg(room, now);
    this.toHost(room, msg);
    for (const p of room.players.values()) if (!p.place) this.toPlayer(p, msg);
    room.dirty = true;
  }

  // susunan soal satu sesi: soal wajib selalu ikut, sisanya diambil dari antrean acak tanpa pengulangan
  // (antrean berlanjut antar-ronde, baru diulang kalau bank soal habis). Urutan akhirnya diacak, kecuali soal ber-"pos" yang tepat di nomornya.
  buildSession(room) {
    const qs = room.quiz.questions;
    const wajib = qs.map((q, i) => q.wajib || q.pos ? i : -1).filter(i => i >= 0)
      .filter(i => !qs[i].pos || qs[i].pos <= room.totalQ).slice(0, room.totalQ);
    const others = qs.map((q, i) => q.wajib || q.pos ? -1 : i).filter(i => i >= 0);
    const pick = [];
    while (pick.length < room.totalQ - wajib.length && others.length) {
      if (!room.queue.length) room.queue = shuffle(others.slice());
      const i = room.queue.pop();
      if (!pick.includes(i)) pick.push(i);
      else if (pick.length >= others.length) break;
    }
    return placePinned(qs, wajib, pick, wajib.length + pick.length).reverse(); // dipakai dengan pop()
  }

  nextQuestion(room, now) {
    if (!room.sessionQ || !room.sessionQ.length) room.sessionQ = this.buildSession(room);
    const idx = room.sessionQ.pop();
    const q = room.quiz.questions[idx];
    const limit = q.time || room.settings.time;
    room.qn++;
    room.cur = { idx, limit, start: now, deadline: now + limit * 1000, lastAnswerAt: 0, counts: q.options.map(() => 0), bonus: room.bonusSet?.has(room.qn) || false };
    room.status = 'question';
    for (const p of room.players.values()) p.ans = null;
    this.toHost(room, this.hostQuestion(room, now));
    const pq = this.playerQuestion(room, now);
    for (const p of room.players.values()) if (!p.place) this.toPlayer(p, pq);
    room.dirty = true;
  }

  hostQuestion(room, now) {
    const q = this.curQ(room);
    return { t: 'q', n: room.qn, of: room.totalQ, bonus: room.cur.bonus, type: q.type, text: q.text, options: q.options, limit: room.cur.limit, remain: Math.max(0, room.cur.deadline - now), status: room.status, img: q.img || null };
  }
  playerQuestion(room, now) {
    const q = this.curQ(room);
    return { t: 'question', n: room.qn, of: room.totalQ, bonus: room.cur.bonus, type: q.type, text: q.text, options: q.options, limit: room.cur.limit, remain: Math.max(0, room.cur.deadline - now), img: q.img || null };
  }

  answer(room, p, choice, now) {
    const q = this.curQ(room), cur = room.cur;
    if (choice < 0 || choice >= q.options.length) return;
    const correct = choice === q.answer;
    const frac = clamp((cur.deadline - now) / (cur.limit * 1000), 0, 1);
    p.ans = choice; p.answered++; cur.lastAnswerAt = now; cur.counts[choice]++;
    const bonus = !!cur.bonus;
    let steps = stepsFor(correct, frac, bonus), points = 0;
    if (correct) {
      points = Math.round((500 + 500 * frac) * (bonus ? 2 : 1));
      p.correct++; p.score += points;
    }
    const before = p.pos;
    p.pos = Math.min(room.settings.dist, p.pos + steps);
    steps = p.pos - before;
    p.lastSteps = steps;
    if (p.pos >= room.settings.dist && !p.place) {
      p.place = ++room.catches; p.caughtAt = now;
      room.events.push({ k: 'catch', id: p.id, s: steps, pl: p.place, ok: correct ? 1 : 0 });
      if (room.catches >= room.winnersTarget && !room.endAt) { room.endAt = now + END_DELAY_MS; room.freezeAfter = true; }
    } else room.events.push({ k: correct ? 'ok' : 'no', id: p.id, s: steps, b: bonus && correct && steps >= 4 ? 1 : 0 });
    this.rank(room);
    this.toPlayer(p, {
      t: 'feedback', correct, timeout: false, steps, points, bonus, answerText: q.options[q.answer],
      caught: !!p.place, me: this.meInfo(room, p)
    });
    room.dirty = true;
    if (room.freezeAfter) { room.freezeAfter = false; this.closeQuestion(room, now, true); }
  }

  closeQuestion(room, now, over = false) {
    if (room.status !== 'question') return;
    const q = this.curQ(room);
    for (const p of room.players.values()) {
      if (p.place || p.ans !== null) continue;
      p.ans = -1;
      if (over) { this.toPlayer(p, { t: 'over', me: this.meInfo(room, p) }); continue; }
      if (p.connected) room.events.push({ k: 'to', id: p.id });
      this.toPlayer(p, { t: 'feedback', correct: false, timeout: true, steps: 0, points: 0, answerText: q.options[q.answer], me: this.meInfo(room, p) });
    }
    room.status = 'reveal';
    room.revealUntil = now + REVEAL_MS;
    this.toHost(room, this.revealMsg(room));
    for (const p of room.players.values()) {
      if (p.place) continue;
      this.toPlayer(p, { t: 'reveal', answerText: q.options[q.answer], imgAns: q.imgAns || null, me: this.meInfo(room, p) });
    }
    room.dirty = true;
  }

  revealMsg(room) {
    const q = this.curQ(room);
    return { t: 'reveal', answer: q.answer, answerText: q.options[q.answer], counts: room.cur.counts, n: room.qn, of: room.totalQ, imgAns: q.imgAns || q.img || null };
  }

  rank(room) {
    const sorted = [...room.players.values()].sort((a, b) => {
      if (a.place && b.place) return a.place - b.place;
      if (a.place) return -1;
      if (b.place) return 1;
      return b.pos - a.pos || b.score - a.score || a.id - b.id;
    });
    sorted.forEach((p, i) => p.rank = i + 1);
    room.order = sorted;
    return sorted;
  }

  tick() {
    const now = Date.now();
    for (const room of this.rooms.values()) {
      if (room.status === 'lobby' || room.status === 'ended') continue;
      if (room.endAt && now >= room.endAt) { this.endGame(room); continue; }
      if (room.status === 'countdown' && now >= room.startAt) {
        this.toHost(room, { t: 'go' }); this.toPlayers(room, { t: 'go' });
        this.nextQuestion(room, now);
      } else if (room.status === 'question') {
        const active = [...room.players.values()].filter(p => !p.place && p.connected);
        const allIn = active.length > 0 && active.every(p => p.ans !== null);
        const nobody = active.length === 0;
        if (now > room.cur.deadline + 300 || (allIn && now - room.cur.lastAnswerAt > 900) || (nobody && !room.endAt)) this.closeQuestion(room, now);
      } else if (room.status === 'reveal' && now >= room.revealUntil && !room.hold) {
        this.advance(room, now);
      } else if (room.status === 'ready' && now >= room.readyUntil) {
        this.nextQuestion(room, now);
      }
      if (room.status !== 'ended' && (room.dirty || now - room.lastHostSend > 1000) && now - room.lastHostSend >= HOST_SEND_MS) this.sendHostTick(room, now);
    }
  }

  sendHostTick(room, now) {
    room.lastHostSend = now; room.dirty = false;
    const order = room.order || this.rank(room);
    let answered = 0, active = 0;
    for (const p of order) { if (!p.place && p.connected) { active++; if (p.ans !== null && p.ans !== -1) answered++; } }
    this.toHost(room, {
      t: 'tk',
      // [id, langkah, nilai, juara ke-, online, sudah jawab]
      c: order.map(p => [p.id, p.pos, p.score, p.place, p.connected ? 1 : 0, p.ans !== null && p.ans !== -1 ? 1 : 0]),
      ev: room.events, ans: answered, act: active, ending: room.endAt ? Math.max(0, room.endAt - now) : null
    });
    room.events = [];
  }

  ranking(room) {
    return this.rank(room).map((p, i) => ({
      id: p.id, name: p.name, look: p.look, rank: i + 1, place: p.place, pos: p.pos,
      score: p.score, correct: p.correct, answered: p.answered
    }));
  }

  endMsg(room, p) {
    const me = room.results.find(r => r.id === p.id);
    return { t: 'end', rank: me ? me.rank : null, total: room.results.length, dist: room.settings.dist, me, top: room.results.filter(r => r.place).slice(0, 10) };
  }

  endGame(room) {
    room.status = 'ended'; room.endAt = null; room.cur = null;
    room.results = this.ranking(room);
    this.sendHostTick(room, Date.now());
    this.toHost(room, { t: 'results', results: room.results, players: this.playerList(room) });
    for (const p of room.players.values()) this.toPlayer(p, this.endMsg(room, p));
  }

  backToLobby(room) {
    for (const p of [...room.players.values()]) {
      if (!p.connected) { room.players.delete(p.id); continue; }
      this.resetPlayer(p);
    }
    room.status = 'lobby'; room.results = null; room.order = null; room.cur = null;
    for (const p of room.players.values()) this.syncPlayer(room, p);
    this.sendLobby(room);
  }

  cleanup() {
    const now = Date.now();
    for (const [pin, room] of this.rooms) {
      const hostGoneLong = room.hostGoneAt && now - room.hostGoneAt > 30 * 60 * 1000;
      const idle = now - room.lastActive > 4 * 60 * 60 * 1000 && (room.status === 'lobby' || room.status === 'ended');
      if (hostGoneLong || idle) {
        this.toPlayers(room, { t: 'closed' });
        this.rooms.delete(pin);
      }
    }
  }
}
