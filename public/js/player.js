import { Net } from './net.js';
import { LOOK, LOOK_KEYS, randomLook, sanitizeLook, shirtColor } from './look.js';
import { sfx, bindMuteButton } from './sound.js';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KEY = 'ta_player_v1';
const MEDAL = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟'];
const LIGHT = ['#fcbf49', '#f1f1f1', '#06d6a0', '#8ac926'];

let session = JSON.parse(localStorage.getItem(KEY) || 'null');
let look = session?.look ? sanitizeLook(session.look) : randomLook();
let me = null, dist = 30, editing = false, joined = false;

function show(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === id));
  if (id === 's-make') mountPreview('#mk-preview');
  if (id === 's-lobby') mountPreview('#lobby-preview');
}

// ---------------- pratinjau 3D ----------------
let preview = null; // null = belum dicoba, false = tidak didukung
async function mountPreview(sel) {
  if (preview === null) {
    try { const { Preview3D } = await import('./preview3d.js'); preview = new Preview3D(); }
    catch (e) { console.warn('3D tidak tersedia', e); preview = false; }
  }
  if (!preview) return;
  preview.mount($(sel));
  preview.setLook(look);
}

// ---------------- gabung ----------------
const params = new URLSearchParams(location.search);
if (params.get('pin')) $('#in-pin').value = params.get('pin').replace(/\D/g, '').slice(0, 6);
else if (session?.pin) $('#in-pin').value = session.pin;
if (session?.name) $('#in-name').value = session.name;

$('#btn-next').onclick = () => {
  const pin = $('#in-pin').value.replace(/\D/g, '');
  const name = $('#in-name').value.trim();
  if (pin.length !== 6) return ($('#join-err').textContent = 'PIN harus 6 angka.');
  if (!name) return ($('#join-err').textContent = 'Isi nama dulu ya.');
  $('#join-err').textContent = '';
  editing = false;
  $('#btn-join').textContent = 'Gabung!';
  renderOpts();
  show('s-make');
};
$('#in-name').onkeydown = e => { if (e.key === 'Enter') $('#btn-next').click(); };

function renderOpts() {
  $('#mk-opts').innerHTML = LOOK_KEYS.map(k => {
    const o = LOOK[k], isColor = o.list[0].startsWith('#');
    const items = o.list.map((v, i) => o.thumbs
      ? `<button class="thumb ${look[k] === i ? 'sel' : ''}" data-k="${k}" data-i="${i}" aria-label="Karakter ${i + 1}"><img src="/models/thumbs/${v}.png" alt="" loading="lazy"></button>`
      : isColor
      ? `<button class="sw ${look[k] === i ? 'sel' : ''}" style="background:${v}" data-k="${k}" data-i="${i}" aria-label="${o.label} ${i + 1}"></button>`
      : `<button class="pill ${look[k] === i ? 'sel' : ''}" data-k="${k}" data-i="${i}">${esc(v)}</button>`).join('');
    return `<div class="opt-row"><div class="lbl">${o.label}</div><div class="items">${items}</div></div>`;
  }).join('');
}
$('#mk-opts').onclick = e => {
  const b = e.target.closest('[data-k]'); if (!b) return;
  look[b.dataset.k] = +b.dataset.i;
  b.parentElement.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('sel', x === b));
  if (preview) preview.setLook(look);
};
$('#btn-random').onclick = () => { look = randomLook(); renderOpts(); if (preview) preview.setLook(look); };

$('#btn-join').onclick = () => {
  if (editing) {
    net.send({ t: 'look', look });
    session = { ...session, look }; localStorage.setItem(KEY, JSON.stringify(session));
    editing = false; show('s-lobby');
    return;
  }
  const pin = $('#in-pin').value.replace(/\D/g, ''), name = $('#in-name').value.trim();
  session = { pin, name, look, token: session?.pin === pin ? session.token : null };
  localStorage.setItem(KEY, JSON.stringify(session));
  if (!net.send({ t: 'join', pin, name, look, token: session.token })) $('#mk-err').textContent = 'Belum tersambung, coba lagi sebentar.';
};
$('#btn-edit').onclick = () => { editing = true; $('#btn-join').textContent = 'Simpan karakter'; renderOpts(); show('s-make'); };

const net = new Net(onMsg, ok => $('#conn').classList.toggle('hidden', ok));
net.onOpen = () => {
  if (session?.token) net.send({ t: 'join', pin: session.pin, name: session.name, look: session.look, token: session.token });
};

function onMsg(m) {
  switch (m.t) {
    case 'joined':
      session = { ...session, pin: m.pin, token: m.token, name: m.name, look: m.look };
      localStorage.setItem(KEY, JSON.stringify(session));
      look = sanitizeLook(m.look); joined = true;
      $('#mk-err').textContent = '';
      break;
    case 'join_error':
      if (session?.token) { session.token = null; localStorage.setItem(KEY, JSON.stringify(session)); }
      if ($('#s-make').classList.contains('active')) $('#mk-err').textContent = m.msg;
      else { show('s-join'); $('#join-err').textContent = m.msg; }
      break;
    case 'lobby':
      look = sanitizeLook(m.look);
      $('#lobby-name').textContent = m.name;
      $('#lobby-name').style.background = shirtColor(look);
      $('#lobby-name').style.color = LIGHT.includes(shirtColor(look)) ? '#111' : '#fff';
      if (!editing) show('s-lobby');
      break;
    case 'game_init': startGame(m); break;
    case 'go': $('#countdown').textContent = 'MULAI!'; setTimeout(() => $('#countdown').classList.add('hidden'), 700); break;
    case 'question': openQuestion(m); break;
    case 'feedback': onFeedback(m); break;
    case 'wait': setMe(m.me); waitPanel('✅', 'Jawaban sudah terkirim', 'Tunggu soal berikutnya…'); break;
    case 'reveal': onReveal(m); syncRun(m.me); break;
    case 'ready': onReady(m); break;
    case 'over': qAnswered = true; setMe(m.me); waitPanel('🏁', 'Juara sudah lengkap!', 'Permainan selesai. Lihat layar utama.'); break;
    case 'caught': setMe(m.me); syncRun(m.me); caughtPanel(m.place); break;
    case 'end': showEnd(m); break;
    case 'kicked': endSession('Kamu dikeluarkan dari room', 'Hubungi host kalau ini salah.'); break;
    case 'closed': endSession('Room sudah ditutup', 'Terima kasih sudah main!'); break;
  }
}

function endSession(title, body) {
  session = { ...session, token: null }; localStorage.setItem(KEY, JSON.stringify(session));
  $('#msg-title').textContent = title; $('#msg-body').textContent = body;
  show('s-msg');
}
$('#msg-btn').onclick = () => show('s-join');

// ---------------- permainan ----------------
// tampilan 3D karakter sendiri + ayam (kalau HP tidak kuat 3D, pakai strip 2D)
let runView = null; // null = belum dicoba, false = tidak didukung
async function setupRunView(pos) {
  if (runView === null) {
    try { const { RunView } = await import('./runview3d.js'); runView = new RunView(); }
    catch (e) { console.warn('3D tidak tersedia', e); runView = false; }
  }
  $('#run-view').classList.toggle('hidden', !runView);
  document.querySelector('.track').classList.toggle('hidden', !!runView);
  if (!runView) return;
  runView.mount($('#run-view'));
  await runView.setup(look, dist, pos);
}
function syncRun(x, steps) {
  if (!runView || !runView.runner || !x) return;
  if (x.pos > runView.runner.target + 0.01) runView.moveTo(x.pos, steps || x.pos - runView.runner.target);
  if (x.place) runView.react('catch');
}

function startGame(m) {
  editing = false; dist = m.dist;
  $('#me-dot').style.background = shirtColor(look);
  setMe(m.me);
  showPanel('p-wait');
  waitPanel('👀', 'Siap-siap!', 'Karaktermu sudah di garis start. Soal pertama muncul setelah hitung mundur.');
  show('s-game');
  setupRunView(m.me?.pos || 0).then(() => syncRun(me));
  if (m.status === 'countdown') {
    const cd = $('#countdown'); cd.classList.remove('hidden');
    const endAt = performance.now() + m.startIn;
    const tick = () => { const l = Math.ceil((endAt - performance.now()) / 1000); if (l > 0 && !cd.classList.contains('hidden')) { cd.textContent = l; requestAnimationFrame(tick); } };
    tick();
  } else $('#countdown').classList.add('hidden');
}

function setMe(x) {
  if (!x) return;
  me = x; dist = x.dist || dist;
  const left = Math.max(0, dist - x.pos);
  $('#st-left').textContent = x.place ? '🐔 Ayam tertangkap!' : `${left} langkah lagi`;
  $('#st-rank').textContent = x.rank ? `#${x.rank}/${x.total}` : '';
  $('#st-score').textContent = `${x.score} poin`;
  const track = $('.track').clientWidth - 60;
  $('#me-dot').style.left = (14 + track * Math.min(1, x.pos / dist)) + 'px';
}
window.addEventListener('resize', () => me && setMe(me));

function showPanel(id) { for (const p of ['p-wait', 'p-q', 'p-fb']) $('#' + p).classList.toggle('hidden', p !== id); }
function waitPanel(icon, title, sub) {
  showPanel('p-wait'); $('#p-wait').classList.remove('ready');
  $('#p-wait .big').textContent = icon; $('#wait-title').textContent = title; $('#wait-sub').textContent = sub;
}

let qDeadline = 0, qLimit = 1, qAnswered = true, qCount = 0;
function openQuestion(m) {
  sfx.go();
  cancelAnimationFrame(readyRaf); $('#p-wait').classList.remove('ready');
  if ($('#s-game').classList.contains('active') === false) show('s-game');
  $('#countdown').classList.add('hidden');
  qAnswered = false;
  $('#q-meta').textContent = `Soal ${m.n}/${m.of}` + (m.bonus ? ' • ⭐ BONUS: cepat & benar = 5 langkah!' : '');
  $('#p-q').classList.toggle('bonus', !!m.bonus);
  $('#q-text').textContent = m.text;
  $('#pq-img').classList.toggle('hidden', !m.img);
  if (m.img) $('#pq-img img').src = m.img;
  qLimit = m.limit * 1000; qDeadline = performance.now() + m.remain;
  qCount = m.options.length;
  const box = $('#answers');
  box.className = 'answers' + (m.type === 'BS' ? ' bs' : '');
  box.innerHTML = m.options.map((o, i) => {
    const cls = m.type === 'BS' ? (i === 0 ? 'benar' : 'salah') : 'a' + i;
    const tag = m.type === 'BS' ? (i === 0 ? '✔' : '✖') : 'ABCD'[i];
    return `<button class="ans ${cls}" data-i="${i}"><i>${tag}</i>${esc(o)}</button>`;
  }).join('');
  showPanel('p-q');
}
$('#answers').onclick = e => { const b = e.target.closest('.ans'); if (b) answer(+b.dataset.i); };
window.addEventListener('keydown', e => { if (!qAnswered && /^Digit[1-4]$/.test(e.code)) answer(+e.code.slice(5) - 1); });
function answer(i) {
  if (qAnswered || i >= qCount) return;
  qAnswered = true;
  net.send({ t: 'answer', c: i });
  sfx.answer();
  document.querySelectorAll('.ans').forEach((b, j) => { b.disabled = true; if (j === i) b.classList.add('picked'); });
  vibrate(30);
}

const MOVE = { 5: ['⭐🏃💨', 'BONUS! Lari 5 langkah!'], 4: ['🏃💨', 'Lari kencang!'], 3: ['🏃💨', 'Lari 3 langkah!'], 2: ['🏃', 'Jogging 2 langkah'], 1: ['🚶', 'Jalan 1 langkah'] };
// hitung mundur 3 detik sebelum soal berikutnya
let readyRaf = 0;
function onReady(m) {
  qAnswered = true;
  setMe(m.me || me);
  showPanel('p-wait');
  $('#p-wait').classList.add('ready');
  $('#wait-title').textContent = `Soal ${m.n}/${m.of}`;
  $('#wait-sub').textContent = m.bonus ? '⭐ SOAL BONUS! Cepat & benar = lari 5 langkah!' : 'Siap-siap jawab ya!';
  const endAt = performance.now() + m.remain;
  cancelAnimationFrame(readyRaf);
  const step = () => {
    const l = Math.ceil((endAt - performance.now()) / 1000);
    if ($('#p-wait .big').textContent !== String(l) && l > 0) sfx.tick();
    $('#p-wait .big').textContent = l > 0 ? l : '🚀';
    if (l > 0 && !$('#p-wait').classList.contains('hidden')) readyRaf = requestAnimationFrame(step);
  };
  step();
  vibrate(20);
}
function onFeedback(m) {
  qAnswered = true;
  setMe(m.me);
  if (runView) {
    if (m.timeout) runView.react('timeout');
    else syncRun(m.me, m.steps);
  }
  if (m.caught) { caughtPanel(m.me.place); sfx.catch(); setTimeout(() => sfx.fanfare(), 700); vibrate([80, 50, 80, 50, 200]); return; }
  if (m.timeout) sfx.timeout(); else if (m.correct && m.steps >= 5) sfx.bonus(); else if (m.correct) sfx.correct(); else sfx.wrong();
  const f = $('#p-fb');
  if (m.correct) {
    const [ic, txt] = MOVE[m.steps] || ['🙂', 'Sudah di depan ayam'];
    f.className = 'panel-fb ok';
    f.innerHTML = `<div class="big">✅</div><div class="t1">Benar!</div><div class="steps">${ic}</div><div class="t2">${txt} • +${m.points} poin</div><div class="t2">${Math.max(0, dist - m.me.pos)} langkah lagi ke ayam</div>`;
    vibrate(50);
  } else if (m.timeout) {
    f.className = 'panel-fb to';
    f.innerHTML = `<div class="big">⏰</div><div class="t1">Waktu habis!</div><div class="t2">Karaktermu garuk-garuk kepala 🤔</div><div class="t2">Jawaban: ${esc(m.answerText)}</div>`;
  } else {
    f.className = 'panel-fb no';
    f.innerHTML = `<div class="big">❌</div><div class="t1">Salah!</div><div class="t2">Tetap maju pelan 1 langkah 🚶</div><div class="t2">${Math.max(0, dist - m.me.pos)} langkah lagi ke ayam</div>`;
    vibrate([80, 40, 80]);
  }
  showPanel('p-fb');
}
function onReveal(m) {
  setMe(m.me);
  if (!$('#p-wait').classList.contains('hidden')) return;
  const f = $('#p-fb');
  if (f.classList.contains('hidden')) onFeedback({ correct: false, timeout: true, answerText: m.answerText, me: m.me });
  if (f.classList.contains('no') && !f.querySelector('.ansr')) f.insertAdjacentHTML('beforeend', `<div class="t2 ansr">Jawaban: ${esc(m.answerText)}</div>`);
  if (m.imgAns && !f.querySelector('.ans-img')) f.insertAdjacentHTML('beforeend', `<img class="ans-img" src="${m.imgAns}" alt="Jawaban">`);
  if (!f.querySelector('.nxt')) f.insertAdjacentHTML('beforeend', `<div class="t2 nxt" style="opacity:.75">Soal berikutnya sebentar lagi…</div>`);
}
function caughtPanel(place) {
  const f = $('#p-fb');
  f.className = 'panel-fb win';
  f.innerHTML = `<div class="big">🐔🎉</div><div class="t1">Ayam tertangkap!</div><div class="steps">${MEDAL[place - 1] || ''}</div><div class="t2">Kamu juara ${place}! Lihat layar utama.</div>`;
  showPanel('p-fb');
}

function draw() {
  requestAnimationFrame(draw);
  if (qAnswered) return;
  const left = Math.max(0, qDeadline - performance.now());
  $('#q-bar').style.width = (100 * left / qLimit) + '%';
  $('#q-time').textContent = Math.ceil(left / 1000);
}
draw();

function showEnd(m) {
  qAnswered = true;
  const r = m.me || {};
  $('#end-place').textContent = r.place ? MEDAL[r.place - 1] || '#' + r.place : m.rank ? '#' + m.rank : '-';
  $('#end-title').textContent = r.place === 1 ? '🏆 Juara 1!' : r.place ? `🐔 Juara ${r.place}!` : 'Permainan selesai!';
  $('#end-stats').innerHTML = `<div>#${m.rank ?? '-'}<small>peringkat</small></div><div>${r.correct ?? 0}/${r.answered ?? 0}<small>benar</small></div><div>${r.score ?? 0}<small>poin</small></div><div>${r.place ? '🐔' : `${r.pos ?? 0}/${m.dist}`}<small>${r.place ? 'dapat ayam' : 'langkah'}</small></div>`;
  $('#top3').innerHTML = (m.top || []).slice(0, 5).map(x => `<div>${MEDAL[x.place - 1] || x.place} <span style="color:${esc(shirtColor(x.look))}">●</span> ${esc(x.name)} <span class="muted">• ${x.score} poin</span></div>`).join('');
  show('s-end');
}

function vibrate(p) { try { navigator.vibrate && navigator.vibrate(p); } catch { } }

// cegah zoom tak sengaja (ketuk dua kali / cubit) di HP
document.addEventListener('dblclick', e => e.preventDefault(), { passive: false });
for (const ev of ['gesturestart', 'gesturechange']) document.addEventListener(ev, e => e.preventDefault(), { passive: false });

bindMuteButton($('#btn-sound'));
