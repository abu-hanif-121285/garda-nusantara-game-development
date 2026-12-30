import type { Mission } from "../../types";

export const tsunami: Mission[] = [
  {
    id: "tsunami-1", region: "tsunami", num: 13, name: "Gempa Pesisir",
    desc: "Pahami hubungan gempa bawah laut dan tsunami.",
    briefing: "Kampung nelayan akan berlatih siaga. Jelajahi pesisir dan periksa fasilitas peringatan.",
    material: [
      { title: "Wilayah pesisir", text: "Pesisir adalah daerah pertemuan darat dan laut. Banyak warga bekerja sebagai nelayan. Hutan mangrove melindungi pantai dari abrasi dan meredam gelombang." },
      { title: "Gempa bawah laut", text: "Gempa besar dan dangkal di dasar laut yang menggeser dasar laut naik atau turun dapat mendorong air dan membentuk tsunami. Tidak semua gempa memicu tsunami." },
    ],
    goals: ["Periksa 3 fasilitas", "Susun proses terjadinya tsunami"],
    steps: [
      { t: "talk", text: "Temui Kepala Kampung", npc: "kades", lines: [
        { who: "kades", text: "Kami ingin kampung nelayan ini siap bila ada gempa besar." },
        { who: "saya", text: "Bagus, Pak. Saya periksa menara peringatan dan jalur evakuasi." },
      ] },
      { t: "observe", text: "Periksa 3 fasilitas pesisir", points: [
        { pos: [-20, -16], label: "Menara sirene", fact: "Sirene memberi peringatan kepada warga. Alat harus diuji berkala." },
        { pos: [0, -18], label: "Hutan mangrove", fact: "Akar mangrove menahan abrasi dan membantu meredam gelombang." },
        { pos: [20, 14], label: "Rambu evakuasi", fact: "Rambu hijau-putih menunjukkan arah ke tempat tinggi." },
      ] },
      { t: "sequence", text: "Jelaskan proses tsunami di pos siaga", pos: [12, 20], title: "Proses Terjadinya Tsunami", items: ["Lempeng di dasar laut bergeser", "Dasar laut naik atau turun", "Air laut terdorong membentuk gelombang", "Gelombang membesar saat mencapai perairan dangkal"], why: "Di laut dalam gelombang tsunami rendah tetapi sangat cepat. Di dekat pantai ia melambat dan meninggi." },
    ],
    quiz: [
      { type: "pg", q: "Tsunami paling sering dipicu oleh …", options: ["Gempa bawah laut", "Angin sepoi", "Hujan gerimis"], answer: 0, why: "Pergeseran dasar laut mendorong kolom air. Longsor bawah laut dan erupsi gunung api juga bisa memicunya." },
      { type: "bs", q: "Semua gempa pasti menimbulkan tsunami.", answer: false, why: "Hanya gempa tertentu, misalnya besar, dangkal, di laut, dan menggeser dasar laut secara vertikal." },
      { type: "cocok", q: "Jodohkan.", pairs: [["Mangrove", "Meredam gelombang dan abrasi"], ["Sirene", "Peringatan suara"], ["Rambu evakuasi", "Penunjuk arah aman"]], why: "Perlindungan alami dan teknologi saling melengkapi." },
      { type: "urut", q: "Urutkan proses tsunami.", items: ["Gempa di dasar laut", "Air terdorong", "Gelombang merambat", "Gelombang meninggi di pantai"], why: "Waktu perambatan adalah kesempatan untuk evakuasi." },
    ],
    reflection: "Mengapa mangrove perlu kita jaga?",
    reward: { xp: 220, coins: 75 },
  },
  {
    id: "tsunami-2", region: "tsunami", num: 14, name: "Peringatan Tsunami",
    desc: "Sebarkan peringatan dini kepada warga.",
    briefing: "Gempa kuat terasa lama di pantai dan air laut surut tidak wajar. Bertindak cepat!",
    material: [
      { title: "Peringatan alami", text: "Jika gempa di pantai terasa kuat atau lama (sekitar 20 detik atau lebih) hingga sulit berdiri, segera menuju tempat tinggi tanpa menunggu sirene. Air laut surut tiba-tiba juga tanda bahaya." },
      { title: "Peringatan dini", text: "BMKG mengelola sistem peringatan dini tsunami (InaTEWS) yang mengirim informasi melalui sirene, radio, televisi, dan pesan." },
    ],
    goals: ["Berlari ke tempat tinggi", "Sebarkan peringatan", "Pilih tindakan benar"],
    steps: [
      { t: "drill", text: "Gempa kuat! Lari ke bukit evakuasi", pos: [28, 27], label: "Bukit Evakuasi", seconds: 24, why: "Gunakan prinsip 20-20-20 sebagai pengingat: gempa 20 detik, segera evakuasi dalam 20 menit, ke tempat setinggi minimal 20 meter." },
      { t: "act", text: "Nyalakan 3 pengeras peringatan", kind: "pasang", targets: [
        { pos: [-18, -4], label: "Pengeras kampung barat", fact: "Pesan peringatan harus singkat dan jelas." },
        { pos: [8, -5], label: "Pengeras pasar ikan", fact: "Ajak nelayan meninggalkan perahu dan menuju tempat tinggi." },
        { pos: [-24, 7], label: "Pengeras masjid", fact: "Pengeras suara masjid sering membantu menyebarkan informasi darurat." },
      ] },
      { t: "choose", text: "Jawab pertanyaan warga di persimpangan", pos: [0, 13], title: "Air Laut Surut!", situation: "Banyak ikan terlihat di dasar pantai yang kering. Beberapa warga ingin memungutnya.", options: [
        { label: "Cepat pungut lalu pulang", ok: false, why: "Gelombang bisa datang dalam hitungan menit." },
        { label: "Larang, dan ajak semua segera ke tempat tinggi", ok: true, why: "Tepat! Surut mendadak adalah peringatan alami tsunami." },
        { label: "Menunggu di dermaga untuk memastikan", ok: false, why: "Saat gelombang terlihat, sering kali sudah terlambat." },
      ] },
    ],
    quiz: [
      { type: "pg", q: "Lembaga yang menyampaikan peringatan dini tsunami di Indonesia adalah …", options: ["BMKG", "Perpustakaan", "Kantor pos"], answer: 0, why: "BMKG memantau gempa dan mengeluarkan peringatan tsunami." },
      { type: "bs", q: "Air laut yang tiba-tiba surut bisa menjadi tanda tsunami.", answer: true, why: "Ini terjadi ketika lembah gelombang tiba lebih dulu." },
      { type: "situasi", q: "Kamu di pantai, terjadi gempa kuat dan lama, sirene belum berbunyi. Apa tindakanmu?", options: ["Menunggu sirene", "Segera ke tempat tinggi", "Berenang"], answer: 1, why: "Gempa itu sendiri adalah peringatan. Jangan menunggu." },
      { type: "urut", q: "Urutkan respons yang tepat.", items: ["Lindungi diri saat gempa", "Menuju tempat tinggi", "Pantau informasi resmi", "Kembali setelah dinyatakan aman"], why: "Tsunami dapat datang berkali-kali sehingga jangan cepat kembali." },
    ],
    reflection: "Tahukah kamu di mana tempat tinggi terdekat dari rumah atau sekolahmu?",
    reward: { xp: 260, coins: 90 },
  },
  {
    id: "tsunami-3", region: "tsunami", num: 15, name: "Evakuasi Massal",
    desc: "Bawa warga ke bukit evakuasi.",
    briefing: "Sirene berbunyi. Pastikan warga yang membutuhkan bantuan sampai di bukit evakuasi.",
    material: [
      { title: "Mitigasi tsunami", text: "Kenali peta rawan, pasang rambu dan jalur evakuasi, tanam mangrove, bangun tempat evakuasi, dan rutin berlatih." },
      { title: "Setelah gelombang", text: "Gelombang tsunami dapat datang beberapa kali dan gelombang pertama belum tentu yang terbesar." },
    ],
    goals: ["Mengevakuasi 4 warga", "Menjawab keputusan akhir"],
    steps: [
      { t: "rescue", text: "Antar warga ke bukit evakuasi", safe: [28, 27], safeName: "Bukit Evakuasi", victims: [
        { pos: [-18, -16], name: "Kakek Salim", kind: "kakek", say: "Perahu tidak penting, nyawa lebih penting." },
        { pos: [-8, -3], name: "Bu Dewi", kind: "ibu", say: "Anak-anak sudah duluan. Bantu saya, ya." },
        { pos: [18, -17], name: "Bayu", kind: "anakL", say: "Aku ikut, Kak!" },
        { pos: [6, 4], name: "Hana", kind: "anakP", say: "Aku ingat rambunya, ayo ke bukit!" },
      ] },
      { t: "choose", text: "Tenangkan warga di bukit evakuasi", pos: [28, 23], title: "Kapan Kembali?", situation: "Gelombang pertama sudah lewat dan beberapa warga ingin turun.", options: [
        { label: "Boleh, gelombang hanya sekali", ok: false, why: "Tsunami bisa datang berkali-kali selama beberapa jam." },
        { label: "Tunggu sampai ada pernyataan aman resmi", ok: true, why: "Benar. BMKG dan petugas akan mengumumkan berakhirnya peringatan." },
        { label: "Turun satu per satu untuk melihat", ok: false, why: "Tetap berisiko terseret gelombang susulan." },
      ] },
    ],
    quiz: [
      { type: "pg", q: "Salah satu upaya mitigasi tsunami adalah …", options: ["Menebang mangrove", "Membuat jalur evakuasi", "Membangun rumah di bibir pantai"], answer: 1, why: "Jalur evakuasi mempercepat warga mencapai tempat aman." },
      { type: "bs", q: "Gelombang tsunami pertama selalu yang paling besar.", answer: false, why: "Gelombang berikutnya bisa lebih besar." },
      { type: "cocok", q: "Jodohkan waktu dan tindakan.", pairs: [["Sebelum bencana", "Berlatih evakuasi"], ["Saat bencana", "Menuju tempat tinggi"], ["Setelah bencana", "Menunggu pernyataan aman"]], why: "Mitigasi dan kesiapsiagaan dilakukan sebelum, saat, dan sesudah bencana." },
      { type: "situasi", q: "Saat evakuasi, temanmu ingin kembali mengambil ponsel. Kamu …", options: ["Menemaninya kembali", "Mengajaknya terus ke tempat aman", "Menunggu di pantai"], answer: 1, why: "Barang dapat diganti, nyawa tidak." },
    ],
    reflection: "Apa rencana keluargamu bila terpisah saat terjadi bencana?",
    reward: { xp: 320, coins: 110 },
  },
];
