import type { Mission } from "../../types";

export const gempa: Mission[] = [
  {
    id: "gempa-1", region: "gempa", num: 4, name: "Getaran Pertama",
    desc: "Latih perlindungan diri saat bumi bergetar.",
    briefing: "Seismograf mencatat getaran di Kota Harapan. Ajari warga sekolah cara melindungi diri.",
    material: [
      { title: "Gempa bumi", text: "Kulit bumi tersusun dari lempeng-lempeng besar yang bergerak sangat lambat. Saat batuan yang tertekan tiba-tiba patah atau bergeser, energinya merambat sebagai getaran: gempa tektonik." },
      { title: "Perlindungan diri", text: "Ingat 3B: Berlutut/merunduk, Berlindung di bawah meja yang kuat, dan Berpegangan sampai getaran berhenti." },
    ],
    goals: ["Bicara dengan Ibu Guru", "Berlindung tepat waktu", "Urutkan tindakan evakuasi"],
    steps: [
      { t: "talk", text: "Temui Ibu Guru di depan sekolah", npc: "guru", lines: [
        { who: "guru", text: "Anak-anak belum tahu cara berlindung. Tolong tunjukkan, ya." },
        { who: "saya", text: "Siap, Bu. Ada meja latihan di halaman. Jika sirene berbunyi, segera berlindung!" },
      ] },
      { t: "drill", text: "GEMPA! Lari ke meja latihan yang kuat", pos: [6, 14], label: "Meja perlindungan", seconds: 14, why: "Merunduk, lindungi kepala, dan pegang kaki meja. Jauhi kaca, lemari, dan benda yang bisa jatuh." },
      { t: "sequence", text: "Susun langkah aman di pos penyelamatan", pos: [12, 20], title: "Langkah Saat Gempa di Kelas", items: ["Merunduk dan berlindung di bawah meja", "Pegang meja sampai getaran berhenti", "Keluar dengan tertib sambil melindungi kepala", "Berkumpul di lapangan terbuka"], why: "Jangan berlari saat getaran masih kuat karena mudah jatuh atau tertimpa benda." },
    ],
    quiz: [
      { type: "pg", q: "Gempa tektonik disebabkan oleh …", options: ["Hujan lebat", "Pergerakan lempeng bumi", "Angin kencang", "Pasang air laut"], answer: 1, why: "Pergeseran lempeng melepaskan energi yang merambat sebagai getaran." },
      { type: "bs", q: "Saat gempa di gedung bertingkat, kita harus turun menggunakan lift.", answer: false, why: "Lift bisa macet atau rusak. Gunakan tangga darurat setelah getaran berhenti." },
      { type: "situasi", q: "Kamu di kelas saat gempa. Meja ada di dekatmu. Apa tindakan pertama?", options: ["Berlari ke pintu sambil berdesakan", "Merunduk, berlindung di bawah meja, berpegangan", "Berdiri dekat jendela"], answer: 1, why: "Berlindung melindungi kepala dan tubuh dari benda jatuh." },
      { type: "urut", q: "Urutkan tindakan saat gempa.", items: ["Merunduk", "Berlindung", "Berpegangan", "Keluar ke titik kumpul"], why: "Lindungi diri dulu, baru keluar setelah aman." },
    ],
    reflection: "Di ruang kelasmu, di mana tempat paling aman untuk berlindung?",
    reward: { xp: 200, coins: 70 },
  },
  {
    id: "gempa-2", region: "gempa", num: 5, name: "Kota Darurat",
    desc: "Amati kerusakan dan siapkan posko darurat.",
    briefing: "Gempa telah berhenti, tetapi gempa susulan mungkin terjadi. Data kerusakan kota dan kumpulkan kebutuhan posko.",
    material: [
      { title: "Perubahan permukaan bumi", text: "Gempa dapat membuat tanah retak, turun, atau terangkat. Getaran juga bisa memicu longsor dan likuefaksi, yaitu tanah berpasir jenuh air yang kehilangan kekuatan." },
      { title: "Magnitudo dan pusat gempa", text: "Magnitudo menyatakan besar energi gempa. Titik di dalam bumi tempat gempa bermula disebut hiposentrum; titik di permukaan tepat di atasnya disebut episentrum." },
    ],
    goals: ["Mendata 3 kerusakan", "Mengumpulkan perbekalan", "Menjodohkan istilah gempa"],
    steps: [
      { t: "talk", text: "Lapor ke Komandan di depan pusat komando", npc: "komandan", lines: [
        { who: "komandan", text: "Waspadai gempa susulan. Jangan masuk bangunan yang retak!" },
        { who: "saya", text: "Siap, Komandan. Saya data kerusakan dari luar." },
      ] },
      { t: "observe", text: "Data 3 kerusakan dari jarak aman", points: [
        { pos: [-3, -6], label: "Retakan jalan", fact: "Retakan menunjukkan permukaan tanah bergeser akibat getaran." },
        { pos: [-18, -4], label: "Dinding retak", fact: "Bangunan retak bisa runtuh saat gempa susulan. Beri garis pembatas." },
        { pos: [22, -3], label: "Tiang listrik miring", fact: "Kabel putus berbahaya. Jangan disentuh dan laporkan ke petugas." },
      ] },
      { t: "collect", text: "Kumpulkan perbekalan posko darurat", items: [
        { pos: [-7, 18], label: "Air minum", fact: "Air bersih adalah kebutuhan utama pengungsi." },
        { pos: [9, 18], label: "Selimut", fact: "Selimut menjaga tubuh tetap hangat di tenda." },
        { pos: [20, 16], label: "Kotak P3K", fact: "Luka harus segera dibersihkan agar tidak infeksi." },
      ] },
      { t: "match", text: "Buat papan informasi di posko evakuasi", pos: [12, 21], title: "Istilah Gempa", pairs: [["Hiposentrum", "Sumber gempa di dalam bumi"], ["Episentrum", "Titik di permukaan di atas sumber"], ["Seismograf", "Alat pencatat getaran"], ["Gempa susulan", "Getaran setelah gempa utama"]], why: "Informasi yang benar membuat warga tenang dan tidak percaya kabar bohong." },
    ],
    quiz: [
      { type: "pg", q: "Alat pencatat getaran gempa adalah …", options: ["Termometer", "Seismograf", "Barometer", "Anemometer"], answer: 1, why: "Seismograf merekam gelombang gempa." },
      { type: "bs", q: "Waktu terjadinya gempa dapat diramalkan dengan tepat sehari sebelumnya.", answer: false, why: "Sampai saat ini belum ada teknologi yang bisa memastikan waktu gempa. Karena itu kesiapsiagaan sangat penting." },
      { type: "cocok", q: "Jodohkan dampak gempa.", pairs: [["Likuefaksi", "Tanah seperti mencair"], ["Longsor", "Tanah lereng runtuh"], ["Retakan", "Permukaan tanah terbelah"]], why: "Gempa dapat mengubah permukaan bumi dengan cepat." },
      { type: "situasi", q: "Temanmu mendapat pesan berantai 'nanti malam ada gempa besar'. Sebaiknya?", options: ["Sebarkan agar semua tahu", "Cek informasi resmi BMKG dan tetap tenang", "Panik dan bersembunyi"], answer: 1, why: "Gunakan sumber resmi seperti BMKG. Kabar tanpa dasar menimbulkan kepanikan." },
    ],
    reflection: "Apa saja isi tas siaga bencana yang ingin kamu siapkan bersama keluarga?",
    reward: { xp: 240, coins: 80 },
  },
  {
    id: "gempa-3", region: "gempa", num: 6, name: "Mencari Korban",
    desc: "Temukan warga yang membutuhkan bantuan.",
    briefing: "Beberapa warga terpisah dari keluarganya. Dengarkan instruksi, tentukan prioritas, lalu antar mereka ke posko.",
    material: [
      { title: "Prioritas pertolongan", text: "Petugas menolong korban yang paling terancam lebih dulu. Korban dengan cedera berat tidak boleh dipindahkan sembarangan; panggil tenaga terlatih." },
      { title: "Evakuasi", text: "Titik kumpul berada di lapangan terbuka, jauh dari gedung, tiang listrik, pohon besar, dan lereng." },
    ],
    goals: ["Menentukan prioritas", "Menyelamatkan 4 warga"],
    steps: [
      { t: "talk", text: "Temui Petugas Penyelamat di posko", npc: "petugas", lines: [
        { who: "petugas", text: "Ada empat warga belum melapor. Mereka selamat tetapi kebingungan." },
        { who: "saya", text: "Saya cari dan antar ke titik kumpul, Kak." },
      ] },
      { t: "choose", text: "Tentukan prioritas di persimpangan", pos: [0, 13], title: "Siapa Ditolong Dulu?", situation: "Ada tiga laporan sekaligus. Mana yang didahulukan?", options: [
        { label: "Orang yang meminta dicarikan sepatu", ok: false, why: "Barang tidak mengancam nyawa." },
        { label: "Anak sendirian di dekat bangunan retak", ok: true, why: "Benar. Ia paling terancam jika terjadi gempa susulan." },
        { label: "Warga sehat yang sudah berada di lapangan", ok: false, why: "Ia sudah berada di tempat aman." },
      ] },
      { t: "rescue", text: "Temukan warga dan antar ke titik kumpul", safe: [14, 23], safeName: "Titik Kumpul", victims: [
        { pos: [24, 9], name: "Raka", kind: "anakL", say: "Aku terpisah dari Ayah, Kak." },
        { pos: [-24, 7], name: "Bu Rina", kind: "ibu", say: "Saya khawatir masuk rumah lagi. Saya ikut." },
        { pos: [-16, -18], name: "Kakek Umar", kind: "kakek", say: "Pelan-pelan ya, Nak." },
        { pos: [17, -17], name: "Nisa", kind: "anakP", say: "Alhamdulillah ada tim penyelamat!" },
      ] },
    ],
    quiz: [
      { type: "pg", q: "Tempat berkumpul yang aman setelah gempa adalah …", options: ["Bawah tiang listrik", "Lapangan terbuka", "Teras gedung tinggi"], answer: 1, why: "Lapangan terbuka jauh dari benda yang dapat roboh." },
      { type: "bs", q: "Korban yang cedera di leher boleh langsung ditarik dan diangkat.", answer: false, why: "Memindahkan sembarangan dapat memperparah cedera. Panggil petugas medis." },
      { type: "situasi", q: "Setelah gempa, kamu ingin mengambil mainan di rumah yang retak. Apa keputusanmu?", options: ["Masuk cepat-cepat", "Tidak masuk sampai petugas menyatakan aman", "Menyuruh adik yang masuk"], answer: 1, why: "Nyawa lebih berharga daripada barang." },
      { type: "urut", q: "Urutkan proses pertolongan.", items: ["Pastikan lokasi aman", "Laporkan kepada orang dewasa/petugas", "Tenangkan korban", "Antar ke posko bila mampu berjalan"], why: "Keamanan penolong dan korban selalu nomor satu." },
    ],
    reflection: "Bagaimana caramu menenangkan teman yang ketakutan?",
    reward: { xp: 280, coins: 95 },
  },
];
