import { Net } from './net.js';
import { initAdmin, toast, modal, esc } from './admin.js';
import { shirtColor, LOOK } from './look.js';
import { sfx, startMusic, stopMusic, musicLevel, bindMuteButton } from './sound.js';

const $ = s => document.querySelector(s);
const SESSION = 'ta_host_session';
const MEDAL = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟'];
const HAT_ICON = { Topi: '🧢', Kupluk: '🧶', Caping: '👒', Koboi: '🤠', Mahkota: '👑' };
let field = null, Field3D = null, fieldReady = false;
let roomInfo = null, game = null, players = [], names = new Map();
let lastTick = null, questionOpen = false, autoMode = true, joinBase = location.origin;

function show(id) {
  // lagu jalan di lobby & permainan, berhenti di panel admin/login
  if (id === 'v-lobby' || id === 'v-game') startMusic(); else stopMusic();
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === id));
  if (field) field.active = id === 'v-game';
}

const net = new Net(onMsg, ok => { if (!ok && roomInfo) toast('Koneksi terputus, menyambung ulang…', 2000); });
net.onOpen = () => {
  const s = JSON.parse(sessionStorage.getItem(SESSION) || 'null');
  if (s) net.send({ t: 'host_resume', pin: s.pin, hostToken: s.hostToken });
};

fetch('/api/info').then(r => r.json()).then(info => {
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  if (info.publicUrl) joinBase = info.publicUrl.replace(/\/$/, '');
  else if (local && info.lanUrls.length) {
    joinBase = info.lanUrls[0];
    $('#lan-hint').textContent = 'Mode uji lokal: HP harus terhubung ke WiFi yang sama dengan laptop ini.' +
      (info.lanUrls.length > 1 ? ' Kalau tidak bisa, coba: ' + info.lanUrls.slice(1).map(u => u.replace('http://', '')).join(', ') : '');
  }
  if (roomInfo) renderJoin();
}).catch(() => {});

initAdmin({
  onPlay(quiz, settings) {
    sessionStorage.removeItem(SESSION);
    net.send({ t: 'host_create', quiz, settings, auth: authToken });
  }
});

// ---------- login host ----------
const AUTH = 'ta_host_auth';
let authToken = localStorage.getItem(AUTH) || '';
async function checkAuth() {
  try {
    const r = await fetch('/api/host-auth', { headers: { 'x-host-token': authToken } });
    const j = await r.json();
    $('#btn-logout').classList.toggle('hidden', !j.required);
    return !j.required || j.valid;
  } catch { return false; }
}
function showLogin(msg = '') { $('#lg-err').textContent = msg; show('v-login'); setTimeout(() => $('#lg-email').focus(), 50); }
checkAuth().then(ok => { if (roomInfo) return; ok ? show('v-admin') : showLogin(); });
$('#login-form').onsubmit = async e => {
  e.preventDefault();
  $('#lg-btn').disabled = true; $('#lg-err').textContent = '';
  try {
    const r = await fetch('/api/host-login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: $('#lg-email').value, password: $('#lg-pass').value }) });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || 'Gagal masuk');
    authToken = j.token; localStorage.setItem(AUTH, authToken);
    $('#lg-pass').value = '';
    show('v-admin');
  } catch (err) { $('#lg-err').textContent = err.message; }
  finally { $('#lg-btn').disabled = false; }
};
$('#btn-logout').onclick = () => { authToken = ''; localStorage.removeItem(AUTH); showLogin(); };

// ---------- lobby ----------
function renderJoin() {
  const pin = roomInfo.pin;
  $('#join-url').textContent = joinBase.replace(/^https?:\/\//, '');
  $('#pin').textContent = pin;
  $('#qr').src = '/api/qr?text=' + encodeURIComponent(`${joinBase}/?pin=${pin}`);
  $('#hud-pin').textContent = 'PIN ' + pin;
}
function avatar(p) {
  const hat = LOOK.hat.list[p.look.hat];
  return `<span class="ava" style="background:${esc(shirtColor(p.look))}">${HAT_ICON[hat] || ''}</span>`;
}
function renderLobby() {
  $('#p-count').textContent = players.length;
  $('#player-grid').innerHTML = players.length
    ? players.map(p => `<div class="chip ${p.on ? '' : 'off'}">${avatar(p)}${esc(p.name)}<button title="Keluarkan" data-kick="${p.id}">✕</button></div>`).join('')
    : '<div class="waiting">Menunggu pemain masuk…</div>';
  $('#btn-start').disabled = !players.some(p => p.on);
}
$('#player-grid').onclick = e => { const b = e.target.closest('[data-kick]'); if (b) net.send({ t: 'host_kick', id: +b.dataset.kick }); };
$('#btn-start').onclick = () => net.send({ t: 'host_start' });
$('#btn-cancel').onclick = async () => {
  const ok = await modal('<h3>Batalkan room?</h3><p>Semua pemain akan dikeluarkan.</p>', [{ label: 'Tidak', cls: 'ghost', value: false }, { label: 'Batalkan', cls: 'danger', value: true }]);
  if (!ok) return;
  net.send({ t: 'host_close' }); sessionStorage.removeItem(SESSION); roomInfo = null; show('v-admin');
};

// ---------- kontrol permainan ----------
$('#btn-end').onclick = async () => {
  const ok = await modal('<h3>Akhiri permainan sekarang?</h3><p>Peringkat dihitung dari posisi saat ini.</p>', [{ label: 'Lanjut main', cls: 'ghost', value: false }, { label: 'Akhiri', cls: 'danger', value: true }]);
  if (ok) net.send({ t: 'host_end' });
};
$('#btn-next').onclick = () => net.send({ t: 'host_next' });
$('#btn-hold').onclick = () => net.send({ t: 'host_hold' });
let holding = false;
function setHold(on) {
  holding = on;
  const b = $('#btn-hold');
  b.classList.toggle('on', on);
  b.textContent = on ? '⏸ Ditahan' : '⏸ Tahan';
  if (on && !questionOpen) $('#q-time').textContent = '⏸';
}
$('#btn-again').onclick = () => net.send({ t: 'host_restart' });
$('#btn-home').onclick = () => { net.send({ t: 'host_close' }); sessionStorage.removeItem(SESSION); roomInfo = null; show('v-admin'); };
$('#btn-table').onclick = () => $('#table-panel').classList.remove('hidden');
$('#btn-table-close').onclick = () => $('#table-panel').classList.add('hidden');
document.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { autoMode = false; setMode(b.dataset.mode); });
function setMode(mode) {
  if (!field) return;
  field.setMode(mode);
  document.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('on', b.dataset.mode === field.mode));
}
$('#btn-full').onclick = () => { $('#fullboard').classList.remove('hidden'); if (lastTick) renderFullBoard(lastTick); };
$('#btn-full-close').onclick = () => $('#fullboard').classList.add('hidden');
window.addEventListener('keydown', e => {
  if (!$('#v-game').classList.contains('active') || e.target.tagName === 'INPUT') return;
  if (e.key === 'l' || e.key === 'L') $('#fullboard').classList.toggle('hidden');
});

function onMsg(m) {
  switch (m.t) {
    case 'room':
      roomInfo = m;
      sessionStorage.setItem(SESSION, JSON.stringify({ pin: m.pin, hostToken: m.hostToken }));
      $('#lobby-title').textContent = m.title;
      $('#lobby-sub').textContent = `${m.count} soal di bank • ${Math.min(m.settings.total, m.count)} soal per sesi • ayam di ${m.settings.dist} langkah • selesai setelah ${m.settings.winners} orang dapat ayam • ${m.settings.time} dtk/soal`;
      $('#p-max').textContent = m.max;
      renderJoin();
      if (!m.resumed) show('v-lobby');
      break;
    case 'host_gone': sessionStorage.removeItem(SESSION); break;
    case 'auth_required':
      authToken = ''; localStorage.removeItem(AUTH);
      showLogin('Sesi login habis. Silakan masuk lagi.');
      break;
    case 'lobby':
      players = m.players;
      renderLobby();
      if (m.status === 'lobby') { resetGameUI(); show('v-lobby'); }
      break;
    case 'game_init': startGame(m); break;
    case 'go': $('#countdown').innerHTML = 'MULAI!'; setTimeout(() => $('#countdown').classList.add('hidden'), 900); if (autoMode && field && fieldReady) setMode('front'); break;
    case 'q': onQuestion(m); break;
    case 'ready': onReady(m); break;
    case 'hold': setHold(m.on); break;
    case 'reveal': onReveal(m); break;
    case 'tk': onTick(m); break;
    case 'results': showResults(m); break;
    case 'error': modal(`<h3>Ups</h3><p>${esc(m.msg)}</p>`, [{ label: 'Oke', value: 0 }]); break;
  }
}

function resetGameUI() {
  $('#winners-ui').classList.add('hidden'); $('#table-panel').classList.add('hidden'); $('#fullboard').classList.add('hidden');
  $('#qbox').classList.add('hidden'); $('#hud-end').classList.add('hidden'); setHold(false);
  $('#board').classList.remove('hidden'); $('#game-controls').classList.remove('hidden'); $('#feed').innerHTML = '';
}

async function startGame(m) {
  const recvAt = performance.now();
  game = m; names = new Map(m.players.map(p => [p.id, p]));
  resetGameUI();
  show('v-game');
  if (!field) {
    try {
      ({ Field3D } = await import('./field3d.js'));
      field = new Field3D($('#scene'));
      field.onCamLabel = l => { $('#hud-cam').textContent = '🎥 ' + l; };
    } catch (e) {
      console.error(e);
      modal('<h3>Tampilan 3D gagal dimuat</h3><p>Coba buka di Chrome/Edge terbaru di laptop.</p>', [{ label: 'Oke', value: 0 }]);
      return;
    }
  }
  field.active = true;
  fieldReady = false;
  $('#hud-cam').textContent = '⏳ Memuat karakter…';
  await field.setup(m.players, m.dist);
  fieldReady = true;
  autoMode = true;
  setMode(m.status === 'countdown' ? 'all' : 'front');
  feed(`🐔 ${m.players.length} peserta, ayam menunggu di <b>${m.dist} langkah</b>. Juara: <b>${m.winners}</b> orang pertama!`);
  if (m.status === 'countdown') {
    const cd = $('#countdown'); cd.classList.remove('hidden');
    const endAt = recvAt + m.startIn;
    const step = () => {
      const left = Math.ceil((endAt - performance.now()) / 1000);
      if (left <= 0 || cd.classList.contains('hidden')) return;
      if (cd.dataset.n !== String(left)) { cd.dataset.n = left; sfx.tick(); }
      cd.innerHTML = `${left}<small>Siap-siap tangkap ayammu!</small>`;
      requestAnimationFrame(step);
    };
    step();
  } else $('#countdown').classList.add('hidden');
  if (lastTick && lastTick.c) field.update(lastTick, false);
}

// ---------- soal ----------
let qDeadline = 0, qLimit = 1, qOptsCount = 0;
// hitung mundur 3 detik sebelum soal berikutnya
let readyTimer = 0;
function onReady(m) {
  questionOpen = false;
  $('#qbox').classList.add('hidden');
  const cd = $('#countdown'); cd.classList.remove('hidden');
  const endAt = performance.now() + m.remain;
  const label = `Soal ${m.n}/${m.of}${m.bonus ? ' • ⭐ SOAL BONUS!' : ''}`;
  cancelAnimationFrame(readyTimer);
  const step = () => {
    const left = Math.ceil((endAt - performance.now()) / 1000);
    if (left <= 0 || cd.classList.contains('hidden')) return;
    if (cd.dataset.n !== String(left)) { cd.dataset.n = left; sfx.tick(); }
    cd.innerHTML = `${left}<small>${label}</small>`;
    readyTimer = requestAnimationFrame(step);
  };
  step();
}
function onQuestion(m) {
  questionOpen = m.status !== 'reveal';
  if (questionOpen) { sfx.go(); musicLevel(0.55); }
  if (questionOpen) { $('#countdown').classList.add('hidden'); cancelAnimationFrame(readyTimer); }
  const box = $('#qbox');
  box.classList.remove('hidden', 'reveal');
  $('#q-meta').textContent = `Soal ${m.n}/${m.of}`;
  $('#q-bonus').classList.toggle('hidden', !m.bonus);
  box.classList.toggle('bonus', !!m.bonus);
  if (m.bonus && m.status !== 'reveal') feed('⭐ <b>SOAL BONUS!</b> Jawab cepat & benar = lari 5 langkah!', true);
  $('#q-text').textContent = m.text;
  setQImg(m.img, false);
  qLimit = m.limit * 1000; qDeadline = performance.now() + m.remain;
  qOptsCount = m.options.length;
  $('#q-opts').innerHTML = m.options.map((o, i) => `<span data-i="${i}"><i>${m.type === 'BS' ? (i ? '✖' : '✔') : 'ABCD'[i]}</i>${esc(o)}</span>`).join('');
}
// gambar soal: teka-teki saat soal berjalan, gambar asli saat jawaban dibuka
function setQImg(src, answer) {
  const box = $('#q-img');
  box.classList.toggle('hidden', !src);
  box.classList.toggle('ans', !!answer);
  if (src) { box.querySelector('img').src = src; $('#q-img-tag').textContent = answer ? '✨ Jawabannya!' : '❓ Tebak!'; }
}
function onReveal(m) {
  if (m.imgAns) setQImg(m.imgAns, true);
  musicLevel(1);
  questionOpen = false;
  $('#qbox').classList.add('reveal');
  $('#q-time').textContent = '✔';
  $('#q-bar').style.width = '0%';
  document.querySelectorAll('#q-opts span').forEach((s, i) => {
    s.classList.toggle('ok', i === m.answer); s.classList.toggle('dim', i !== m.answer);
    s.insertAdjacentHTML('beforeend', ` <i>(${m.counts?.[i] ?? 0})</i>`);
  });
  // setelah soal pertama, kamera pindah ke jalur terdepan saja
}
function animate() {
  requestAnimationFrame(animate);
  if (!questionOpen) return;
  const left = Math.max(0, qDeadline - performance.now());
  $('#q-bar').style.width = (100 * left / qLimit) + '%';
  $('#q-time').textContent = Math.ceil(left / 1000);
}
animate();

// ---------- data live ----------
function feed(html, big) {
  const f = $('#feed');
  const d = document.createElement('div'); d.className = 'feed-item' + (big ? ' big' : ''); d.innerHTML = html;
  f.prepend(d);
  while (f.children.length > 5) f.lastChild.remove();
  setTimeout(() => d.remove(), big ? 9000 : 6000);
}

let lastBoard = 0;
function onTick(m) {
  lastTick = m;
  if (!field || !game || !fieldReady) return;
  field.update(m, questionOpen);
  const all = m.act > 0 && m.ans >= m.act;
  const badge = $('#q-ans');
  badge.textContent = all ? `✅ Semua sudah jawab (${m.ans}/${m.act})` : `✍️ ${m.ans}/${m.act} sudah jawab`;
  badge.classList.toggle('all', all && questionOpen);
  for (const e of m.ev || []) {
    const p = names.get(e.id); if (!p) continue;
    if (e.b) sfx.bonus();
    if (e.k === 'catch') { sfx.catch(); sfx.cheer(); }
    if (e.b) feed(`⭐ <b>${esc(p.name)}</b> dapat bonus, lari 5 langkah!`);
    if (e.k === 'catch') feed(`🐔 <b>${esc(p.name)}</b> menangkap ayamnya! ${MEDAL[e.pl - 1] || ''} Juara ${e.pl}`, true);
  }
  const end = $('#hud-end');
  if (m.ending != null) { end.classList.remove('hidden'); end.textContent = `🏁 Selesai dalam ${Math.ceil(m.ending / 1000)} dtk`; }
  else end.classList.add('hidden');
  const now = performance.now();
  if (now - lastBoard > 250) {
    lastBoard = now;
    renderBoard(m);
    if (!$('#fullboard').classList.contains('hidden')) renderFullBoard(m);
  }
}

function renderBoard(m) {
  const D = game.dist;
  const rows = m.c.slice(0, 10).map(([id, pos, score, place, on], i) => {
    const p = names.get(id); if (!p) return '';
    const left = place ? `🐔 ${MEDAL[place - 1] || '#' + place}` : `${D - pos} lagi`;
    return `<div class="row ${place ? 'caught' : ''} ${on ? '' : 'off'}"><span class="rk">${i + 1}</span><span class="dot" style="background:${esc(shirtColor(p.look))}"></span>
      <span class="nmw"><div class="nm">${esc(p.name)}</div><div class="bar"><div style="width:${Math.round(100 * pos / D)}%"></div></div></span>
      <span class="lf">${left}</span><span class="sc">${score}</span></div>`;
  }).join('');
  $('#board').innerHTML = `<div class="title"><span>PERINGKAT LIVE</span><span>${m.c.length} PEMAIN</span></div>${rows}`;
}

function renderFullBoard(m) {
  const D = game.dist;
  $('#fb-sub').textContent = `${m.c.length} pemain • ayam di ${D} langkah`;
  $('#fb-grid').innerHTML = m.c.map(([id, pos, score, place], i) => {
    const p = names.get(id); if (!p) return '';
    const info = place ? `🐔 menangkap ayam • juara ${place} • ${score} poin` : `${pos}/${D} langkah • ${D - pos} lagi • ${score} poin`;
    return `<div class="fb-row ${place ? 'caught' : ''}"><span class="rk">${i + 1}</span><span class="dot" style="background:${esc(shirtColor(p.look))}"></span><span class="nmw"><span class="nm">${esc(p.name)}</span><span class="info">${info}</span></span></div>`;
  }).join('');
}

// ---------- hasil ----------
function showResults(m) {
  musicLevel(1); setTimeout(() => sfx.fanfare(), 300);
  questionOpen = false;
  if (m.players) for (const p of m.players) if (!names.has(p.id)) names.set(p.id, p);
  $('#fullboard').classList.add('hidden'); $('#qbox').classList.add('hidden'); $('#hud-end').classList.add('hidden');
  $('#board').classList.add('hidden'); $('#game-controls').classList.add('hidden'); $('#feed').innerHTML = ''; $('#countdown').classList.add('hidden');
  show('v-game');
  const results = m.results;
  const top = results.slice(0, 5), anyCatch = top.some(r => r.place);
  $('#winners-ui h1').textContent = anyCatch ? '🏆 Para Penangkap Ayam' : '🏆 5 Besar (belum ada yang menangkap ayam)';
  $('#win-list').innerHTML = top.map(r => `<div>${MEDAL[r.rank - 1]} <span style="color:${esc(shirtColor(r.look))}">●</span> ${esc(r.name)}${r.place ? ' 🐔' : ` <small class="muted">${r.pos} langkah</small>`}</div>`).join('');
  const D = game?.dist || 30;
  $('#result-table').innerHTML = `<tr><th>#</th><th>Nama</th><th>Status</th><th>Benar</th><th>Poin</th></tr>` +
    results.map(r => `<tr><td>${r.rank}</td><td><span style="color:${esc(shirtColor(r.look))}">●</span> ${esc(r.name)}</td><td>${r.place ? `🐔 juara ${r.place}` : `${r.pos}/${D} langkah`}</td><td>${r.correct}/${r.answered}</td><td>${r.score}</td></tr>`).join('');
  $('#winners-ui').classList.remove('hidden');
  if (field && game) field.showPodium(results);
  else $('#table-panel').classList.remove('hidden');
}

bindMuteButton($('#btn-sound-game'));
bindMuteButton($('#btn-sound-lobby'));
