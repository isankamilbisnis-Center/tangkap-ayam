# Spek Game: Tangkap Ayam

Game kuis multiplayer berbasis web ala Kahoot. Tiap peserta punya karakter orang yang berlari
menuju ayamnya sendiri. Karakter cuma maju kalau jawaban soal di HP benar, dan makin cepat
jawabnya makin jauh langkahnya. Lima orang pertama yang menangkap ayam jadi juara.
Dokumen ini mencatat semua keputusan dari diskusi supaya MVP dan upgrade berikutnya tidak melenceng.

Terakhir diperbarui: 1 Des 2026

---

## 1. Keputusan dari pemilik project (wajib dipegang)

| Topik | Keputusan |
|---|---|
| Konsep | Kuis multiplayer realtime ala Kahoot, sekonsep dengan Balapan Kuis (host + peserta gabung pakai PIN/QR) |
| Karakter | Tiap peserta dapat **satu karakter orang** yang bisa dikreasikan sendiri: nama, warna kulit, **warna baju, model rambut, warna rambut, topi, aksesoris** |
| Ayam | Jumlah ayam = jumlah peserta. Tiap orang punya ayamnya sendiri di ujung jalurnya. Ayam pakai syal sewarna baju pemiliknya |
| Sifat ayam | **Ayam diam**, standby di garis finish (tidak kabur). Hanya kelihatan gelisah kalau pemiliknya sudah dekat |
| Jawaban benar | Karakter maju. **Makin cepat menjawab, makin banyak langkah** (maksimal 3 langkah per soal) |
| Jawaban salah / tidak menjawab | **Diam di tempat, tidak pernah mundur.** Salah: karakter kesandung. Waktu habis: karakter garuk-garuk kepala |
| Jumlah soal | **20 soal per sesi** (bisa diatur host) |
| Jarak ke ayam | **30 langkah** (bisa diatur host) |
| Menang | Yang sampai ke ayam = menangkap ayam. Urutan menangkap = urutan juara |
| Akhir game | **Game berakhir begitu 5 orang menangkap ayam**, lalu muncul **scene juara 1–5** dan leaderboard. Game juga berakhir kalau soal habis atau semua pemain sudah menangkap ayamnya |
| Gaya visual | **3D low-poly** (karakter chibi kepala besar, peternakan: rumput, pagar kayu, kandang merah). Boleh lebih berat, **asal tidak lag** |
| Layar host | Seperti siaran balapan: kelihatan posisi semua peserta, siapa yang paling dekat ke ayam, leaderboard langkah + nilai |
| Kamera host | **Awal permainan menampilkan semua peserta.** Setelah game jalan, menampilkan **12 jalur terdepan** saja (host bisa ganti ke "Semua") |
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
   - Benar, sisa waktu ≥ 60%: **lari 3 langkah**
   - Benar, sisa waktu ≥ 30%: **jogging 2 langkah**
   - Benar, lebih lambat: **jalan 1 langkah**
   - Salah: **kesandung**, tetap di tempat
   - Waktu habis: **garuk kepala**, tetap di tempat
6. Soal selesai kalau waktu habis atau semua sudah menjawab. Lalu tampil kunci jawaban ±3 detik, kemudian soal berikutnya.
7. Peserta yang langkahnya mencapai 30 **menangkap ayamnya** (karakter melompat menangkap, ayam diangkat ke atas kepala). Urutan menangkap ditentukan oleh waktu menjawab.
8. Setelah orang ke-5 menangkap ayam, game selesai ±4 detik kemudian (supaya animasinya kelihatan). Tampil **panggung juara 1–5** (karakter berdiri di podium sambil memegang ayam) + tabel peringkat lengkap.

### Nilai dan peringkat
- Nilai per jawaban benar: 500–1000, makin cepat makin tinggi (sama seperti Balapan Kuis).
- Peringkat: yang sudah menangkap ayam diurutkan dari yang paling dulu menangkap. Sisanya diurutkan dari langkah terbanyak, lalu nilai tertinggi.
- Soal diacak, tidak diulang selama bank soal cukup (juga antar-ronde "Main lagi" di room yang sama).

### Pengaturan host (panel admin)
| Pengaturan | Default | Pilihan |
|---|---|---|
| Jumlah soal | 20 | 5–40 |
| Jarak ke ayam | 30 langkah | 15–60 |
| Jumlah juara (game berakhir) | 5 | 1–10 |
| Waktu default per soal | 15 detik | 5–60 (per soal bisa diatur sendiri) |

---

## 3. Tampilan

### Layar host (laptop/proyektor)
- Lapangan peternakan 3D low-poly: jalur tanah per peserta, garis start, penanda langkah tiap 5 langkah, sarang jerami + ayam di ujung tiap jalur, kandang merah, pagar kayu, pohon, awan.
- Nama peserta selalu di atas karakternya.
- **Mode kamera:** "Semua peserta" (awal permainan) dan "12 terdepan" (otomatis setelah soal pertama kalau peserta > 12). Peserta yang masuk/keluar 12 besar muncul/hilang dengan efek debu.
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
- Performa layar host (laptop uji): 100 pemain mode "Semua" ±10 ms/frame, mode "12 terdepan" ±6,5 ms/frame (di atas 60 FPS).
  Supaya ringan, kalau lebih dari 16 jalur tampil ayam digambar sekaligus (instancing) tanpa bayangan, dan kalau lebih dari 36 jalur karakter digambar sebagai 1 mesh (tanpa ayunan tangan/kaki).
- Kalau sampai game selesai belum ada yang menangkap ayam, panggung tetap menampilkan 5 besar (berdasarkan langkah terjauh), tanpa ayam.
- Host bisa di-refresh di tengah permainan: layar otomatis melanjutkan room yang sama.

## 7. Online

- Peserta: https://tangkap-ayam.onrender.com • Host: https://tangkap-ayam.onrender.com/host
- Repo: https://github.com/isankamilbisnis-Center/tangkap-ayam (publik), deploy otomatis dari branch `main` via Render Blueprint (paket gratis, Singapura).
- Uji online 2 Des 2026: 100 bot masuk, game selesai tepat di juara ke-5; layar host 3D jalan di Chrome.
- Login host aktif setelah `HOST_EMAIL` dan `HOST_PASSWORD` diisi di Render → Environment.
