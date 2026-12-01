// Bot uji coba: node tools/bots.js <PIN> [jumlah] [url]
// Contoh: node tools/bots.js 123456 100 ws://localhost:3000/ws
import WebSocket from 'ws';
import { randomLook } from '../public/js/look.js';

const [pin, countArg, urlArg] = process.argv.slice(2);
if (!pin) { console.log('Pakai: node tools/bots.js <PIN> [jumlah=20] [ws://localhost:3000/ws]'); process.exit(1); }
const COUNT = Math.min(100, Number(countArg) || 20);
const URL = urlArg || 'ws://localhost:3000/ws';
const NAMES = ['Andi', 'Budi', 'Citra', 'Dewi', 'Eko', 'Fajar', 'Gita', 'Hana', 'Indra', 'Joko', 'Kiki', 'Lala', 'Mira', 'Nando', 'Oki', 'Putri', 'Rara', 'Sari', 'Tono', 'Umar', 'Vina', 'Wawan', 'Yogi', 'Zaki', 'Bayu'];

function bot(i) {
  const ws = new WebSocket(URL);
  const skill = 0.45 + Math.random() * 0.5;   // peluang menjawab benar
  const speed = 0.15 + Math.random() * 0.7;   // makin kecil makin cepat menjawab
  const send = m => ws.readyState === 1 && ws.send(JSON.stringify(m));
  ws.on('open', () => setTimeout(() => send({ t: 'join', pin, name: NAMES[i % NAMES.length] + (i >= NAMES.length ? ' ' + Math.floor(i / NAMES.length + 1) : ''), look: randomLook() }), i * 40));
  ws.on('message', raw => {
    const m = JSON.parse(raw);
    if (m.t === 'join_error') { console.log(`bot ${i}: ${m.msg}`); ws.close(); }
    if (m.t === 'question') {
      if (Math.random() < 0.06) return; // kadang tidak menjawab
      const delay = Math.min(m.remain - 200, m.limit * 1000 * (speed * (0.6 + Math.random() * 0.8)));
      // bot tidak tahu kuncinya: jawaban "benar" disimulasikan dengan memilih acak, skill hanya memengaruhi kecepatan
      setTimeout(() => send({ t: 'answer', c: Math.floor(Math.random() * m.options.length) }), Math.max(300, delay));
    }
    if (m.t === 'end') { if (i < 5 || m.me?.place) console.log(`bot ${i} (${m.me?.name}) peringkat ${m.rank}${m.me?.place ? ' 🐔 juara ' + m.me.place : ''} langkah ${m.me?.pos}`); }
  });
}

for (let i = 0; i < COUNT; i++) bot(i);
console.log(`${COUNT} bot masuk ke PIN ${pin}. Ctrl+C untuk berhenti.`);
