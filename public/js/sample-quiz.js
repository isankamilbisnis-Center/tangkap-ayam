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

// ---------------- 5 batch "Ice Breaking" (mahasiswa–dewasa) ----------------
// Tiap batch 15 soal: 8 soal jebakan (20 detik), 4 pengetahuan umum (15 detik), 3 benar/salah (15 detik).
const J = (text, options, answer) => PG(text, options, answer, 20);
const U = (text, options, answer) => PG(text, options, answer, 15);
const B = (text, benar) => BS(text, benar, 15);
const batch = (n, questions) => ({ id: `builtin-icebreak-batch-${n}`, title: `Ice Breaking Batch ${n} (Jebakan)`, questions });

export const ICEBREAK_BATCHES = [
  batch(1, [
    J('Dalam lomba lari, kamu menyalip peserta yang ada di posisi terakhir. Sekarang kamu di posisi berapa?', ['Terakhir', 'Kedua dari belakang', 'Tidak mungkin terjadi', 'Pertama'], 2),
    U('Apa mata uang negara Jepang?', ['Won', 'Yuan', 'Yen', 'Ringgit'], 2),
    J('Kereta listrik melaju ke utara, angin bertiup ke selatan. Asap keretanya ke mana?', ['Ke selatan', 'Ke utara', 'Ke atas', 'Tidak ada asap'], 3),
    B('Secara ilmu tumbuhan, tomat termasuk buah.', true),
    J('Seorang peternak punya 17 domba. Semua mati kecuali 9. Berapa domba yang tersisa?', ['8', '9', '17', '0'], 1),
    U('Apa ibu kota Australia?', ['Sydney', 'Melbourne', 'Canberra', 'Perth'], 2),
    J('Bulan apa yang punya 28 hari?', ['Februari', 'Semua bulan', 'Tidak ada', 'Februari dan Maret'], 1),
    J('Ibu Rina punya lima anak: Senin, Selasa, Rabu, dan Kamis. Siapa nama anak kelima?', ['Jumat', 'Sabtu', 'Rina', 'Minggu'], 2),
    B('Tembok Besar China bisa dilihat dengan mata telanjang dari Bulan.', false),
    U('Planet terbesar di tata surya adalah…', ['Saturnus', 'Jupiter', 'Neptunus', 'Bumi'], 1),
    J('Berapa kali kamu bisa mengurangi angka 5 dari 25?', ['5 kali', '4 kali', 'Sekali', 'Tak terbatas'], 2),
    J('Sebuah pesawat jatuh tepat di perbatasan dua negara. Di mana penumpang yang selamat dimakamkan?', ['Di negara asal', 'Di negara tujuan', 'Di perbatasan', 'Tidak dimakamkan'], 3),
    B('Kelelawar adalah satu-satunya mamalia yang benar-benar bisa terbang.', true),
    U('Saat ini Indonesia punya berapa provinsi?', ['34', '36', '38', '40'], 2),
    J('Kamu masuk ruangan gelap dengan satu batang korek api. Di dalamnya ada lilin, lampu minyak, dan kompor. Mana yang kamu nyalakan pertama kali?', ['Lilin', 'Lampu minyak', 'Kompor', 'Korek api'], 3)
  ]),
  batch(2, [
    J('Pak Budi punya 4 anak perempuan. Setiap anak perempuannya punya 1 saudara laki-laki. Berapa jumlah anak Pak Budi?', ['4', '5', '8', '9'], 1),
    U('Lagu kebangsaan "Indonesia Raya" diciptakan oleh…', ['Ismail Marzuki', 'W.R. Supratman', 'Cornel Simanjuntak', 'Kusbini'], 1),
    J('Mana yang lebih berat: 1 kg kapas atau 1 kg besi?', ['Kapas', 'Besi', 'Sama berat', 'Tergantung tempatnya'], 2),
    B('Tumbuhan menghasilkan oksigen saat berfotosintesis.', true),
    J('Ayam jago bertelur di atas genteng yang miring ke barat. Telurnya jatuh ke mana?', ['Ke barat', 'Ke timur', 'Tetap di genteng', 'Ayam jago tidak bertelur'], 3),
    U('Samudra terluas di dunia adalah…', ['Samudra Hindia', 'Samudra Atlantik', 'Samudra Pasifik', 'Samudra Arktik'], 2),
    J('Ada 3 apel di meja. Kamu mengambil 2. Berapa apel yang kamu punya?', ['1', '2', '3', '5'], 1),
    J('Kamu punya dua koin yang jumlahnya Rp1.500. Salah satunya BUKAN koin Rp1.000. Koin apa saja itu?', ['Rp1.000 dan Rp500', 'Tiga koin Rp500', 'Tidak mungkin', 'Rp750 dan Rp750'], 0),
    B('Ikan hiu termasuk hewan mamalia.', false),
    U('Satu tim sepak bola memainkan berapa pemain di lapangan?', ['9', '10', '11', '12'], 2),
    J('Ada berapa huruf di kata ALFABET?', ['26', '7', '8', '24'], 1),
    J('Apa yang selalu bertambah tapi tidak pernah berkurang?', ['Umur', 'Berat badan', 'Gaji', 'Utang'], 0),
    B('Candi Borobudur terletak di Provinsi Jawa Tengah.', true),
    U('Benua terkecil di dunia adalah…', ['Eropa', 'Australia', 'Antartika', 'Amerika Selatan'], 1),
    J('Kamu tidur jam 8 malam dan memasang jam weker berjarum (analog) ke angka 9. Berapa lama kamu tidur sampai weker berbunyi?', ['13 jam', '12 jam', '1 jam', '9 jam'], 2)
  ]),
  batch(3, [
    J('Sebuah rumah berbentuk persegi, semua jendelanya menghadap ke selatan. Seekor beruang lewat di depannya. Apa warna beruang itu?', ['Cokelat', 'Hitam', 'Putih', 'Abu-abu'], 2),
    U('Alat musik sasando berasal dari provinsi…', ['Bali', 'Nusa Tenggara Timur', 'Maluku', 'Papua'], 1),
    J('5 mesin butuh 5 menit untuk membuat 5 barang. Berapa menit yang dibutuhkan 100 mesin untuk membuat 100 barang?', ['100 menit', '20 menit', '5 menit', '1 menit'], 2),
    B('Kita melihat kilat lebih dulu sebelum mendengar guntur karena cahaya lebih cepat daripada suara.', true),
    J('Harga sebuah bola dan pemukul Rp11.000. Pemukul Rp10.000 lebih mahal daripada bola. Berapa harga bolanya?', ['Rp1.000', 'Rp500', 'Rp1.500', 'Rp100'], 1),
    U('Unsur kimia dengan simbol "Au" adalah…', ['Perak', 'Aluminium', 'Emas', 'Tembaga'], 2),
    J('Teratai di sebuah danau luasnya berlipat dua setiap hari. Butuh 30 hari untuk menutupi seluruh danau. Pada hari ke berapa danau tertutup setengahnya?', ['Hari ke-15', 'Hari ke-29', 'Hari ke-20', 'Hari ke-28'], 1),
    J('Dalam satu tahun, ada berapa bulan yang punya 31 hari?', ['5', '6', '7', '8'], 2),
    B('Pulau Kalimantan terbagi ke dalam wilayah tiga negara.', true),
    U('Novel "Laskar Pelangi" ditulis oleh…', ['Tere Liye', 'Andrea Hirata', 'Pramoedya Ananta Toer', 'Dee Lestari'], 1),
    J('Apa yang punya leher tapi tidak punya kepala?', ['Botol', 'Cacing', 'Ikan', 'Siput'], 0),
    J('Seorang dokter bedah melihat pasien anak yang baru kecelakaan dan berkata, "Aku tidak bisa mengoperasinya, dia anakku!" Padahal ayah si anak ada di ruang tunggu. Siapa dokter itu?', ['Ayah tirinya', 'Kakeknya', 'Ibunya', 'Pamannya'], 2),
    B('Unta menyimpan cadangan air di punuknya.', false),
    U('Gas yang paling banyak terkandung di udara Bumi adalah…', ['Oksigen', 'Nitrogen', 'Karbon dioksida', 'Hidrogen'], 1),
    J('Dalam satu keluarga ada 2 ayah dan 2 anak, tapi jumlah mereka hanya 3 orang. Bagaimana bisa?', ['Salah hitung', 'Kakek, ayah, dan anak', 'Salah satunya ayah tiri', 'Anaknya kembar'], 1)
  ]),
  batch(4, [
    J('Seorang pria berjalan di tengah hujan tanpa payung dan tanpa topi, tapi rambutnya sama sekali tidak basah. Kenapa?', ['Hujannya gerimis', 'Dia botak', 'Dia berlari sangat cepat', 'Dia berjalan di bawah pohon'], 1),
    U('Mata uang negara Korea Selatan adalah…', ['Yen', 'Won', 'Baht', 'Rupee'], 1),
    J('Sebuah jam dinding berdentang 6 kali dalam 5 detik saat pukul 6. Berapa detik yang dibutuhkan untuk berdentang 12 kali saat pukul 12?', ['10 detik', '11 detik', '12 detik', '24 detik'], 1),
    B('Tikus tidak bisa muntah.', true),
    J('Seekor siput memanjat tiang setinggi 10 meter. Setiap siang naik 3 meter, setiap malam merosot 2 meter. Pada hari ke berapa siput sampai di puncak?', ['Hari ke-10', 'Hari ke-8', 'Hari ke-7', 'Hari ke-5'], 1),
    U('Anoa adalah hewan endemik dari pulau…', ['Sumatera', 'Kalimantan', 'Sulawesi', 'Papua'], 2),
    J('Coba eja S-A-P-I. Nah, apa yang diminum sapi?', ['Susu', 'Air', 'Teh', 'Jus rumput'], 1),
    J('Kata apa yang selalu dieja SALAH di kamus?', ['"Salah"', '"Benar"', '"Kamus"', '"Ejaan"'], 0),
    B('Bahasa resmi negara Brasil adalah bahasa Spanyol.', false),
    U('Negara Mesir terletak di benua…', ['Asia', 'Eropa', 'Afrika', 'Australia'], 2),
    J('Dengan 3 kali potongan lurus, sebuah kue tart bulat paling banyak bisa jadi berapa potong?', ['6', '7', '8', '9'], 2),
    J('Apa yang selalu ada di depanmu, tapi tidak pernah bisa kamu lihat?', ['Hidung', 'Masa depan', 'Punggung', 'Kacamata'], 1),
    B('Kanguru tidak bisa berjalan mundur dengan mudah.', true),
    U('Satuan untuk mengukur kuat arus listrik adalah…', ['Volt', 'Watt', 'Ampere', 'Ohm'], 2),
    J('Bolehkah seorang pria menikahi saudara perempuan dari jandanya?', ['Boleh', 'Tidak, karena dia sudah meninggal', 'Boleh kalau keluarga setuju', 'Tidak, karena masih saudara'], 1)
  ]),
  batch(5, [
    J('Sebuah kapal punya tangga tali di sisinya. Anak tangga terbawah menyentuh air, jarak antar anak tangga 30 cm. Air pasang naik 60 cm. Berapa anak tangga yang sekarang terendam?', ['2', '3', '0', 'Tetap sama, kapalnya ikut naik'], 3),
    U('Telepon pertama kali dipatenkan oleh…', ['Thomas Alva Edison', 'Alexander Graham Bell', 'Nikola Tesla', 'Guglielmo Marconi'], 1),
    J('Seorang koboi datang ke kota hari Jumat, menginap 3 hari, lalu pergi juga hari Jumat. Bagaimana bisa?', ['Dia salah hitung hari', 'Kudanya bernama Jumat', 'Dia menginap seminggu', 'Kota itu beda zona waktu'], 1),
    B('Pohon pisang punya batang berkayu seperti pohon mangga.', false),
    J('Seorang ibu punya 7 anak. Setengah dari anaknya laki-laki. Bagaimana bisa?', ['Salah satunya kembar', 'Semua anaknya laki-laki', 'Tidak mungkin', 'Satu anak angkat'], 1),
    U('Ibu kota Provinsi Sulawesi Selatan adalah…', ['Manado', 'Palu', 'Makassar', 'Kendari'], 2),
    J('Bagaimana caranya menjatuhkan telur mentah ke lantai beton tanpa membuat lantai betonnya retak?', ['Pakai bantal', 'Telur tidak akan meretakkan lantai beton', 'Jatuhkan pelan-pelan', 'Tidak mungkin'], 1),
    J('Kamu menghadap ke utara lalu balik badan. Tangan kananmu sekarang menunjuk ke arah…', ['Timur', 'Barat', 'Selatan', 'Utara'], 1),
    B('Cahaya Matahari butuh sekitar 8 menit untuk sampai ke Bumi.', true),
    U('Lukisan "Mona Lisa" dibuat oleh…', ['Michelangelo', 'Leonardo da Vinci', 'Vincent van Gogh', 'Pablo Picasso'], 1),
    J('Mana yang lebih panjang: 1 meter atau 100 sentimeter?', ['1 meter', '100 sentimeter', 'Sama panjang', 'Tergantung penggarisnya'], 2),
    J('Seekor kuda menghadap ke barat. Ekornya menghadap ke mana?', ['Ke timur', 'Ke barat', 'Ke bawah', 'Ke utara'], 2),
    B('Kota Bandung dijuluki "Paris van Java".', true),
    U('Jumlah besar sudut dalam sebuah segitiga adalah…', ['90 derajat', '180 derajat', '270 derajat', '360 derajat'], 1),
    J('Ada 10 lilin menyala di meja. Angin bertiup dan 3 lilin padam. Kalau tidak ada yang dinyalakan lagi, berapa lilin yang tersisa di meja pada akhirnya?', ['3', '7', '10', '0'], 0)
  ])
];
