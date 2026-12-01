# 🐔 Tangkap Ayam

Game kuis multiplayer 3D ala Kahoot (sampai 100 pemain). Tiap peserta punya karakter yang berlari
menuju ayamnya sendiri. Jawab benar dan cepat supaya larinya jauh. Lima orang pertama yang menangkap ayam jadi juara.
Spek lengkap dan keputusan desain ada di `docs/SPEK.md`.

**Online:** https://tangkap-ayam.onrender.com (peserta) • https://tangkap-ayam.onrender.com/host (host)

## Jalankan di laptop

Butuh Node.js 18 ke atas.

```
npm install
npm start
```

- Layar host (laptop/proyektor): http://localhost:3000/host
- Peserta: buka alamat yang tampil di layar lobby (HP harus di WiFi yang sama), atau scan QR.

## Uji coba dengan bot

Buat room di layar host, lalu di terminal lain:

```
node tools/bots.js <PIN> 100
```

Untuk server online: `node tools/bots.js <PIN> 100 wss://ALAMAT-ONLINE/ws`

Uji otomatis tanpa browser (host + jalannya game dicetak di terminal):
`node tools/test-host.mjs 12 http://localhost:3000 20 15` lalu jalankan bot ke PIN yang muncul.

## Cara main

- **Host:** pilih kuis → ▶ Main → tunggu peserta → Mulai. Tombol di kanan bawah: 👥 Semua / 🏃 12 terdepan,
  📋 Peringkat penuh (atau tekan `L`), ⏭ Lewati soal, ⏹ Akhiri.
- **Peserta:** isi PIN + nama, buat karakter (kulit, baju, rambut, topi, aksesoris), lalu jawab soal di HP.
  Benar & cepat = lari 3 langkah, agak lambat = 2 atau 1 langkah, salah/telat = diam di tempat.

## Struktur

| File | Isi |
|---|---|
| `server.js` | Server web + WebSocket, login host, QR, import Google Sheet |
| `game.js` | Logika game: room, soal serentak, langkah, urutan tangkap ayam |
| `public/js/look.js` | Pilihan tampilan karakter (dipakai server, host, HP) |
| `public/js/character3d.js` | Model 3D karakter & ayam + animasi |
| `public/js/field3d.js` | Lapangan 3D layar host, kamera, panggung juara |
| `public/host.html`, `js/host.js`, `js/admin.js` | Layar host: admin soal, lobby, permainan |
| `public/index.html`, `js/player.js`, `js/preview3d.js` | Layar peserta: pembuat karakter, soal |
| `tools/bots.js`, `tools/test-host.mjs` | Bot & uji otomatis |
| `render.yaml` | Konfigurasi deploy ke Render |

## Online (Render)

1. Push repo ini ke GitHub.
2. Di Render: **New → Blueprint**, pilih repo ini. Render membaca `render.yaml` otomatis.
3. Alamat publik (`https://....onrender.com`) otomatis dipakai untuk QR di lobby.
4. Di Render → Environment, isi `HOST_EMAIL` dan `HOST_PASSWORD` untuk login halaman host.
   Kalau `HOST_PASSWORD` kosong, halaman host terbuka tanpa login.

Catatan paket gratis Render: server "tidur" setelah 15 menit tidak dipakai.
Buka link host sekitar 1 menit sebelum acara supaya server bangun dulu.

## Kredit

Model karakter orang: **Mini Characters** oleh Kenney (www.kenney.nl), lisensi CC0. Lisensi ada di `public/models/LICENSE-kenney.txt`.
