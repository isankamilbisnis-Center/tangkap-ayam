# Spek Game: Tangkap Ayam

Game kuis multiplayer berbasis web ala Kahoot. Tiap peserta punya karakter orang yang berlari
menuju ayamnya sendiri. Karakter cuma maju kalau jawaban soal di HP benar, dan makin cepat
jawabnya makin jauh langkahnya. Lima orang pertama yang menangkap ayam jadi juara.
Dokumen ini mencatat semua keputusan dari diskusi supaya MVP dan upgrade berikutnya tidak melenceng.

Terakhir diperbarui: 2 Des 2026 (upgrade tampilan: karakter 3D beranimasi, kamera depan, arena balapan)

---

## 1. Keputusan dari pemilik project (wajib dipegang)

| Topik | Keputusan |
|---|---|
| Konsep | Kuis multiplayer realtime ala Kahoot, sekonsep dengan Balapan Kuis (host + peserta gabung pakai PIN/QR) |
| Karakter | Tiap peserta dapat **satu karakter orang** yang bisa dikreasikan sendiri: nama, **pilih karakter (16 model)**, **warna tim** (nomor dada, label nama, syal ayam), **topi, aksesoris**. Model orang memakai paket gratis Kenney "Mini Characters" (lisensi CC0) yang sudah punya kerangka & animasi (diam, jalan, sprint, jatuh, angkat, pegang) |
| Ayam | Jumlah ayam = jumlah peserta. Tiap orang punya ayamnya sendiri di ujung jalurnya. Ayam pakai syal sewarna baju pemiliknya |
| Sifat ayam | **Ayam diam**, standby di garis finish (tidak kabur). Hanya kelihatan gelisah kalau pemiliknya sudah dekat |
| Langkah per soal (diubah 2 Des 2026) | **Benar & cepat** (sisa waktu ≥ 50%) = **3 langkah**, **benar tapi lebih lambat** = **2 langkah**, **salah** = **1 langkah** (tetap maju pelan), **tidak menjawab** = diam |
| Soal bonus ⭐ | ±1 dari 5 soal (acak, tidak pernah soal pertama, tidak berurutan) jadi **soal bonus**: benar & cepat = **5 langkah** dan **poin dobel**. Diumumkan di layar host & HP |
| Tidak menjawab | **Diam di tempat, tidak pernah mundur.** Karakter geleng-geleng kepala |
| Jumlah soal | **15 soal per sesi** (default, diubah 9 Des 2026; bisa diatur host). Kalau kuis punya soal lebih sedikit, sesi memakai semua soal kuis tanpa mengulang |
| Jarak ke ayam | **30 langkah** (bisa diatur host) |
| Menang | Yang sampai ke ayam = menangkap ayam. Urutan menangkap = urutan juara |
| Akhir game | **Game berakhir begitu 5 orang menangkap ayam**, lalu muncul **scene juara 1–5** dan leaderboard. Game juga berakhir kalau soal habis atau semua pemain sudah menangkap ayamnya |
| Gaya visual | **3D low-poly yang hidup** seperti siaran lomba lari antar kampung: lintasan ber-kerb merah-putih, gapura MULAI & TANGKAP!, umbul-umbul, penonton bersorak di tribun, rumah kampung, pohon kelapa, bukit, bayangan asli, debu tiap langkah. Ayam tetap model lama. **Tidak boleh lag untuk 50 pemain** (disiapkan 100) |
| Layar host | Seperti siaran balapan: kelihatan posisi semua peserta, siapa yang paling dekat ke ayam, leaderboard langkah + nilai |
| Kamera host | **Satu layar menghadap ke depan** (seperti kamera di belakang pelari): saat hitung mundur tampil **semua peserta**, begitu soal pertama muncul pindah ke **kamera depan 8 pelari terdepan** yang mengikuti rombongan. Kotak soal tampil di atas layar. Host bisa ganti "Semua" / "Kamera depan" |
| Layar peserta (HP) | **Utamanya soal**, plus strip kecil: posisi karakter → ayam, sisa langkah, peringkat, nilai |
| Kapasitas | MVP target 50 pemain, **disiapkan sampai 100 pemain** per room |
| Akses host | Link host (`/host`) dan peserta (`/`) dipisah. Host **wajib login email + password** dari pengaturan Render (`HOST_EMAIL`, `HOST_PASSWORD`), tidak ditulis di kode |
| Format soal | Pilihan ganda dan Benar/Salah |
| Input soal | Halaman admin + upload Excel + import Google Sheet + backup/restore (sama seperti Balapan Kuis) |
| Bahasa | Bahasa Indonesia |
| Desain | Orisinal, tidak meniru game tertentu |
| Hosting | Online di Render (repo GitHub terpisah dari Balapan Kuis) |

---

## 2. Alur main (MVP)

1. **Host** login di `/host`, pilih kuis, klik "Main". Muncul PIN 6 digit + QR.
2. **Peserta** scan QR / buka link, isi PIN dan nama, lalu **membuat karakter** (kulit, baju, rambut, warna rambut, topi, aksesoris) dengan pratinjau 3D. Karakter masih bisa diubah selama di lobby.
3. Host klik "Mulai". Layar host menampilkan **semua peserta** berjejer di garis start, masing-masing dengan ayamnya di ujung jalur, lalu hitung mundur.
4. **Semua peserta dapat soal yang sama di waktu yang sama** (seperti Kahoot). Soal tampil di HP; layar host menampilkan teks soal, sisa waktu, dan jumlah yang sudah menjawab.
5. Begitu peserta menjawab, karakternya langsung bereaksi di layar host:
   - Benar, sisa waktu ≥ 50%: **lari 3 langkah** (soal bonus: **lari kencang 5 langkah**)
   - Benar, lebih lambat: **jogging 2 langkah**
   - Salah: **jalan 1 langkah** (ikon 😅)
   - Waktu habis: **geleng kepala**, tetap di tempat
6. Soal selesai kalau waktu habis atau semua sudah menjawab. Lalu tampil kunci jawaban ±3 detik, kemudian soal berikutnya.
7. Peserta yang langkahnya mencapai 30 **menangkap ayamnya** (karakter melompat menangkap, ayam diangkat ke atas kepala). Urutan menangkap ditentukan oleh waktu menjawab.
8. Setelah orang ke-5 menangkap ayam, game selesai ±4 detik kemudian (supaya animasinya kelihatan). Tampil **panggung juara 1–5** (karakter berdiri di podium sambil memegang ayam) + tabel peringkat lengkap.

### Nilai dan peringkat
- Nilai per jawaban benar: 500–1000, makin cepat makin tinggi (soal bonus: dobel, 1000–2000). Jawaban salah: 0 poin tapi tetap 1 langkah.
- Peringkat: yang sudah menangkap ayam diurutkan dari yang paling dulu menangkap. Sisanya diurutkan dari langkah terbanyak, lalu nilai tertinggi.
- Soal diacak, tidak diulang selama bank soal cukup (juga antar-ronde "Main lagi" di room yang sama).

### Pengaturan host (panel admin)
| Pengaturan | Default | Pilihan |
|---|---|---|
| Jumlah soal | 15 | 5–40 |
| Jarak ke ayam | 30 langkah | 15–60 |
| Jumlah juara (game berakhir) | 5 | 1–10 |
| Waktu default per soal | 15 detik | 5–60 (per soal bisa diatur sendiri) |

---

## 3. Tampilan

### Layar host (laptop/proyektor)
- Lapangan peternakan 3D low-poly: jalur tanah per peserta, garis start, penanda langkah tiap 5 langkah, sarang jerami + ayam di ujung tiap jalur, kandang merah, pagar kayu, pohon, awan.
- Nama peserta selalu di atas karakternya.
- **Mode kamera:** "Semua peserta" (saat hitung mundur) dan "Kamera depan" 8 terdepan (otomatis begitu soal pertama muncul). Peserta yang masuk/keluar 8 besar muncul/hilang dengan efek debu.
- Saat ada yang menangkap ayam, kamera menyorot sebentar ke jalurnya.
- Panel kanan: **peringkat live 10 besar** (sisa langkah + nilai), tanda 🐔 untuk yang sudah menangkap.
- Panel atas: nomor soal, teks soal, timer, jumlah yang sudah menjawab. Saat jeda: kunci jawaban.
- Tombol: Semua/Terdepan, Lewati soal, Peringkat penuh (tombol `L`), Akhiri.
- Akhir: panggung juara 1–5 dengan konfeti + tabel lengkap, tombol "Main lagi (pemain sama)".

### Layar peserta (HP/laptop)
- Gabung: PIN, nama, pembuat karakter dengan pratinjau 3D yang bisa diputar.
- Main: strip atas (karakter → ayam, sisa langkah, peringkat, nilai) + soal dan 2–4 tombol jawaban besar.
- Setelah menjawab: kartu hasil "Benar! +3 langkah 🏃" / "Kesandung! Diam dulu" di tempat soal (tidak menutupi tombol lain).
- Tidak ada overlay yang menutupi tombol, `touch-action` dikunci supaya HP tidak zoom tak sengaja.

---

## 4. Teknis

- Node.js + `ws`. Server jadi wasit: soal, waktu, jawaban, langkah, urutan tangkap dihitung di server.
- Server mengirim posisi (langkah) + animasi ke host 5x/detik. Host menggerakkan karakter dengan kecepatan sesuai jenis gerak (jalan/jogging/lari), jadi gerakan mulus walau datanya diskret.
- Karakter = 6 mesh (badan, kepala+rambut+topi+aksesoris, 2 lengan, 2 kaki) dengan warna per-vertex, bayangan bulat (tanpa shadow map) supaya 100 karakter + 100 ayam tetap ringan.
- Bot uji: `node tools/bots.js <PIN> 100`; uji otomatis host: `node tools/test-host.mjs`.

---

## 5. Ide upgrade (setelah MVP)
- Mode "Galak": jawaban salah mundur 1 langkah (opsional host).
- Ayam kabur-kaburan saat didekati.
- Suara (langkah, petok ayam, sorak juara).
- Mode tim (ayam per kelompok).
- Simpan hasil ke Google Sheet.

---

## 6. Catatan hasil uji MVP (1 Des 2026)

- Uji 100 bot di server lokal: 100 pemain masuk, soal serentak jalan, game berhenti tepat setelah juara ke-5 (jawaban sesudahnya ditolak, HP menampilkan "Juara sudah lengkap!"). Data ke host ±1,8 KB per kiriman, 5x/detik.
- Performa layar host versi MVP pertama (sebelum upgrade): 100 pemain mode "Semua" ±10 ms/frame, mode terdepan ±6,5 ms/frame. Angka versi upgrade ada di bagian 8.
  Supaya ringan, kalau lebih dari 16 jalur tampil ayam digambar sekaligus (instancing) tanpa bayangan, dan kalau lebih dari 36 jalur karakter digambar sebagai 1 mesh (tanpa ayunan tangan/kaki).
- Kalau sampai game selesai belum ada yang menangkap ayam, panggung tetap menampilkan 5 besar (berdasarkan langkah terjauh), tanpa ayam.
- Host bisa di-refresh di tengah permainan: layar otomatis melanjutkan room yang sama.

## 7. Online

- Peserta: https://tangkap-ayam.onrender.com • Host: https://tangkap-ayam.onrender.com/host
- Repo: https://github.com/isankamilbisnis-Center/tangkap-ayam (publik), deploy otomatis dari branch `main` via Render Blueprint (paket gratis, Singapura).
- Uji online 2 Des 2026: 100 bot masuk, game selesai tepat di juara ke-5; layar host 3D jalan di Chrome.
- Login host aktif setelah `HOST_EMAIL` dan `HOST_PASSWORD` diisi di Render → Environment.

## 8. Upgrade tampilan (2 Des 2026)

- **Karakter orang:** model .glb Kenney Mini Characters (CC0, www.kenney.nl) di `public/models/` (±240 KB per model, hanya model yang dipilih peserta yang dimuat). Animasi: diam, jalan (1 langkah), sprint (2–3 langkah), jatuh (salah), geleng (telat), angkat & pegang ayam (menangkap), angguk (panggung tanpa ayam). Topi/kacamata/syal dibuat dari kode dan ditempel ke tulang kepala/badan; nomor dada berwarna tim.
- **Momen tangkap:** pelari mengangkat ayam lalu berbalik menghadap kamera, kamera menyorot, bulu ayam beterbangan, penonton bersorak.
- **Performa (laptop uji, 1280×720):** 50 pemain: kamera depan ±8–11 ms/frame, "Semua" ±13–16 ms. 100 pemain: kamera depan ±8–12 ms, "Semua" ±13–16 ms.
  Caranya: 1 tekstur & 1 material untuk semua orang; bayangan asli hanya untuk pelari & ayam; di mode "Semua" dengan >30 pemain, orang digambar sekaligus per jenis model (instancing) tanpa animasi, >40 pemain tanpa nomor dada/aksesoris, >16 pemain tanpa bayangan asli.
- **Kualitas otomatis:** kalau rata-rata frame >22 ms selama 3 detik, grafis turun bertahap (matikan bayangan → resolusi 1x → penonton dikurangi separuh). Supaya laptop proyektor lemah tetap lancar.
- **Uji di laptop pemilik (Chrome, 1920×919, 30 pemain online):** awal ±41 FPS, beberapa detik kemudian kualitas otomatis mematikan bayangan dan naik ke ±57 FPS.
- Tema UI layar host: panel krem & bingkai kayu.

## 9. Aturan langkah baru & soal bonus (2 Des 2026)

- Uji 50 bot (20 soal, ayam 30 langkah): soal 3, 6, 11 jadi soal bonus; tercatat 33 kali lari 5 langkah; game selesai di soal 15 begitu juara ke-5 menangkap ayam.
- Karena jawaban salah tetap maju 1 langkah, semua peserta pasti bergerak tiap soal. Penentu juara tetap kecepatan & ketepatan menjawab.

## 10. Jeda antar soal, kontrol host, karakter di HP (7 Des 2026)

- **Hitung mundur 3 detik sebelum tiap soal berikutnya** (layar host & HP: "3… 2… 1…" + nomor soal, plus "⭐ SOAL BONUS" kalau soal bonus). Waktu jawab baru mulai setelah hitung mundur. Soal pertama tetap langsung muncul setelah hitung mundur awal game.
- Alur tiap soal: soal → (semua sudah jawab atau waktu habis) → kunci jawaban ±3,5 detik → hitung mundur 3 detik → soal berikutnya. **Otomatis**.
- **Angka "sudah jawab"** di kotak soal host: "✍️ 8/11 sudah jawab", berubah hijau "✅ Semua sudah jawab" saat lengkap.
- **Tombol host:** "▶ Lanjutkan" (tutup soal sekarang / lewati kunci jawaban / langsung mulai soal) dan "⏸ Tahan" (setelah kunci jawaban tidak otomatis lanjut, misalnya MC mau membahas jawaban; lanjut lagi dengan klik Lanjutkan).
- **HP peserta:** di atas soal ada tampilan 3D kecil berisi **karakter dia sendiri dan ayamnya saja** (tanpa pemain lain, penonton, atau bayangan) di jalur bertanda jarak. Karakter berlari sesuai langkah yang didapat, geleng kepala kalau telat, menangkap & mengangkat ayam kalau sampai. Di bawahnya: sisa langkah, peringkat, poin. Kalau HP tidak mendukung 3D, otomatis pakai strip 2D.
- Uji 50 bot (20 soal, 30 langkah): 16 soal dimainkan, tiap soal diawali hitung mundur, game berhenti tepat di juara ke-5. Tahan & Lanjutkan dicoba di browser.

## 11. Lagu & efek suara (7 Des 2026)

- Semua suara dibuat langsung oleh browser (Web Audio), **tanpa file & tanpa hak cipta**: lagu latar ceria 8 bar (komposisi sendiri, 132 bpm, melodi + bas + ketukan) dan efek "chiptune".
- **Layar host (proyektor):** lagu jalan di lobby & selama permainan (dikecilkan saat soal berjalan supaya suara MC terdengar), bunyi tik tiap hitung mundur, bunyi "mulai" saat soal muncul, efek bonus ⭐, fanfare + petok ayam + sorak penonton saat ada yang menangkap ayam, fanfare juara di panggung. Efek benar/salah per peserta tidak dibunyikan di host (50 orang sekaligus akan berisik).
- **HP peserta:** efek saja, tanpa lagu (supaya puluhan HP tidak saling tumpuk): klik jawaban, benar (naik), salah (turun), telat, bonus, tik hitung mundur, fanfare saat menangkap ayam.
- Tombol 🔊/🔇 di host (lobby & pojok kiri atas permainan) dan di HP (strip info); pilihan diingat browser.
- Browser hanya mengizinkan suara setelah ada klik/sentuhan pertama; di host itu otomatis terjadi saat klik "▶ Main".

## 12. Kuis bawaan Ice Breaking Batch 1–5 & default 15 soal (9 Des 2026)

- 5 batch × 15 soal untuk mahasiswa sampai dewasa (8 jebakan 20 detik, 4 pengetahuan umum 15 detik, 3 benar/salah 15 detik), muncul otomatis di panel host sebagai "Ice Breaking Batch 1–5 (Jebakan)". Data di `public/js/sample-quiz.js`.
- Default jumlah soal per sesi jadi **15**. Kalau kuis punya soal lebih sedikit dari pengaturan, sesi memakai semua soal kuis tanpa mengulang.
- Versi Balapan Kuis memakai batch yang sama + 5 soal tambahan per batch (jadi 20).

- **9 Des 2026 (v2):** semua soal jebakan di batch 1–5 diganti dengan soal buatan sendiri berkonteks sehari-hari Indonesia (cilok, grup WA, antrean bank, angkot, diskon, dll.), bukan teka-teki klasik yang beredar di internet. Soal pengetahuan umum & benar/salah tetap. Panel host otomatis mengganti batch versi lama yang tersimpan di browser.

## Soal bergambar & soal wajib (9 Des 2026)

- Soal bisa punya **gambar teka-teki** (tampil saat soal berjalan) dan **gambar jawaban** (tampil setelah dijawab / saat kunci jawaban dibuka). Di editor panel host ada tombol "🖼 Gambar soal" dan "✨ Gambar saat jawaban dibuka"; gambar otomatis dikecilkan (maks 640 px) dan disimpan di browser host, ikut di backup/restore.
- **Soal wajib**: soal bertanda wajib pasti keluar di setiap sesi (posisinya diacak), tidak ikut tersisih saat soal dipilih acak.
- Kuis bawaan Ice Breaking Batch 1–5 sekarang berisi 2 soal tebak gambar wajib: "Telinga siapakah ini?" (Ariel NOAH) dan "Hidung siapakah ini?" (Dian Sastrowardoyo). Foto dari pemilik project; wajah diblur kecuali telinga/hidung. File di `public/quiz-img/`.

## Batch 6-7 & tebak gambar di nomor 3, 5, 8, 10 (10 Des 2026)

- Tambah Ice Breaking Batch 6 dan 7 (komposisi sama dengan batch lain, soal jebakan buatan sendiri bergaya receh).
- Semua batch (1-7) punya 4 soal tebak gambar: nomor 3 telinga, 5 katak, 8 hidung, 10 zebra. Soal lama tidak ada yang dihapus. `version` batch = 4.
- Field soal `pos` = nomor urut tetap dalam satu sesi. Server (`game.js`) menaruhnya tepat di nomor itu; kalau sesi lebih pendek dari nomornya, soal itu tidak keluar.
