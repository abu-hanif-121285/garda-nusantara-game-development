import type { Mission } from "../../types";

export const banjir: Mission[] = [
  {
    id: "banjir-1", region: "banjir", num: 1, name: "Peringatan Banjir",
    desc: "Terima laporan, amati desa, dan bantu warga membaca tanda banjir.",
    briefing: "Pusat Komando menerima laporan: hujan lebat turun sejak semalam dan air sungai di Desa Sukamaju terus naik. Temui Kepala Desa dan amati kondisi desa.",
    material: [
      { title: "Siklus air", text: "Panas matahari membuat air menguap (evaporasi). Uap air naik, mendingin, lalu menjadi titik air di awan (kondensasi). Air turun sebagai hujan (presipitasi), meresap ke tanah (infiltrasi), atau mengalir ke sungai dan laut." },
      { title: "Curah hujan", text: "Curah hujan adalah banyaknya air hujan yang turun. Diukur dengan penakar hujan dalam milimeter (mm). Hujan lebat yang lama dapat membuat sungai meluap." },
    ],
    goals: ["Melapor ke Kepala Desa", "Mengamati 3 tanda banjir", "Menyusun urutan siklus air", "Memberi peringatan yang tepat"],
    steps: [
      { t: "talk", text: "Bicara dengan Kepala Desa di depan balai desa", npc: "kades", lines: [
        { who: "kades", text: "Alhamdulillah, tim GARDA sudah datang! Air sungai naik sejak subuh." },
        { who: "saya", text: "Siap, Pak. Saya akan mengamati kondisi desa terlebih dahulu." },
        { who: "kades", text: "Periksa sungai, selokan, dan alat penakar hujan di dekat jembatan." },
      ] },
      { t: "observe", text: "Amati 3 tanda bahaya banjir", points: [
        { pos: [-3, -17], label: "Tinggi air sungai", fact: "Air sungai sudah melewati garis kuning. Jika sungai tidak mampu menampung air, air meluap ke permukiman." },
        { pos: [6, 4], label: "Selokan tersumbat", fact: "Sampah menyumbat selokan sehingga air hujan tidak bisa mengalir. Air pun menggenangi jalan." },
        { pos: [-8, -3], label: "Penakar hujan", fact: "Penakar menunjukkan 120 mm dalam sehari. Menurut BMKG, 100–150 mm per hari termasuk hujan sangat lebat." },
      ] },
      { t: "sequence", text: "Jelaskan siklus air kepada warga di balai desa", pos: [-10, 10], title: "Susun Siklus Air", items: ["Evaporasi: air menguap terkena panas matahari", "Kondensasi: uap air menjadi awan", "Presipitasi: air turun sebagai hujan", "Infiltrasi & aliran: air meresap atau mengalir ke sungai"], why: "Siklus air berputar terus: menguap → mengembun → turun hujan → meresap/mengalir → menguap lagi." },
      { t: "choose", text: "Putuskan tindakan peringatan di pos penyelamatan", pos: [12, 20], title: "Keputusan Peringatan", situation: "Air sudah melewati garis kuning dan hujan masih turun di hulu. Apa yang kamu sarankan?", options: [
        { label: "Menunggu sampai air masuk ke rumah", ok: false, why: "Menunggu terlalu berbahaya. Jalan bisa terputus dan arus menjadi deras sehingga evakuasi sulit." },
        { label: "Bunyikan peringatan, siapkan evakuasi warga rentan", ok: true, why: "Tepat! Peringatan dini memberi waktu untuk mematikan listrik, mengamankan dokumen, dan mengungsikan lansia serta anak-anak lebih dulu." },
        { label: "Mengajak anak-anak melihat arus sungai", ok: false, why: "Tepi sungai yang meluap sangat berbahaya karena tanah licin dan arus deras." },
      ] },
    ],
    quiz: [
      { type: "pg", q: "Perubahan air menjadi uap karena panas matahari disebut …", options: ["Kondensasi", "Evaporasi", "Presipitasi", "Infiltrasi"], answer: 1, why: "Evaporasi adalah penguapan. Kondensasi adalah pengembunan uap menjadi titik air." },
      { type: "bs", q: "Sampah di selokan dapat menyebabkan banjir.", answer: true, why: "Sampah menghambat aliran air sehingga air hujan meluap ke jalan dan rumah." },
      { type: "urut", q: "Urutkan proses siklus air.", items: ["Penguapan", "Pembentukan awan", "Hujan", "Air mengalir ke sungai"], why: "Air menguap, mengembun menjadi awan, turun sebagai hujan, lalu mengalir kembali." },
      { type: "situasi", q: "Radio mengumumkan status sungai naik ke tingkat Siaga. Kamu di rumah bersama keluarga. Apa yang dilakukan?", options: ["Tetap tidur", "Siapkan tas siaga dan ikuti arahan petugas", "Bermain air di halaman"], answer: 1, why: "Tas siaga (air minum, obat, senter, dokumen) membantu keluarga siap mengungsi kapan saja." },
    ],
    reflection: "Kebiasaan apa di rumahmu yang bisa membantu mencegah selokan tersumbat?",
    reward: { xp: 180, coins: 60 },
  },
  {
    id: "banjir-2", region: "banjir", num: 2, name: "Evakuasi Warga",
    desc: "Ambil perlengkapan dan bawa warga ke posko pengungsian.",
    briefing: "Air sudah masuk permukiman. Ambil perlengkapan keselamatan, temukan warga yang terjebak, dan antar mereka ke posko pengungsian lewat jalur aman.",
    material: [
      { title: "Penyebab banjir", text: "Banjir terjadi saat air terlalu banyak dan tidak tertampung atau tidak meresap. Penyebabnya: hujan lebat, sungai dangkal atau sempit, sampah, berkurangnya pohon, dan tanah tertutup beton." },
      { title: "Aliran air", text: "Air selalu mengalir dari tempat tinggi ke tempat rendah. Karena itu daerah rendah dan bantaran sungai lebih dulu tergenang." },
    ],
    goals: ["Mengambil perlengkapan", "Memilih jalur aman", "Menyelamatkan 3 warga"],
    steps: [
      { t: "talk", text: "Temui Petugas Penyelamat di posko pengungsian", npc: "petugas", lines: [
        { who: "petugas", text: "Tiga warga belum mengungsi. Sebelum masuk area banjir, lengkapi peralatanmu." },
        { who: "saya", text: "Siap, Kak! Keselamatan penolong juga penting." },
      ] },
      { t: "collect", text: "Ambil 3 perlengkapan keselamatan", items: [
        { pos: [-9, 17], label: "Pelampung", fact: "Pelampung menjaga tubuh tetap mengapung." },
        { pos: [6, 21], label: "Tali penyelamat", fact: "Tali digunakan sebagai pegangan saat melintasi genangan." },
        { pos: [17, 17], label: "Kotak P3K", fact: "Kotak P3K dipakai untuk pertolongan pertama pada luka." },
      ] },
      { t: "choose", text: "Pilih jalur evakuasi di persimpangan desa", pos: [0, 13], title: "Pilih Jalur Aman", situation: "Ada tiga jalur dari permukiman ke posko. Mana yang paling aman?", options: [
        { label: "Jalur tepi sungai yang lebih pendek", ok: false, why: "Tepi sungai rawan arus deras dan longsor bibir sungai." },
        { label: "Jalan desa yang lebih tinggi dan jauh dari kabel listrik", ok: true, why: "Benar! Tempat lebih tinggi genangannya dangkal, dan menjauhi kabel listrik mencegah sengatan." },
        { label: "Lewat selokan besar agar cepat", ok: false, why: "Selokan tidak terlihat saat banjir dan bisa membuat orang terperosok." },
      ] },
      { t: "rescue", text: "Selamatkan warga lalu antar ke posko pengungsian", safe: [14, 23], safeName: "Posko Pengungsian", victims: [
        { pos: [-18, -4], name: "Nenek Siti", kind: "nenek", say: "Terima kasih, Nak. Nenek susah berjalan sendirian." },
        { pos: [8, -5], name: "Pak Budi", kind: "bapak", say: "Listrik rumah sudah saya matikan. Saya ikut!" },
        { pos: [23, -3], name: "Aisyah", kind: "anakP", say: "Aku takut airnya naik. Antar aku ya, Kak." },
      ] },
    ],
    quiz: [
      { type: "pg", q: "Air mengalir dari …", options: ["Tempat rendah ke tinggi", "Tempat tinggi ke rendah", "Timur ke barat saja"], answer: 1, why: "Gravitasi bumi membuat air mengalir menuju tempat yang lebih rendah." },
      { type: "bs", q: "Saat banjir, instalasi listrik di rumah sebaiknya dimatikan.", answer: true, why: "Air menghantarkan listrik. Orang dewasa perlu mematikan listrik dari meteran dengan tangan kering." },
      { type: "cocok", q: "Jodohkan perlengkapan dengan fungsinya.", pairs: [["Pelampung", "Membantu tetap mengapung"], ["Senter", "Penerangan saat gelap"], ["Kotak P3K", "Merawat luka ringan"]], why: "Setiap perlengkapan punya fungsi agar evakuasi aman." },
      { type: "situasi", q: "Siapa yang sebaiknya dievakuasi lebih dulu?", options: ["Orang yang paling kuat", "Lansia, balita, ibu hamil, dan penyandang disabilitas", "Yang punya barang paling banyak"], answer: 1, why: "Kelompok rentan membutuhkan bantuan dan waktu lebih banyak." },
    ],
    reflection: "Mengapa penolong harus memastikan dirinya aman sebelum menolong orang lain?",
    reward: { xp: 220, coins: 75 },
  },
  {
    id: "banjir-3", region: "banjir", num: 3, name: "Selamatkan Sekolah",
    desc: "Bersihkan saluran air dan amankan SD Tunas Bangsa.",
    briefing: "SD Tunas Bangsa terancam tergenang. Bersihkan saluran, pasang karung pasir, dan pelajari cara mengurangi risiko banjir di sekolah.",
    material: [
      { title: "Dampak banjir", text: "Banjir merusak rumah dan sekolah, mencemari air bersih, mengganggu belajar, dan memicu penyakit seperti diare dan leptospirosis." },
      { title: "Mitigasi banjir", text: "Mitigasi adalah upaya mengurangi risiko bencana: tidak membuang sampah ke sungai, menanam pohon, membuat lubang resapan biopori, mengeruk sungai, dan membangun tanggul." },
    ],
    goals: ["Membersihkan 3 sumbatan", "Memasang karung pasir", "Memilih solusi jangka panjang"],
    steps: [
      { t: "talk", text: "Bicara dengan Ibu Guru di depan sekolah", npc: "guru", lines: [
        { who: "guru", text: "Buku-buku sudah kami pindahkan ke rak atas. Tapi air di halaman terus naik." },
        { who: "saya", text: "Kita bersihkan salurannya dan pasang penahan air, Bu." },
      ] },
      { t: "act", text: "Bersihkan 3 sumbatan sampah", kind: "bersih", targets: [
        { pos: [8, 12], label: "Sumbatan barat", fact: "Plastik tidak mudah terurai. Ia dapat menyumbat saluran bertahun-tahun." },
        { pos: [22, 12], label: "Sumbatan timur", fact: "Pakai sarung tangan saat membersihkan agar terhindar dari kuman." },
        { pos: [8, 0], label: "Sumbatan belakang", fact: "Saluran yang bersih membuat air cepat mengalir ke sungai." },
      ] },
      { t: "act", text: "Pasang karung pasir di halaman sekolah", kind: "pasang", targets: [
        { pos: [13, 13], label: "Titik tanggul 1", fact: "Karung pasir menahan air agar tidak masuk ke bangunan." },
        { pos: [16, 13], label: "Titik tanggul 2", fact: "Karung disusun saling tumpang seperti batu bata." },
        { pos: [19, 13], label: "Titik tanggul 3", fact: "Karung pasir adalah solusi darurat, bukan jangka panjang." },
      ] },
      { t: "choose", text: "Usulkan solusi jangka panjang kepada Ibu Guru", pos: [14, 15], title: "Rencana Sekolah Tangguh", situation: "Agar sekolah tidak mudah banjir lagi, program mana yang paling baik?", options: [
        { label: "Menyemen seluruh halaman", ok: false, why: "Semen membuat air tidak bisa meresap sehingga genangan makin cepat terjadi." },
        { label: "Membuat lubang biopori, menanam pohon, dan piket kebersihan saluran", ok: true, why: "Tepat! Air lebih banyak meresap dan saluran tetap lancar." },
        { label: "Membuang sampah ke sungai agar halaman bersih", ok: false, why: "Sampah di sungai mendangkalkan dan menyumbat aliran sehingga banjir makin parah." },
      ] },
    ],
    quiz: [
      { type: "pg", q: "Lubang biopori berguna untuk …", options: ["Menambah sampah plastik", "Membantu air meresap ke tanah", "Membuat jalan licin"], answer: 1, why: "Biopori memperbesar resapan air dan sampah organik di dalamnya menjadi kompos." },
      { type: "bs", q: "Menutup semua tanah dengan beton akan mencegah banjir.", answer: false, why: "Beton mengurangi infiltrasi sehingga lebih banyak air mengalir di permukaan." },
      { type: "cocok", q: "Jodohkan kegiatan dengan manfaatnya.", pairs: [["Reboisasi", "Akar membantu tanah menyerap air"], ["Pengerukan sungai", "Daya tampung air bertambah"], ["Memilah sampah", "Saluran tidak tersumbat"]], why: "Mitigasi dilakukan bersama dari hulu sampai hilir." },
      { type: "situasi", q: "Setelah banjir surut, air sumur terlihat keruh. Apa tindakan yang benar?", options: ["Langsung diminum", "Gunakan air bersih bantuan dan laporkan sumur untuk dibersihkan", "Untuk menyikat gigi saja"], answer: 1, why: "Air banjir membawa kuman. Sumur perlu dibersihkan dan air dipastikan aman sebelum dipakai." },
    ],
    reflection: "Satu aksi apa yang akan kamu lakukan di sekolah minggu ini untuk mencegah banjir?",
    reward: { xp: 260, coins: 90 },
  },
];
