// Panel admin: kelola kuis (disimpan di browser), editor soal, import Excel/Google Sheet.
import { SAMPLE_QUIZ, ICEBREAKING_QUIZ, ICEBREAK_BATCHES } from './sample-quiz.js';

// Kuis bawaan yang ditambahkan otomatis sekali ke panel host.
// Kalau host menghapusnya, kuis itu tidak akan muncul lagi.
const BUILTINS = [...ICEBREAK_BATCHES.slice().reverse(), ICEBREAKING_QUIZ];
const BKEY = 'ta_builtins_added_v1';

const KEY = 'ta_quizzes_v1';
const SKEY = 'ta_settings_v2';
const DEFAULT_SETTINGS = { total: 15, dist: 30, winners: 5, time: 15 };
export const neededQuestions = s => s.total;
const $ = s => document.querySelector(s);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 10);
const LETTERS = ['A', 'B', 'C', 'D'];

let quizzes = [];
let currentId = null;
let saveTimer = null;
let onPlay = () => {};

export function loadSettings() {
  try { return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(SKEY) || '{}') }; }
  catch { return { ...DEFAULT_SETTINGS }; }
}
function saveSettings(s) { localStorage.setItem(SKEY, JSON.stringify(s)); }

function load() {
  try { quizzes = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { quizzes = []; }
  if (!Array.isArray(quizzes) || !quizzes.length) {
    quizzes = [{ id: uid(), title: SAMPLE_QUIZ.title, questions: structuredClone(SAMPLE_QUIZ.questions), updatedAt: Date.now() }];
    persist();
  }
  let added;
  try { added = JSON.parse(localStorage.getItem(BKEY) || '[]'); } catch { added = []; }
  for (const b of BUILTINS) {
    // kuis bawaan yang sudah diperbarui (version naik) menggantikan isi versi lama yang tersimpan di browser
    const tag = b.version ? b.id + "@" + b.version : b.id;
    if (added.includes(tag)) continue;
    const old = quizzes.find(q => q.id === b.id);
    if (old && b.version) {
      // dari versi 3/4 ke atas cuma soal tebak gambar bawaan yang diganti, supaya editan soal lain di browser tidak hilang
      const tebak = x => (x.img || '').startsWith('/quiz-img/tebak-');
      if (added.some(t => t === b.id + '@3' || t === b.id + '@4')) old.questions = [...old.questions.filter(x => !tebak(x)), ...structuredClone(b.questions.filter(tebak))];
      else { old.title = b.title; old.questions = structuredClone(b.questions); }
      old.updatedAt = Date.now();
    }
    else if (!old && !added.includes(b.id)) quizzes.unshift({ id: b.id, title: b.title, questions: structuredClone(b.questions), updatedAt: Date.now() });
    added.push(tag);
  }
  localStorage.setItem(BKEY, JSON.stringify(added));
  persist();
}
function persist() { localStorage.setItem(KEY, JSON.stringify(quizzes)); }
const current = () => quizzes.find(q => q.id === currentId);

export function validateQuestion(q) {
  if (!q.text || !q.text.trim()) return 'Pertanyaan masih kosong.';
  if (q.type === 'BS') return q.answer === 0 || q.answer === 1 ? null : 'Pilih jawaban Benar atau Salah.';
  const filled = q.options.filter(o => o && o.trim()).length;
  if (filled < 2) return 'Isi minimal 2 opsi jawaban.';
  if (!Number.isInteger(q.answer) || !q.options[q.answer] || !q.options[q.answer].trim()) return 'Tandai jawaban yang benar (opsinya harus terisi).';
  return null;
}

export function toast(msg, ms = 2600) {
  const t = $('#toast'); t.textContent = msg; t.classList.remove('hidden');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.add('hidden'), ms);
}

export function modal(html, buttons) {
  const m = $('#modal'), box = $('#modal-box');
  box.innerHTML = html + '<div class="actions"></div>';
  const act = box.querySelector('.actions');
  return new Promise(resolve => {
    buttons.forEach(b => {
      const el = document.createElement('button');
      el.className = 'btn ' + (b.cls || '');
      el.textContent = b.label;
      el.onclick = () => { m.classList.add('hidden'); resolve(b.value); };
      act.appendChild(el);
    });
    m.classList.remove('hidden');
  });
}

// ------------------ daftar kuis ------------------
function renderList() {
  const el = $('#quiz-list');
  el.innerHTML = quizzes.map(q => {
    const valid = q.questions.filter(x => !validateQuestion(x)).length;
    return `<div class="quiz-card ${q.id === currentId ? 'sel' : ''}" data-id="${q.id}">
      <div class="qt">${esc(q.title || 'Tanpa judul')}</div>
      <div class="muted small">${valid} soal siap${valid < q.questions.length ? ` • ${q.questions.length - valid} perlu dicek` : ''}</div>
      <div class="row">
        <button class="btn small" data-act="play">▶ Main</button>
        <span>
          <button class="icon-btn" title="Duplikat" data-act="dup">⧉</button>
          <button class="icon-btn" title="Hapus" data-act="del">🗑</button>
        </span>
      </div>
    </div>`;
  }).join('') || '<p class="muted">Belum ada kuis.</p>';
}

async function onListClick(e) {
  const card = e.target.closest('.quiz-card'); if (!card) return;
  const q = quizzes.find(x => x.id === card.dataset.id); if (!q) return;
  const act = e.target.closest('[data-act]')?.dataset.act;
  if (act === 'play') return startPlay(q);
  if (act === 'dup') {
    const c = { ...structuredClone(q), id: uid(), title: q.title + ' (salinan)', updatedAt: Date.now() };
    quizzes.splice(quizzes.indexOf(q) + 1, 0, c); persist(); renderList(); return;
  }
  if (act === 'del') {
    const ok = await modal(`<h3>Hapus kuis?</h3><p>"${esc(q.title)}" dan ${q.questions.length} soalnya akan dihapus dari browser ini. Tidak bisa dibatalkan.</p>`,
      [{ label: 'Batal', cls: 'ghost', value: false }, { label: 'Hapus', cls: 'danger', value: true }]);
    if (!ok) return;
    quizzes = quizzes.filter(x => x !== q);
    if (currentId === q.id) currentId = null;
    persist(); renderList(); renderEditor(); return;
  }
  currentId = q.id; renderList(); renderEditor();
}

async function startPlay(q) {
  const valid = q.questions.filter(x => !validateQuestion(x));
  if (!valid.length) return modal('<h3>Belum bisa main</h3><p>Kuis ini belum punya soal yang lengkap.</p>', [{ label: 'Oke', value: 0 }]);
  const settings = loadSettings();
  const need = neededQuestions(settings);
  const skipped = q.questions.length - valid.length;
  if (skipped) {
    const notes = [];
    if (skipped) notes.push(`${skipped} soal belum lengkap dan akan dilewati.`);
    const go = await modal(`<h3>Cek dulu</h3><ul>${notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>`,
      [{ label: 'Batal', cls: 'ghost', value: false }, { label: 'Tetap main', value: true }]);
    if (!go) return;
  }
  onPlay({ title: q.title, questions: valid }, settings);
}

// ------------------ editor ------------------
function renderEditor() {
  const ed = $('#editor');
  const q = current();
  if (!q) { ed.innerHTML = '<div class="empty-editor">Pilih kuis di kiri untuk mengedit, atau klik <b>▶ Main</b> untuk langsung mulai.</div>'; return; }
  ed.innerHTML = `
    <div class="ed-head">
      <input type="text" id="ed-title" value="${esc(q.title)}" placeholder="Judul kuis" maxlength="80">
      <span class="saved" id="saved"></span>
      <button class="btn" id="ed-play">▶ Main kuis ini</button>
    </div>
    <div class="ed-tools">
      <button class="btn small" data-add="PG">+ Pilihan ganda</button>
      <button class="btn small" data-add="BS">+ Benar/Salah</button>
      <label class="btn small ghost">📄 Upload Excel/CSV<input type="file" id="inp-excel" accept=".xlsx,.xls,.csv" hidden></label>
      <button class="btn small ghost" id="btn-gsheet">🟩 Import Google Sheet</button>
      <button class="btn small ghost" id="btn-template">⬇ Unduh template Excel</button>
    </div>
    <div id="q-list"></div>
    <div class="ed-tools" style="border:0">
      <button class="btn small" data-add="PG">+ Pilihan ganda</button>
      <button class="btn small" data-add="BS">+ Benar/Salah</button>
    </div>`;
  renderQuestions();
  $('#ed-title').oninput = e => { q.title = e.target.value; touch(); renderList(); };
  $('#ed-play').onclick = () => startPlay(q);
  ed.querySelectorAll('[data-add]').forEach(b => b.onclick = () => {
    q.questions.push(b.dataset.add === 'BS'
      ? { type: 'BS', text: '', options: ['Benar', 'Salah'], answer: 0, time: null }
      : { type: 'PG', text: '', options: ['', '', '', ''], answer: 0, time: null });
    touch(); renderQuestions(); renderList();
    const cards = document.querySelectorAll('.q-card'); cards[cards.length - 1]?.querySelector('textarea')?.focus();
  });
  $('#inp-excel').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) importFile(f); };
  $('#btn-gsheet').onclick = importGSheet;
  $('#btn-template').onclick = downloadTemplate;
}

// slot gambar: pratinjau + tombol pilih/hapus. Gambar dikecilkan & disimpan di browser ini.
function imgSlot(x, key, label) {
  const v = x[key];
  return `<div class="img-slot">${v ? `<img src="${v}" alt="">` : ''}
    <label class="btn small ghost">${v ? 'Ganti' : label}<input type="file" accept="image/*" data-img="${key}" hidden></label>
    ${v ? `<button class="icon-btn" data-imgdel="${key}" title="Hapus gambar">✕</button>` : ''}</div>`;
}
// kecilkan gambar ke maks 640 px (JPEG) supaya ringan dikirim ke HP peserta
function shrinkImage(file, max = 640) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const k = Math.min(1, max / Math.max(im.width, im.height));
      const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.82));
    };
    im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Gambar tidak bisa dibaca')); };
    im.src = url;
  });
}
async function onImgPick(e, q) {
  const key = e.target.dataset.img, f = e.target.files[0]; e.target.value = ''; if (!f) return;
  const i = +e.target.closest('.q-card').dataset.i;
  try { q.questions[i][key] = await shrinkImage(f); touch(); renderQuestions(); }
  catch (err) { toast(err.message); }
}

function questionHTML(x, i) {
  const err = validateQuestion(x);
  const opts = x.type === 'BS'
    ? ['Benar', 'Salah'].map((o, j) => `<label class="opt ${x.answer === j ? 'correct' : ''}"><input type="radio" name="a${i}" value="${j}" ${x.answer === j ? 'checked' : ''}> <b>${o}</b></label>`).join('')
    : x.options.map((o, j) => `<label class="opt ${x.answer === j ? 'correct' : ''}">
        <span class="letter">${LETTERS[j]}</span>
        <input type="text" data-opt="${j}" value="${esc(o)}" placeholder="Opsi ${LETTERS[j]}${j > 1 ? ' (boleh kosong)' : ''}" maxlength="120">
        <input type="radio" name="a${i}" value="${j}" title="Jawaban benar" ${x.answer === j ? 'checked' : ''}>
      </label>`).join('');
  return `<div class="q-card ${x.type} ${err ? 'invalid' : ''}" data-i="${i}">
    <div class="q-top">
      <span class="q-num">#${i + 1}</span>
      <span class="q-type">${x.type === 'BS' ? 'BENAR / SALAH' : 'PILIHAN GANDA'}</span>
      <span class="sp"></span>
      <span class="muted small">⏱</span><input type="number" class="q-time" min="5" max="60" placeholder="def" value="${x.time ?? ''}" title="Waktu (detik). Kosong = default">
      <button class="icon-btn" data-q="up" title="Naik">↑</button>
      <button class="icon-btn" data-q="down" title="Turun">↓</button>
      <button class="icon-btn" data-q="del" title="Hapus soal">🗑</button>
    </div>
    <textarea placeholder="Tulis pertanyaannya…" maxlength="300">${esc(x.text)}</textarea>
    <div class="opts">${opts}</div>
    ${x.type === 'PG' ? '<div class="muted small" style="margin-top:6px">Klik bulatan di kanan opsi untuk menandai jawaban benar.</div>' : ''}
    <div class="q-imgs">
      ${imgSlot(x, 'img', '🖼 Gambar soal (teka-teki)')}
      ${imgSlot(x, 'imgAns', '✨ Gambar saat jawaban dibuka')}
      ${x.wajib ? `<span class="wajib-tag">⭐ Soal wajib (selalu keluar${x.pos ? `, di nomor ${x.pos}` : ''})</span>` : ''}
    </div>
    ${err ? `<div class="q-err">⚠ ${esc(err)}</div>` : ''}
  </div>`;
}

function renderQuestions() {
  const q = current(); if (!q) return;
  const list = $('#q-list');
  list.innerHTML = q.questions.map(questionHTML).join('') || '<p class="muted">Belum ada soal. Tambah manual atau upload dari Excel/Google Sheet.</p>';
  list.oninput = e => {
    const card = e.target.closest('.q-card'); if (!card) return;
    const x = q.questions[+card.dataset.i];
    if (e.target.tagName === 'TEXTAREA') x.text = e.target.value;
    else if (e.target.dataset.opt != null) x.options[+e.target.dataset.opt] = e.target.value;
    else if (e.target.classList.contains('q-time')) { const v = parseInt(e.target.value, 10); x.time = Number.isFinite(v) ? Math.max(5, Math.min(60, v)) : null; }
    touch(); refreshCard(card, x);
  };
  list.onchange = e => {
    if (e.target.dataset.img) return onImgPick(e, q);
    if (e.target.type !== 'radio') return;
    const card = e.target.closest('.q-card');
    const x = q.questions[+card.dataset.i];
    x.answer = +e.target.value;
    card.querySelectorAll('.opt').forEach((o, j) => o.classList.toggle('correct', j === x.answer));
    touch(); refreshCard(card, x);
  };
  list.onclick = e => {
    const del = e.target.closest('[data-imgdel]');
    if (del) { delete q.questions[+del.closest('.q-card').dataset.i][del.dataset.imgdel]; touch(); renderQuestions(); return; }
    const b = e.target.closest('[data-q]'); if (!b) return;
    const i = +b.closest('.q-card').dataset.i;
    if (b.dataset.q === 'del') q.questions.splice(i, 1);
    if (b.dataset.q === 'up' && i > 0) [q.questions[i - 1], q.questions[i]] = [q.questions[i], q.questions[i - 1]];
    if (b.dataset.q === 'down' && i < q.questions.length - 1) [q.questions[i + 1], q.questions[i]] = [q.questions[i], q.questions[i + 1]];
    touch(); renderQuestions(); renderList();
  };
}

function refreshCard(card, x) {
  const err = validateQuestion(x);
  card.classList.toggle('invalid', !!err);
  let el = card.querySelector('.q-err');
  if (err) { if (!el) { el = document.createElement('div'); el.className = 'q-err'; card.appendChild(el); } el.textContent = '⚠ ' + err; }
  else if (el) el.remove();
}

function touch() {
  const q = current(); if (q) q.updatedAt = Date.now();
  const s = $('#saved'); if (s) s.textContent = 'menyimpan…';
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { persist(); renderList(); const s2 = $('#saved'); if (s2) s2.textContent = '✓ tersimpan'; }, 400);
}

// ------------------ import ------------------
function normKey(k) { return String(k).toLowerCase().trim().replace(/[\s/-]+/g, '_'); }

export function rowsToQuestions(rows) {
  const ok = [], errors = [];
  rows.forEach((raw, i) => {
    const r = {};
    for (const [k, v] of Object.entries(raw)) r[normKey(k)] = String(v ?? '').trim();
    const line = i + 2;
    const text = r.pertanyaan || r.soal || r.question || '';
    const opts = [r.opsi_a || r.a || '', r.opsi_b || r.b || '', r.opsi_c || r.c || '', r.opsi_d || r.d || ''];
    const ans = (r.jawaban || r.kunci || r.answer || '').toLowerCase();
    if (!text && !opts.some(Boolean) && !ans) return; // baris kosong
    let tipe = (r.tipe || r.type || '').toUpperCase().replace(/\s/g, '');
    if (['PILIHANGANDA', 'PG', 'MC'].includes(tipe)) tipe = 'PG';
    else if (['BS', 'B/S', 'BENAR/SALAH', 'BENARSALAH', 'TF'].includes(tipe)) tipe = 'BS';
    else tipe = ['benar', 'salah', 'b', 's', 'true', 'false'].includes(ans) && !opts[2] ? 'BS' : 'PG';
    const t = parseInt(r.waktu_detik || r.waktu || '', 10);
    const time = Number.isFinite(t) ? Math.max(5, Math.min(60, t)) : null;
    if (!text) return errors.push(`Baris ${line}: pertanyaan kosong`);
    if (tipe === 'BS') {
      const a = ['benar', 'b', 'true', 'ya', 'betul'].includes(ans) ? 0 : ['salah', 's', 'false', 'tidak'].includes(ans) ? 1 : null;
      if (a === null) return errors.push(`Baris ${line}: jawaban harus "Benar" atau "Salah"`);
      ok.push({ type: 'BS', text, options: ['Benar', 'Salah'], answer: a, time });
    } else {
      const a = LETTERS.indexOf(ans.toUpperCase());
      if (a < 0) return errors.push(`Baris ${line}: jawaban harus A, B, C, atau D`);
      if (!opts[a]) return errors.push(`Baris ${line}: opsi ${LETTERS[a]} (jawaban) kosong`);
      if (opts.filter(Boolean).length < 2) return errors.push(`Baris ${line}: minimal 2 opsi`);
      ok.push({ type: 'PG', text: text.slice(0, 300), options: opts.map(o => o.slice(0, 120)), answer: a, time });
    }
  });
  return { ok, errors };
}

function parseWorkbook(data, opts) {
  const wb = window.XLSX.read(data, opts);
  const ws = wb.Sheets[wb.SheetNames[0]];
  return window.XLSX.utils.sheet_to_json(ws, { defval: '', raw: false });
}

async function applyImport(rows, source) {
  const q = current(); if (!q) return;
  const { ok, errors } = rowsToQuestions(rows);
  if (!ok.length) {
    return modal(`<h3>Tidak ada soal yang bisa dibaca</h3><p>Dari ${esc(source)}. Pastikan kolomnya sesuai template.</p>${errors.length ? `<ul>${errors.slice(0, 30).map(e => `<li>${esc(e)}</li>`).join('')}</ul>` : ''}`,
      [{ label: 'Oke', value: 0 }]);
  }
  const choice = await modal(`<h3>Ditemukan ${ok.length} soal</h3><p class="muted">Dari ${esc(source)}.</p>
    ${errors.length ? `<p>${errors.length} baris dilewati:</p><ul>${errors.slice(0, 30).map(e => `<li>${esc(e)}</li>`).join('')}</ul>` : ''}`,
    [{ label: 'Batal', cls: 'ghost', value: 0 }, { label: 'Ganti semua soal', cls: 'ghost', value: 2 }, { label: `Tambahkan ${ok.length} soal`, value: 1 }]);
  if (!choice) return;
  if (choice === 2) q.questions = ok; else q.questions.push(...ok);
  touch(); renderQuestions(); renderList();
  toast(`${ok.length} soal berhasil diimport`);
}

async function importFile(file) {
  try {
    const buf = await file.arrayBuffer();
    const rows = file.name.toLowerCase().endsWith('.csv')
      ? parseWorkbook(new TextDecoder().decode(buf), { type: 'string' })
      : parseWorkbook(buf, { type: 'array' });
    await applyImport(rows, file.name);
  } catch (e) {
    console.error(e);
    modal('<h3>File gagal dibaca</h3><p>Pastikan file berformat .xlsx atau .csv.</p>', [{ label: 'Oke', value: 0 }]);
  }
}

async function importGSheet() {
  const box = $('#modal-box');
  const p = modal(`<h3>Import dari Google Sheet</h3>
    <ol class="small muted"><li>Buka Google Sheet, klik <b>Bagikan</b>.</li><li>Ubah akses jadi <b>Siapa saja yang memiliki link</b> (Viewer).</li><li>Salin link dan tempel di bawah.</li></ol>
    <input type="url" id="gs-url" placeholder="https://docs.google.com/spreadsheets/d/...">`,
    [{ label: 'Batal', cls: 'ghost', value: null }, { label: 'Ambil soal', value: 'go' }]);
  setTimeout(() => box.querySelector('#gs-url')?.focus(), 50);
  const urlInput = box.querySelector('#gs-url');
  const res = await p;
  const link = urlInput.value.trim();
  if (res !== 'go' || !link) return;
  toast('Mengambil sheet…');
  try {
    const r = await fetch('/api/gsheet?url=' + encodeURIComponent(link));
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || 'Gagal');
    await applyImport(parseWorkbook(j.csv, { type: 'string' }), 'Google Sheet');
  } catch (e) {
    modal(`<h3>Gagal mengambil sheet</h3><p>${esc(e.message)}</p>`, [{ label: 'Oke', value: 0 }]);
  }
}

function downloadTemplate() {
  const X = window.XLSX;
  const rows = [
    ['tipe', 'pertanyaan', 'opsi_a', 'opsi_b', 'opsi_c', 'opsi_d', 'jawaban', 'waktu_detik'],
    ['PG', 'Hewan darat tercepat adalah?', 'Singa', 'Cheetah', 'Kuda', 'Rusa', 'B', 15],
    ['BS', 'Gurita punya tiga jantung.', '', '', '', '', 'Benar', 10],
    ['PG', 'Satu lusin ada berapa?', '10', '12', '', '', 'B', '']
  ];
  const help = [
    ['Petunjuk'],
    ['tipe: PG = pilihan ganda, BS = benar/salah'],
    ['jawaban: huruf A/B/C/D untuk PG, Benar/Salah untuk BS'],
    ['opsi_c dan opsi_d boleh kosong (minimal 2 opsi untuk PG)'],
    ['waktu_detik: boleh kosong (pakai waktu default), 5 sampai 60'],
    ['Satu baris = satu soal. Hapus contoh lalu isi soalmu.']
  ];
  const wb = X.utils.book_new();
  const ws = X.utils.aoa_to_sheet(rows);
  ws['!cols'] = [{ wch: 6 }, { wch: 45 }, { wch: 16 }, { wch: 16 }, { wch: 16 }, { wch: 16 }, { wch: 9 }, { wch: 12 }];
  X.utils.book_append_sheet(wb, ws, 'Soal');
  X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet(help), 'Petunjuk');
  X.writeFile(wb, 'template-soal-tangkap-ayam.xlsx');
}

// ------------------ backup ------------------
function backup() {
  const blob = new Blob([JSON.stringify({ app: 'tangkap-ayam', version: 1, quizzes }, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `backup-tangkap-ayam-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
async function restore(file) {
  try {
    const data = JSON.parse(await file.text());
    const list = Array.isArray(data) ? data : data.quizzes;
    if (!Array.isArray(list)) throw new Error();
    const clean = list.filter(q => q && Array.isArray(q.questions)).map(q => ({
      id: uid(), title: String(q.title || 'Kuis').slice(0, 80), updatedAt: Date.now(),
      questions: q.questions.filter(x => x && typeof x.text === 'string').map(x => ({
        type: x.type === 'BS' ? 'BS' : 'PG', text: x.text, time: x.time ?? null,
        options: x.type === 'BS' ? ['Benar', 'Salah'] : [0, 1, 2, 3].map(i => String((x.options || [])[i] ?? '')),
        answer: Number.isInteger(x.answer) ? x.answer : 0,
        ...(typeof x.img === 'string' && x.img.startsWith('data:image/') ? { img: x.img } : {}),
        ...(typeof x.imgAns === 'string' && x.imgAns.startsWith('data:image/') ? { imgAns: x.imgAns } : {}),
        ...(x.wajib ? { wajib: true } : {}),
        ...(Number.isInteger(x.pos) ? { pos: x.pos } : {})
      }))
    }));
    if (!clean.length) throw new Error();
    quizzes.push(...clean); persist(); renderList();
    toast(`${clean.length} kuis dipulihkan`);
  } catch { modal('<h3>File backup tidak valid</h3>', [{ label: 'Oke', value: 0 }]); }
}

export function initAdmin(opts) {
  onPlay = opts.onPlay;
  load();
  const s = loadSettings();
  const fillSelect = (el, list, val) => { el.innerHTML = list.map(n => `<option value="${n}">${n}</option>`).join(''); el.value = val; };
  fillSelect($('#set-total'), [5, 10, 15, 20, 25, 30, 40], s.total);
  fillSelect($('#set-dist'), [15, 20, 25, 30, 40, 50, 60], s.dist);
  fillSelect($('#set-win'), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], s.winners);
  $('#set-time').value = s.time;
  const upd = () => {
    const ns = {
      total: +$('#set-total').value, dist: +$('#set-dist').value, winners: +$('#set-win').value,
      time: Math.max(5, Math.min(60, parseInt($('#set-time').value, 10) || 15))
    };
    saveSettings(ns);
    const fast = Math.ceil(ns.dist / 3);
    $('#need-text').innerHTML = `<b>${ns.total} soal</b> per sesi, ayam di <b>${ns.dist} langkah</b>. Yang selalu benar & cepat (3 langkah/soal, bonus 5) menangkap ayam sekitar soal ke-${fast}${fast > ns.total ? ' <b style="color:#ff6b6b">(lebih dari jumlah soal, tambah soal atau kurangi jarak)</b>' : ''}. Game selesai setelah <b>${ns.winners} orang</b> menangkap ayam.`;
  };
  ['#set-total', '#set-dist', '#set-win', '#set-time'].forEach(id => { $(id).onchange = upd; });
  upd();
  $('#quiz-list').onclick = onListClick;
  $('#btn-new').onclick = () => {
    const q = { id: uid(), title: 'Kuis baru', questions: [], updatedAt: Date.now() };
    quizzes.unshift(q); currentId = q.id; persist(); renderList(); renderEditor();
    $('#ed-title')?.select();
  };
  $('#btn-backup').onclick = backup;
  $('#inp-restore').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) restore(f); };
  renderList();
  renderEditor();
}
