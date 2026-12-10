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

// ---------------- 7 batch "Ice Breaking" (mahasiswa–dewasa) ----------------
// Soal jebakan v2 (9 Des 2026): buatan sendiri dengan konteks sehari-hari, bukan teka-teki klasik yang beredar di internet.
const J = (text, options, answer) => PG(text, options, answer, 20);
const U = (text, options, answer) => PG(text, options, answer, 15);
const B = (text, benar) => BS(text, benar, 15);
// 4 soal tebak gambar, WAJIB di setiap sesi pada nomor 3, 5, 8, dan 10 (field pos). Gambar di /quiz-img/.
const T = (pos, text, options, answer, nama) => ({ type: 'PG', text, options, answer, time: 20, img: `/quiz-img/tebak-${nama}.jpg`, imgAns: `/quiz-img/tebak-${nama}-jawaban.jpg`, wajib: true, pos });
const TEBAK = [
  T(3, 'Telinga siapakah ini?', ['Armand Maulana', 'Duta Sheila On 7', 'Ariel NOAH', 'Pasha Ungu'], 2, 'telinga'),
  T(5, 'Hewan apakah ini?', ['Komodo mini habis diet', 'Katak / Kodok', 'Iguana masuk angin', 'Anak buaya lagi jongkok'], 1, 'katak'),
  T(8, 'Hidung siapakah ini?', ['Raisa', 'Dian Sastrowardoyo', 'Chelsea Islan', 'Pevita Pearce'], 1, 'hidung'),
  T(10, 'Hewan apakah ini?', ['Kuda pakai piyama', 'Harimau lagi jogging', 'Zebra', 'Tapir salah kostum'], 2, 'zebra')
];
const batch = (n, questions) => ({ id: `builtin-icebreak-batch-${n}`, version: 4, title: `Ice Breaking Batch ${n} (Jebakan)`, questions: [...questions, ...TEBAK] });
// Tiap batch 15 soal: 8 jebakan (20 detik), 4 pengetahuan umum (15 detik), 3 benar/salah (15 detik).
export const ICEBREAK_BATCHES = [
  batch(1, [
    J("Kereta sepanjang 100 meter masuk terowongan yang panjangnya juga 100 meter. Berapa meter kereta harus berjalan sampai seluruh gerbongnya keluar dari terowongan?", ["100 meter","150 meter","200 meter","300 meter"], 2),
    U("Apa mata uang negara Jepang?", ["Won","Yuan","Yen","Ringgit"], 2),
    J("Kamu cuma punya 10 lembar uang Rp2.000. Berapa lembar yang kamu berikan untuk membayar Rp15.000 dengan uang pas, tanpa kembalian?", ["7 lembar","8 lembar","Tidak bisa pas","7,5 lembar"], 2),
    B("Secara ilmu tumbuhan, tomat termasuk buah.", true),
    J("Hari ini tanggal 31. Besok pasti tanggal…", ["32","1","30","Tergantung bulannya"], 1),
    U("Apa ibu kota Australia?", ["Sydney","Melbourne","Canberra","Perth"], 2),
    J("Grup WhatsApp keluarga berisi 20 orang, termasuk kamu. Setiap anggota mengirim satu pesan \"Selamat pagi\". Berapa pesan \"Selamat pagi\" yang kamu TERIMA?", ["20","19","21","1"], 1),
    J("Kamu mencelupkan 5 biskuit ke segelas susu, dan 2 di antaranya jatuh ke dalam gelas. Berapa biskuit yang basah?", ["2","3","5","0"], 2),
    B("Tembok Besar China bisa dilihat dengan mata telanjang dari Bulan.", false),
    U("Planet terbesar di tata surya adalah…", ["Saturnus","Jupiter","Neptunus","Bumi"], 1),
    J("Bolu gulung panjang mau dipotong jadi 8 potong. Setiap kali memotong butuh 10 detik. Berapa detik waktu memotong seluruhnya?", ["80 detik","70 detik","90 detik","60 detik"], 1),
    J("Kata \"BELAKANG\" kalau dibaca dari belakang menjadi…", ["DEPAN","GNAKALEB","BELAKANG","KANGBELA"], 1),
    B("Kelelawar adalah satu-satunya mamalia yang benar-benar bisa terbang.", true),
    U("Saat ini Indonesia punya berapa provinsi?", ["34","36","38","40"], 2),
    J("Kamu jalan kaki 1 km ke utara, lalu 1 km ke timur, lalu 1 km ke selatan. Seberapa jauh kamu dari titik awal?", ["0 km","1 km","2 km","3 km"], 1)
  ]),
  batch(2, [
    J("Lift butuh 10 detik untuk naik dari lantai 1 ke lantai 3. Dengan kecepatan yang sama, berapa detik dari lantai 1 ke lantai 9?", ["30 detik","40 detik","45 detik","90 detik"], 1),
    U("Lagu kebangsaan \"Indonesia Raya\" diciptakan oleh…", ["Ismail Marzuki","W.R. Supratman","Cornel Simanjuntak","Kusbini"], 1),
    J("Toko memberi diskon 50%, lalu di kasir kamu dapat diskon tambahan 50% dari harga setelah diskon. Total kamu hemat berapa persen dari harga awal?", ["100%","75%","50%","25%"], 1),
    B("Tumbuhan menghasilkan oksigen saat berfotosintesis.", true),
    J("Dalam satu tahun, berapa kali tanggal 30 Februari terjadi?", ["Sekali","Tidak pernah","Sekali tiap 4 tahun","Dua kali"], 1),
    U("Samudra terluas di dunia adalah…", ["Samudra Hindia","Samudra Atlantik","Samudra Pasifik","Samudra Arktik"], 2),
    J("Kamu memotret 5 temanmu yang berdiri berjajar, tanpa cermin dan bukan selfie. Berapa orang yang terlihat di foto itu?", ["6","5","4","1"], 1),
    J("Umur Rina sekarang dua kali umur adiknya yang berusia 6 tahun. Saat adiknya berumur 12 tahun, berapa umur Rina?", ["24 tahun","18 tahun","20 tahun","12 tahun"], 1),
    B("Ikan hiu termasuk hewan mamalia.", false),
    U("Satu tim sepak bola memainkan berapa pemain di lapangan?", ["9","10","11","12"], 2),
    J("Ada 1 kotak besar. Di dalamnya ada 2 kotak sedang, dan di dalam setiap kotak sedang ada 3 kotak kecil. Berapa jumlah semua kotak?", ["6","9","7","8"], 1),
    J("Di loket bank kamu dapat nomor antrean 35. Saat ini yang dipanggil nomor 27. Berapa orang lagi yang dilayani sebelum giliranmu?", ["8","7","9","6"], 1),
    B("Candi Borobudur terletak di Provinsi Jawa Tengah.", true),
    U("Benua terkecil di dunia adalah…", ["Eropa","Australia","Antartika","Amerika Selatan"], 1),
    J("Kalau \"APEL\" ditulis terbalik menjadi \"LEPA\", maka \"MALAM\" ditulis terbalik menjadi…", ["MALAM","MALMA","MAMAL","LAMAM"], 0)
  ]),
  batch(3, [
    J("Pak RT menanam 10 pohon berjajar lurus di pinggir jalan, jarak antarpohon 5 meter. Berapa jarak pohon pertama ke pohon terakhir?", ["50 meter","45 meter","55 meter","40 meter"], 1),
    U("Alat musik sasando berasal dari provinsi…", ["Bali","Nusa Tenggara Timur","Maluku","Papua"], 1),
    J("Harga cabai naik 50%, lalu seminggu kemudian turun 50%. Dibanding harga awal, harganya sekarang…", ["Sama saja","Lebih murah","Lebih mahal","Turun 100%"], 1),
    B("Kita melihat kilat lebih dulu sebelum mendengar guntur karena cahaya lebih cepat daripada suara.", true),
    J("Segelas air diisi penuh dengan es batu yang mengapung sampai airnya tepat di bibir gelas. Setelah semua es mencair, apa yang terjadi?", ["Air tumpah","Air tidak tumpah","Airnya berkurang setengah","Gelasnya retak"], 1),
    U("Unsur kimia dengan simbol \"Au\" adalah…", ["Perak","Aluminium","Emas","Tembaga"], 2),
    J("Di keypad HP, angka 1 ada di pojok kiri atas. Di kalkulator biasa, angka 1 ada di…", ["Kiri atas","Kiri bawah","Tengah","Kanan atas"], 1),
    J("Sebuah perahu hanya muat 2 orang. Ada 3 orang yang mau menyeberang dan tidak ada orang lain di seberang. Paling sedikit berapa kali perahu harus melintasi sungai?", ["2 kali","3 kali","4 kali","5 kali"], 1),
    B("Pulau Kalimantan terbagi ke dalam wilayah tiga negara.", true),
    U("Novel \"Laskar Pelangi\" ditulis oleh…", ["Tere Liye","Andrea Hirata","Pramoedya Ananta Toer","Dee Lestari"], 1),
    J("Semua kucing punya ekor. Hewan peliharaan Rina punya ekor. Jadi peliharaan Rina…", ["Pasti kucing","Belum tentu kucing","Pasti bukan kucing","Pasti anjing"], 1),
    J("Dalam sehari semalam (24 jam), jarum PENDEK jam dinding berputar penuh berapa kali?", ["1 kali","2 kali","12 kali","24 kali"], 1),
    B("Unta menyimpan cadangan air di punuknya.", false),
    U("Gas yang paling banyak terkandung di udara Bumi adalah…", ["Oksigen","Nitrogen","Karbon dioksida","Hidrogen"], 1),
    J("Kamu punya kotak korek berisi 10 batang. Kamu menyalakan 1 batang, lalu memakai apinya untuk menyalakan 9 lilin. Berapa batang korek yang tersisa?", ["0","1","9","10"], 2)
  ]),
  batch(4, [
    J("Kamu membaca buku dari halaman 15 sampai halaman 30. Berapa halaman yang sudah kamu baca?", ["15","16","14","30"], 1),
    U("Mata uang negara Korea Selatan adalah…", ["Yen","Won","Baht","Rupee"], 1),
    J("Kamu menabung Rp1.000 di hari pertama, Rp2.000 di hari kedua, Rp3.000 di hari ketiga, dan seterusnya. Berapa TOTAL tabunganmu di akhir hari kelima?", ["Rp5.000","Rp10.000","Rp15.000","Rp25.000"], 2),
    B("Tikus tidak bisa muntah.", true),
    J("Di sebuah antrean ada 5 orang di depanmu dan 5 orang di belakangmu. Berapa jumlah orang di antrean itu?", ["10","11","12","9"], 1),
    U("Anoa adalah hewan endemik dari pulau…", ["Sumatera","Kalimantan","Sulawesi","Papua"], 2),
    J("Seorang bayi lahir tanggal 29 Februari 2024. Kapan ia bisa merayakan ulang tahun tepat di tanggal lahirnya untuk pertama kali?", ["29 Februari 2025","29 Februari 2027","29 Februari 2028","29 Februari 2029"], 2),
    J("Kalau kemarin hari Minggu, maka tiga hari setelah besok adalah hari…", ["Kamis","Jumat","Sabtu","Rabu"], 1),
    B("Bahasa resmi negara Brasil adalah bahasa Spanyol.", false),
    U("Negara Mesir terletak di benua…", ["Asia","Eropa","Afrika","Australia"], 2),
    J("Saat pertandingan sepak bola resmi dimulai, ada berapa pemain di lapangan (tidak termasuk wasit)?", ["11","22","20","24"], 1),
    J("Sebuah buku bernomor halaman 1 sampai 200 dicetak bolak-balik di setiap lembar. Berapa lembar kertas isi buku itu?", ["200","100","50","400"], 1),
    B("Kanguru tidak bisa berjalan mundur dengan mudah.", true),
    U("Satuan untuk mengukur kuat arus listrik adalah…", ["Volt","Watt","Ampere","Ohm"], 2),
    J("Ayah 30 tahun lebih tua daripada anaknya. Sepuluh tahun lagi, selisih umur mereka menjadi…", ["40 tahun","30 tahun","20 tahun","10 tahun"], 1)
  ]),
  batch(5, [
    J("Di tahun yang BUKAN kabisat, tanggal berapa yang selalu jatuh pada hari yang sama dengan 1 Januari?", ["1 Juli","31 Desember","1 Desember","30 Juni"], 1),
    U("Telepon pertama kali dipatenkan oleh…", ["Thomas Alva Edison","Alexander Graham Bell","Nikola Tesla","Guglielmo Marconi"], 1),
    J("Merebus 1 telur sampai matang butuh 10 menit. Berapa menit untuk merebus 5 telur sekaligus di panci yang sama?", ["50 menit","10 menit","15 menit","25 menit"], 1),
    B("Pohon pisang punya batang berkayu seperti pohon mangga.", false),
    J("Kamu punya Rp10.000. Kamu habiskan setengahnya untuk makan siang, lalu setengah dari sisanya untuk es teh. Berapa sisa uangmu?", ["Rp0","Rp2.500","Rp5.000","Rp7.500"], 1),
    U("Ibu kota Provinsi Sulawesi Selatan adalah…", ["Manado","Palu","Makassar","Kendari"], 2),
    J("Sebuah ruangan berbentuk kubus. Ada berapa sudut (pojok) di ruangan itu?", ["4","6","8","12"], 2),
    J("Kantor punya 10 karyawan. Hari ini kamu datang urutan ke-3 dari yang PALING TERAKHIR. Kamu datang urutan ke berapa dari yang paling awal?", ["7","8","3","9"], 1),
    B("Cahaya Matahari butuh sekitar 8 menit untuk sampai ke Bumi.", true),
    U("Lukisan \"Mona Lisa\" dibuat oleh…", ["Michelangelo","Leonardo da Vinci","Vincent van Gogh","Pablo Picasso"], 1),
    J("Di ruang hampa udara, bola bowling dan bola pingpong dijatuhkan dari ketinggian yang sama pada saat bersamaan. Mana yang sampai di bawah duluan?", ["Bola bowling","Bola pingpong","Sampai bersamaan","Keduanya melayang"], 2),
    J("Ada berapa huruf U dalam tulisan \"TUJUH PULUH TUJUH\"?", ["4","5","6","7"], 2),
    B("Kota Bandung dijuluki \"Paris van Java\".", true),
    U("Jumlah besar sudut dalam sebuah segitiga adalah…", ["90 derajat","180 derajat","270 derajat","360 derajat"], 1),
    J("Kamu tidur 8 jam setiap hari. Selama 30 hari, total waktu tidurmu sama dengan berapa hari penuh?", ["8 hari","10 hari","12 hari","30 hari"], 1)
  ]),
  batch(6, [
    J("Abang ojol bilang \"5 menit lagi\" pukul 19.00, lalu mengulangnya tiap 5 menit sampai total 4 kali. Dia baru muncul tepat 5 menit setelah ucapan terakhir. Pukul berapa dia sampai?", ["19.05 (versi abangnya)","19.15","19.20","Habis lebaran"], 2),
    U("Kesenian Reog berasal dari daerah…", ["Banyuwangi","Ponorogo","Madiun","Kediri"], 1),
    J("Dodi memanggul galon KOSONG ukuran 19 liter ke lantai 3 kosan sambil ngos-ngosan seperti pahlawan. Berapa liter air yang dia bawa?", ["19 liter","18,5 liter","0 liter","19 liter keringat"], 2),
    B("Paus biru adalah hewan terbesar yang masih hidup di Bumi.", true),
    J("Saat baterai HP tinggal 5%, kamu screenshot layarnya. Besoknya baterai sudah 100%, lalu kamu buka screenshot itu. Angka baterai DI DALAM gambar menunjukkan…", ["100%","5%","95%","Kasihan, tolong dicas"], 1),
    U("Ibu kota negara Thailand adalah…", ["Hanoi","Manila","Bangkok","Phnom Penh"], 2),
    J("Pulang kondangan, kamu memakai sandal KIRI milikmu dan sandal KANAN milik Pak RT. Pak RT pasrah memakai dua sandal yang tersisa. Apa yang dia pakai?", ["Dua sandal kiri","Kiri milik Pak RT dan kanan milikmu","Dua sandal kanan","Sepatu, karena trauma"], 1),
    J("Paket COD-mu Rp47.000. Kurir tidak punya uang kecil, jadi kamu menyerahkan Rp50.000 ditambah Rp2.000. Berapa kembalian yang harus dia kasih?", ["Rp3.000","Rp5.000","Rp2.000","Ikhlasin aja, Kak"], 1),
    B("Ibu kota negara Turki adalah Istanbul.", false),
    U("Sungai terpanjang di Indonesia adalah…", ["Musi","Mahakam","Kapuas","Bengawan Solo"], 2),
    J("Rapat Zoom dijadwalkan 60 menit. 10 menit habis buat \"suara saya kedengeran nggak?\", 10 menit lagi buat salah share screen, tapi rapat tetap selesai tepat waktu. Berapa menit rapatnya berlangsung?", ["40 menit","60 menit","80 menit","Selamanya"], 1),
    J("Temanmu kirim voice note 4 menit. Kamu putar dengan kecepatan 2x, tidak paham, lalu putar ulang sekali lagi tetap 2x. Total berapa menit hidupmu terpakai?", ["2 menit","4 menit","8 menit","Mending ditelepon"], 1),
    B("Pada kuda laut, yang mengandung dan melahirkan anak adalah si jantan.", true),
    U("Planet yang paling dekat dengan Matahari adalah…", ["Venus","Merkurius","Mars","Bumi"], 1),
    J("Kamu menghabiskan semua daging dari 10 tusuk sate dengan penuh penghayatan. Berapa tusuk yang tersisa di piringmu?", ["0","10","40","Ikut ketelan semua"], 1)
  ]),
  batch(7, [
    J("Deadline tugas Jumat pukul 23.59. Dosen berbaik hati menambah waktu 2×24 jam. Kamu tetap setor 1 menit SETELAH deadline baru. Kapan kamu setor?", ["Minggu 00.00","Senin 00.00","Senin 23.59","Semester depan"], 1),
    U("Ibu kota negara Kanada adalah…", ["Toronto","Vancouver","Ottawa","Montreal"], 2),
    J("Pukul 19.00 kamu kirim \"otw\" padahal belum mandi. Mandi 15 menit, dandan 20 menit, lalu perjalanan 25 menit. Pukul berapa kamu benar-benar sampai?", ["19.25","20.00","19.00, kan sudah otw","19.35"], 1),
    B("Bunga Rafflesia arnoldii mekar sepanjang tahun tanpa pernah layu.", false),
    J("Warung berjarak 100 langkah dari kos. Kamu butuh sabun, odol, dan sampo, tapi tiap sampai warung cuma ingat SATU barang lalu pulang dulu. Berapa langkah sampai ketiganya ada di kos?", ["300","600","200","Mending ngekos di warung"], 1),
    U("Tari Kecak berasal dari daerah…", ["Bali","Jawa Timur","Lombok","Aceh"], 0),
    J("Kamu sendirian di lift dan memencet tombol lantai 5 sebanyak 7 kali biar cepat sampai. Berapa kali lift berhenti di lantai 5?", ["7 kali","35 kali","1 kali","Liftnya tersinggung, 0"], 2),
    J("Katanya diet: kamu pesan nasi setengah porsi. Lalu kamu nambah \"setengah aja\" sebanyak 3 kali. Total nasi yang masuk perut?", ["Setengah porsi","1,5 porsi","2 porsi","Tetap diet, kan setengah"], 2),
    B("Antartika, benua es itu, tergolong gurun terluas di dunia.", true),
    U("Vitamin yang dibentuk kulit dengan bantuan sinar matahari adalah vitamin…", ["A","B","C","D"], 3),
    J("Doi \"sedang mengetik…\" selama 3 menit penuh. Kamu sudah deg-degan, lalu yang masuk cuma: \"ok\". Berapa huruf yang kamu terima?", ["180","2","3","Ribuan, tersirat"], 1),
    J("Chargermu dipinjam Beni, lalu Beni meminjamkannya ke Caca. Saat HP-mu sekarat, kamu \"pinjam\" charger itu dari Caca. Sebenarnya charger siapa yang kamu pinjam?", ["Punya Caca","Punya Beni","Punyamu sendiri","Punya PLN"], 2),
    B("Sidik jari koala sangat mirip dengan sidik jari manusia.", true),
    U("Ada berapa warna pada urutan pelangi yang biasa diajarkan di sekolah?", ["5","6","7","9"], 2),
    J("Temanmu utang Rp100.000 dan mencicil Rp10.000 tiap tanggal 1, mulai 1 Januari tanpa pernah bolong. Tanggal berapa utangnya lunas?", ["1 November","1 Oktober","1 Desember","Saat kamu lupa"], 1)
  ])
];
