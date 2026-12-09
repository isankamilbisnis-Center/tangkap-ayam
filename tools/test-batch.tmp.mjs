// Uji lokal: login host, buat room, mulai setelah X detik, cetak jalannya game.
// node tools/test-host.mjs [detikTunggu] [url] [jumlahSoal] [jarak]
import WebSocket from 'ws';
import { ICEBREAK_BATCHES } from '../public/js/sample-quiz.js';
const ICEBREAKING_QUIZ = ICEBREAK_BATCHES[2];
const wait = +(process.argv[2] || 10), base = process.argv[3] || 'http://localhost:3000';
const settings = { total: +(process.argv[4] || 20), dist: +(process.argv[5] || 30), winners: 5, time: 6 };
const r = await fetch(base + '/api/host-login', { method: 'POST', headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ email: process.env.HOST_EMAIL, password: process.env.HOST_PASSWORD }) });
const { token } = await r.json();
const ws = new WebSocket(base.replace('http', 'ws') + '/ws');
let ticks = 0, bytes = 0, catches = 0; const steps = {};
// waktu per soal dipendekkan supaya uji cepat
const quiz = { ...ICEBREAKING_QUIZ, questions: ICEBREAKING_QUIZ.questions.map(q => ({ ...q, time: 5 })) };
ws.on('open', () => ws.send(JSON.stringify({ t: 'host_create', quiz, settings, auth: token })));
ws.on('message', raw => {
  const m = JSON.parse(raw);
  if (m.t === 'room') { console.log('PIN', m.pin, JSON.stringify(m.settings)); setTimeout(() => ws.send(JSON.stringify({ t: 'host_start' })), wait * 1000); }
  else if (m.t === 'lobby') { if (m.status === 'lobby') console.log('pemain', m.players.length); }
  else if (m.t === 'q') console.log(`soal ${m.n}/${m.of}${m.bonus ? ' ⭐BONUS' : ''}: ${m.text.slice(0, 50)}`);
  else if (m.t === 'reveal') console.log(`  kunci: ${m.answerText} | sebaran ${JSON.stringify(m.counts)}`);
  else if (m.t === 'tk') {
    ticks++; bytes += raw.length;
    for (const e of m.ev) { if (e.k === 'catch') console.log(`  🐔 tangkap! id ${e.id} juara ${e.pl}`), catches++; steps[e.k + e.s] = (steps[e.k + e.s] || 0) + 1; }
  }
  else if (m.t === 'results') {
    console.log('langkah per event', JSON.stringify(steps));
    console.log('SELESAI. rata-rata tk', Math.round(bytes / ticks), 'byte,', ticks, 'tk');
    console.log(m.results.slice(0, 8).map(x => `${x.rank}.${x.name} ${x.place ? '🐔' + x.place : x.pos + 'lkh'} ${x.correct}/${x.answered} ${x.score}`).join(' | '));
    process.exit(0);
  }
  else if (m.t !== 'game_init' && m.t !== 'go') console.log(m.t);
});
