// Suara & lagu Tangkap Ayam, dibuat langsung oleh browser (Web Audio): tanpa file, tanpa hak cipta, ringan.
// Lagu dan efek ini komposisi sendiri.
const KEY = 'ta_sound';
let ctx = null, master = null, musicGain = null, sfxGain = null, noiseBuf = null;
let muted = localStorage.getItem(KEY) === 'off';
const listeners = new Set();

function init() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ctx.destination);
  musicGain = ctx.createGain(); musicGain.gain.value = 0.22; musicGain.connect(master);
  sfxGain = ctx.createGain(); sfxGain.gain.value = 0.6; sfxGain.connect(master);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return ctx;
}
// browser baru mengizinkan suara setelah ada sentuhan/klik pertama
export function unlock() { const c = init(); if (c && c.state === 'suspended') c.resume(); }
for (const ev of ['pointerdown', 'keydown', 'touchend']) window.addEventListener(ev, unlock, { passive: true });

export const isMuted = () => muted;
export function setMuted(on) {
  muted = on; localStorage.setItem(KEY, on ? 'off' : 'on');
  if (master) master.gain.setTargetAtTime(on ? 0 : 1, ctx.currentTime, 0.05);
  listeners.forEach(f => f(on));
}
export const onMute = f => { listeners.add(f); f(muted); };
// tombol 🔊/🔇
export function bindMuteButton(btn) {
  const paint = on => { btn.textContent = on ? '🔇' : '🔊'; btn.title = on ? 'Suara mati' : 'Suara nyala'; btn.classList.toggle('off', on); };
  onMute(paint);
  btn.addEventListener('click', e => { e.stopPropagation(); unlock(); setMuted(!muted); });
}

const N = n => 440 * Math.pow(2, (n - 69) / 12); // nomor not MIDI -> Hz
function tone(freq, t, dur, { type = 'square', vol = 0.3, to = null, out = sfxGain, attack = 0.005 } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02);
}
function noise(t, dur, { vol = 0.3, freq = 1200, q = 0.8, type = 'bandpass', out = sfxGain } = {}) {
  const s = ctx.createBufferSource(); s.buffer = noiseBuf;
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
}
const ready = () => { const c = init(); return c && c.state === 'running' && !muted; };

// ---------------- efek ----------------
export const sfx = {
  correct() { if (!ready()) return; const t = ctx.currentTime; [72, 76, 79, 84].forEach((n, i) => tone(N(n), t + i * 0.07, 0.16, { type: 'square', vol: 0.18 })); },
  bonus() { if (!ready()) return; const t = ctx.currentTime; [76, 79, 84, 88, 91, 96].forEach((n, i) => tone(N(n), t + i * 0.055, 0.2, { type: 'triangle', vol: 0.25 })); },
  wrong() { if (!ready()) return; const t = ctx.currentTime; tone(N(55), t, 0.18, { type: 'sawtooth', vol: 0.16 }); tone(N(50), t + 0.17, 0.32, { type: 'sawtooth', vol: 0.16, to: N(46) }); },
  timeout() { if (!ready()) return; const t = ctx.currentTime; tone(N(67), t, 0.25, { type: 'triangle', vol: 0.2, to: N(55) }); },
  tick() { if (!ready()) return; tone(N(81), ctx.currentTime, 0.09, { type: 'square', vol: 0.15 }); },
  go() { if (!ready()) return; const t = ctx.currentTime; tone(N(88), t, 0.3, { type: 'square', vol: 0.2 }); tone(N(76), t, 0.3, { type: 'square', vol: 0.12 }); },
  answer() { if (!ready()) return; tone(N(84), ctx.currentTime, 0.05, { type: 'sine', vol: 0.15 }); },
  // petok ayam
  cluck() { if (!ready()) return; const t = ctx.currentTime; for (let i = 0; i < 3; i++) { tone(620 + Math.random() * 120, t + i * 0.11, 0.07, { type: 'square', vol: 0.12, to: 380 }); } tone(900, t + 0.36, 0.22, { type: 'square', vol: 0.12, to: 520 }); },
  // sorak penonton
  cheer(len = 1.6) { if (!ready()) return; const t = ctx.currentTime; noise(t, len, { vol: 0.35, freq: 1400, q: 0.5 }); noise(t + 0.1, len * 0.8, { vol: 0.2, freq: 2600, q: 1 }); },
  catch() { if (!ready()) return; const t = ctx.currentTime; [[67, 0], [72, 0.12], [76, 0.24], [79, 0.36], [84, 0.5]].forEach(([n, d]) => { tone(N(n), t + d, d === 0.5 ? 0.5 : 0.14, { type: 'square', vol: 0.2 }); tone(N(n - 12), t + d, 0.14, { type: 'triangle', vol: 0.18 }); }); this.cluck(); },
  fanfare() { if (!ready()) return; const t = ctx.currentTime; const seq = [[72, 0, 0.15], [72, 0.16, 0.15], [72, 0.32, 0.15], [76, 0.48, 0.45], [74, 0.95, 0.15], [76, 1.11, 0.15], [79, 1.27, 0.9]]; seq.forEach(([n, d, l]) => { tone(N(n), t + d, l, { type: 'square', vol: 0.2 }); tone(N(n - 12), t + d, l, { type: 'triangle', vol: 0.2 }); }); this.cheer(2.5); }
};

// ---------------- lagu latar (loop, komposisi sendiri) ----------------
// 8 bar, 4/4, 132 bpm, nada C mayor ceria ala kampung. 0 = diam.
const MELODY = [
  76, 0, 79, 76, 72, 0, 74, 76,   77, 0, 76, 74, 72, 0, 0, 0,
  74, 0, 77, 74, 71, 0, 72, 74,   76, 0, 74, 72, 71, 0, 67, 0,
  76, 0, 79, 76, 72, 0, 74, 76,   81, 0, 79, 77, 76, 0, 74, 0,
  72, 74, 76, 77, 79, 0, 77, 74,  72, 0, 0, 0, 72, 0, 0, 0
];
const BASS = [48, 55, 52, 55, 41, 48, 45, 48, 43, 50, 47, 50, 43, 50, 47, 43]; // per 1/2 bar
let musicOn = false, nextT = 0, step = 0, timer = 0, tempo = 132;
function schedule() {
  if (!musicOn || !ctx) return;
  const s16 = 60 / tempo / 2; // langkah 1/8
  while (nextT < ctx.currentTime + 0.25) {
    const i = step % MELODY.length;
    const m = MELODY[i];
    if (m) tone(N(m), nextT, s16 * 0.9, { type: 'square', vol: 0.12, out: musicGain });
    if (i % 4 === 0) tone(N(BASS[(i / 4) % BASS.length]), nextT, s16 * 3.4, { type: 'triangle', vol: 0.32, out: musicGain });
    if (i % 4 === 2) tone(N(BASS[Math.floor(i / 4) % BASS.length] + 12), nextT, s16 * 1.2, { type: 'triangle', vol: 0.16, out: musicGain });
    // ketukan: kick di 1 & 3, hi-hat tiap 1/8, snare di 2 & 4
    if (i % 4 === 0) tone(140, nextT, 0.12, { type: 'sine', vol: 0.5, to: 45, out: musicGain });
    if (i % 4 === 2) noise(nextT, 0.12, { vol: 0.22, freq: 1800, q: 0.7, out: musicGain });
    noise(nextT, 0.03, { vol: 0.08, freq: 8000, type: 'highpass', out: musicGain });
    nextT += s16; step++;
  }
  timer = setTimeout(schedule, 60);
}
export function startMusic() {
  const c = init(); if (!c || musicOn) return;
  musicOn = true; nextT = c.currentTime + 0.1; step = 0;
  musicGain.gain.setTargetAtTime(0.22, c.currentTime, 0.2);
  schedule();
}
export function stopMusic() { musicOn = false; clearTimeout(timer); }
// saat soal berjalan lagu dikecilkan sedikit supaya MC tetap terdengar
export function musicLevel(level) { if (musicGain) musicGain.gain.setTargetAtTime(0.22 * level, ctx.currentTime, 0.3); }
export function setTempo(bpm) { tempo = bpm; }
export const audioState = () => ctx ? ctx.state : 'belum';
