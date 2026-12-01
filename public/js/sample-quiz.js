// Bank soal bawaan buat seru-seruan. answer = index opsi yang benar (BS: 0 = Benar, 1 = Salah)
const PG = (text, options, answer, time = null) => ({ type: 'PG', text, options, answer, time });
const BS = (text, benar, time = null) => ({ type: 'BS', text, options: ['Benar', 'Salah'], answer: benar ? 0 : 1, time });

// Kuis "Ice Breaking": 4 babak × 5 soal. Soal jebakan yang panjang diberi waktu lebih.
export const ICEBREAKING_QUIZ = {
  id: 'builtin-icebreaking',
  title: 'Kuis Ice Breaking',
  questions: [
    // Babak 1
    PG('Planet paling panas di tata surya adalah…', ['Merkurius', 'Venus', 'Mars', 'Jupiter'], 1),
    PG('Hari ini Selasa. Lusa dari kemarin adalah hari…', ['Selasa', 'Rabu', 'Kamis', 'Senin'], 1, 20),
    PG('Lambang sila kedua Pancasila adalah…', ['Pohon beringin', 'Rantai', 'Kepala banteng', 'Padi dan kapas'], 1),
    BS('Danau Toba terletak di Sumatera Barat.', false),
    BS('Kalau sekarang pukul 23.00, maka 72 jam lagi matahari sedang bersinar.', false, 20),
    // Babak 2
    PG('Organ terbesar di tubuh manusia adalah…', ['Hati', 'Paru-paru', 'Kulit', 'Usus besar'], 2),
    PG('Nama hewan apa yang tetap sama kalau dibaca dari belakang?', ['Kelinci', 'Tokek', 'Katak', 'Kakak'], 2, 20),
    PG('Negara mana yang TIDAK dilalui garis khatulistiwa?', ['Indonesia', 'Brasil', 'Kenya', 'Malaysia'], 3),
    BS('Gambar pahlawan di uang kertas Rp100.000 adalah Soekarno dan Hatta.', true),
    BS('Kamu bisa berdiri di belakang ayahmu, sementara ayahmu juga berdiri di belakangmu.', true, 20),
    // Babak 3
    PG('Negara yang benderanya merah di atas, putih di bawah, sama seperti Indonesia, adalah…', ['Polandia', 'Monako', 'Singapura', 'Austria'], 1),
    PG('Kamu menyetir angkot berisi 10 penumpang. Di halte pertama 3 orang turun dan 5 naik. Di halte kedua 4 turun dan 2 naik. Ada berapa orang di dalam angkot?', ['10', '11', '12', '13'], 1, 25),
    PG('Kalau hari ini Minggu, 100 hari lagi jatuh pada hari…', ['Senin', 'Selasa', 'Rabu', 'Minggu'], 1, 20),
    BS('Proklamasi 17 Agustus 1945 dibacakan pada hari Jumat.', true),
    BS('Seseorang yang berusia 38 tahun bisa saja baru 9 kali merayakan ulang tahun tepat di tanggal lahirnya.', true, 20),
    // Babak 4 (penutup)
    PG('Kalau kamu menulis angka 1 sampai 100, berapa kali kamu menulis angka 9?', ['10', '11', '19', '20'], 3, 20),
    PG('Dina duduk di urutan ke-7 dari depan dan ke-7 dari belakang. Ada berapa kursi di barisan itu?', ['12', '13', '14', '15'], 1, 20),
    PG('Huruf apa yang ada di kata SATU, DUA, dan TIGA sekaligus?', ['T', 'U', 'A', 'I'], 2),
    BS('Pada pukul 03.15, jarum jam dan jarum menit saling berimpit (sudutnya 0°).', false, 20),
    BS('Komodo hanya hidup di Pulau Komodo.', false)
  ]
};

export const SAMPLE_QUIZ = {
  title: 'Seru-seruan Umum',
  questions: [
    PG('Hewan darat tercepat di dunia adalah?', ['Singa', 'Cheetah', 'Kuda', 'Rusa'], 1),
    BS('Gurita punya tiga jantung.', true),
    PG('Planet terbesar di tata surya adalah?', ['Saturnus', 'Bumi', 'Jupiter', 'Neptunus'], 2),
    BS('Secara botani, tomat termasuk buah.', true),
    PG('Laba-laba punya berapa kaki?', ['6', '8', '10', '12'], 1),
    PG('Ibu kota Australia adalah?', ['Sydney', 'Melbourne', 'Canberra', 'Perth'], 2),
    BS('Kelelawar termasuk jenis burung.', false),
    PG('Campuran warna biru dan kuning menghasilkan warna?', ['Hijau', 'Ungu', 'Oranye', 'Cokelat'], 0),
    BS('Madu bisa awet sangat lama tanpa basi.', true),
    PG('Satu lusin itu ada berapa buah?', ['10', '12', '20', '24'], 1),
    PG('Angklung adalah alat musik tradisional dari?', ['Bali', 'Jawa Barat', 'Sumatra Barat', 'Papua'], 1),
    BS('Pinguin bisa terbang.', false),
    PG('Berapa menit dalam 2 jam?', ['100', '120', '140', '200'], 1),
    BS('Matahari adalah sebuah bintang.', true),
    PG('Rendang adalah masakan khas daerah?', ['Jawa Tengah', 'Sulawesi Selatan', 'Sumatra Barat', 'Bali'], 2),
    BS('Lumba-lumba bernapas dengan paru-paru.', true),
    PG('Gunung tertinggi di dunia adalah?', ['Kilimanjaro', 'Everest', 'Fuji', 'Puncak Jaya'], 1),
    PG('Mata uang Jepang bernama?', ['Won', 'Yuan', 'Yen', 'Baht'], 2),
    BS('Di permukaan laut, air mendidih pada suhu 100 derajat Celsius.', true),
    PG('Hari Kemerdekaan Indonesia jatuh pada tanggal?', ['1 Juni', '17 Agustus', '28 Oktober', '10 November'], 1),
    PG('Kamu menyalip pembalap di posisi kedua. Sekarang kamu di posisi?', ['Pertama', 'Kedua', 'Ketiga', 'Terakhir'], 1),
    BS('Bulan memancarkan cahayanya sendiri.', false),
    PG('Buah yang dijuluki "raja buah" adalah?', ['Mangga', 'Durian', 'Nanas', 'Rambutan'], 1),
    PG('Hewan apa yang terkenal bisa berubah warna kulit?', ['Bunglon', 'Kura-kura', 'Kelinci', 'Kambing'], 0)
  ]
};
