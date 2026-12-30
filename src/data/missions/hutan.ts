import type { Mission } from "../../types";

export const hutan: Mission[] = [
  {
    id: "hutan-1", region: "hutan", num: 16, name: "Asap di Hutan",
    desc: "Selidiki asal asap dan lindungi pernapasan.",
    briefing: "Menara pantau melihat asap. Selidiki dari jarak aman dan kenali penyebab kebakaran hutan.",
    material: [
      { title: "Segitiga api", text: "Api muncul bila ada tiga unsur: bahan bakar, panas, dan oksigen. Menghilangkan salah satunya akan memadamkan api." },
      { title: "Penyebab kebakaran", text: "Di Indonesia, banyak kebakaran hutan dipicu kegiatan manusia seperti membuka lahan dengan membakar atau membuang puntung rokok. Musim kemarau membuat api cepat menyebar." },
    ],
    goals: ["Ambil masker", "Amati 3 bukti", "Lengkapi segitiga api"],
    steps: [
      { t: "collect", text: "Ambil perlengkapan sebelum masuk area asap", items: [
        { pos: [-7, 18], label: "Masker N95", fact: "Masker N95 menyaring partikel halus asap." },
        { pos: [9, 18], label: "Peta hutan", fact: "Peta membantu menentukan jalur keluar." },
      ] },
      { t: "observe", text: "Cari 3 bukti di tepi hutan", points: [
        { pos: [-18, -4], label: "Daun kering", fact: "Tumpukan daun kering adalah bahan bakar yang mudah terbakar." },
        { pos: [8, -5], label: "Puntung rokok", fact: "Api kecil dari puntung rokok dapat menjadi kebakaran besar." },
        { pos: [-8, -3], label: "Tanah gambut", fact: "Api di lahan gambut dapat menjalar di bawah permukaan dan sulit dipadamkan." },
      ] },
      { t: "match", text: "Susun poster segitiga api di pos pemantauan", pos: [12, 20], title: "Segitiga Api", pairs: [["Bahan bakar", "Daun dan ranting kering"], ["Panas", "Puntung rokok atau pembakaran"], ["Oksigen", "Udara yang ditiup angin"]], why: "Sekat bakar menghilangkan bahan bakar, air menurunkan panas, menimbun tanah menghalangi oksigen." },
    ],
    quiz: [
      { type: "pg", q: "Tiga unsur segitiga api adalah …", options: ["Bahan bakar, panas, oksigen", "Air, tanah, batu", "Asap, abu, angin"], answer: 0, why: "Ketiganya harus ada agar api menyala." },
      { type: "bs", q: "Membuka lahan dengan cara membakar berisiko menimbulkan kebakaran hutan.", answer: true, why: "Api mudah meluas, terutama saat kemarau." },
      { type: "situasi", q: "Kamu melihat api di semak. Tindakan anak yang tepat?", options: ["Memadamkan sendiri", "Menjauh dan segera lapor orang dewasa/petugas", "Menambah ranting"], answer: 1, why: "Anak-anak tidak boleh memadamkan kebakaran. Keselamatan diri utama." },
      { type: "cocok", q: "Jodohkan cara memutus segitiga api.", pairs: [["Menyiram air", "Mengurangi panas"], ["Membuat sekat bakar", "Menghilangkan bahan bakar"], ["Menimbun tanah", "Menghalangi oksigen"]], why: "Petugas memakai cara berbeda sesuai kondisi." },
    ],
    reflection: "Apa yang bisa kamu lakukan agar tidak ada api dibiarkan menyala sembarangan?",
    reward: { xp: 230, coins: 80 },
  },
  {
    id: "hutan-2", region: "hutan", num: 17, name: "Selamatkan Ekosistem",
    desc: "Bantu petugas memadamkan bara kecil dan antar warga.",
    briefing: "Bersama petugas Manggala Agni, tangani titik bara kecil yang sudah diamankan dan evakuasi warga tepi hutan. (Di dunia nyata, anak-anak tidak boleh memadamkan kebakaran.)",
    material: [
      { title: "Ekosistem", text: "Ekosistem adalah hubungan timbal balik makhluk hidup dengan lingkungannya. Di hutan ada produsen (tumbuhan), konsumen (hewan), dan pengurai (jamur, bakteri)." },
      { title: "Dampak kebakaran", text: "Hewan kehilangan tempat tinggal dan makanan, rantai makanan terganggu, tanah rusak, dan asap menyebabkan infeksi saluran pernapasan (ISPA)." },
    ],
    goals: ["Padamkan 4 bara", "Evakuasi 3 warga"],
    steps: [
      { t: "talk", text: "Temui Petugas di posko", npc: "petugas", lines: [
        { who: "petugas", text: "Api besar ditangani tim dewasa. Kamu bantu aku di titik bara kecil, tetap di belakangku." },
        { who: "saya", text: "Siap! Masker sudah terpasang." },
      ] },
      { t: "act", text: "Padamkan 4 titik bara kecil", kind: "padam", targets: [
        { pos: [-16, -17], label: "Bara 1", fact: "Semprot di pangkal api, bukan di ujung nyala." },
        { pos: [0, -17], label: "Bara 2", fact: "Kebakaran membuat hewan seperti orangutan kehilangan rumah." },
        { pos: [17, -17], label: "Bara 3", fact: "Asap kebakaran dapat terbawa angin hingga sangat jauh." },
        { pos: [-24, 7], label: "Bara 4", fact: "Pastikan bara benar-benar dingin agar tidak menyala lagi." },
      ] },
      { t: "rescue", text: "Antar warga ke tempat udara lebih bersih", safe: [14, 23], safeName: "Rumah Oksigen", victims: [
        { pos: [-22, -4], name: "Pak Andi", kind: "bapak", say: "Napas saya sesak karena asap." },
        { pos: [8, -5], name: "Zahra", kind: "anakP", say: "Mataku perih, Kak." },
        { pos: [22, -3], name: "Nenek Lina", kind: "nenek", say: "Terima kasih, Nak." },
      ] },
    ],
    quiz: [
      { type: "pg", q: "Tumbuhan dalam ekosistem berperan sebagai …", options: ["Produsen", "Pengurai", "Konsumen puncak"], answer: 0, why: "Tumbuhan membuat makanannya sendiri melalui fotosintesis." },
      { type: "bs", q: "Asap kebakaran hutan dapat mengganggu pernapasan.", answer: true, why: "Asap mengandung partikel halus dan gas berbahaya." },
      { type: "urut", q: "Urutkan rantai makanan.", items: ["Daun", "Ulat", "Burung kecil", "Elang"], why: "Energi berpindah dari produsen ke konsumen." },
      { type: "situasi", q: "Kabut asap tebal menyelimuti kota. Sebaiknya …", options: ["Berolahraga di luar", "Kurangi kegiatan luar dan pakai masker", "Membakar sampah"], answer: 1, why: "Mengurangi paparan asap melindungi paru-paru." },
    ],
    reflection: "Jika pohon hutan hilang, apa yang terjadi pada hewan dan manusia?",
    reward: { xp: 280, coins: 95 },
  },
  {
    id: "hutan-3", region: "hutan", num: 18, name: "Pemulihan Alam",
    desc: "Tanam kembali pohon dan buat rencana pelestarian.",
    briefing: "Api sudah padam. Saatnya memulihkan hutan dan mengajak warga menjaganya.",
    material: [
      { title: "Pencemaran udara", text: "Udara tercemar bila mengandung zat berbahaya seperti asap dan debu dalam jumlah berlebih. Kualitas udara diukur dengan ISPU." },
      { title: "Pelestarian", text: "Reboisasi, patroli hutan, membuka lahan tanpa bakar, dan menjaga satwa membantu memulihkan ekosistem." },
    ],
    goals: ["Tanam 5 pohon", "Pilih program pelestarian"],
    steps: [
      { t: "act", text: "Tanam 5 bibit pohon", kind: "tanam", targets: [
        { pos: [-18, -18], label: "Bibit meranti", fact: "Meranti adalah pohon asli hutan tropis." },
        { pos: [-8, -18], label: "Bibit ulin", fact: "Ulin dikenal sebagai kayu besi dan tumbuh sangat lambat." },
        { pos: [8, -18], label: "Bibit jelutung", fact: "Jelutung dapat tumbuh di lahan gambut." },
        { pos: [18, -18], label: "Bibit buah", fact: "Pohon buah menyediakan makanan bagi satwa." },
        { pos: [-6, 4], label: "Bibit peneduh", fact: "Pohon menyerap karbon dioksida dan melepaskan oksigen." },
      ] },
      { t: "choose", text: "Sampaikan program di balai desa", pos: [-10, 10], title: "Rencana Hutan Lestari", situation: "Program mana yang paling baik untuk mencegah kebakaran lagi?", options: [
        { label: "Membuka lahan tanpa bakar, patroli, dan edukasi warga", ok: true, why: "Tepat! Pencegahan jauh lebih baik daripada pemadaman." },
        { label: "Membakar sisa ranting setiap kemarau", ok: false, why: "Justru berisiko besar memicu kebakaran." },
        { label: "Mengeringkan seluruh lahan gambut", ok: false, why: "Gambut kering sangat mudah terbakar. Gambut harus dijaga tetap basah." },
      ] },
    ],
    quiz: [
      { type: "pg", q: "Penanaman kembali hutan disebut …", options: ["Reboisasi", "Urbanisasi", "Abrasi"], answer: 0, why: "Reboisasi memulihkan tutupan hutan." },
      { type: "bs", q: "Lahan gambut sebaiknya dijaga tetap basah agar tidak mudah terbakar.", answer: true, why: "Pembasahan gambut adalah cara penting mencegah kebakaran." },
      { type: "cocok", q: "Jodohkan.", pairs: [["Fotosintesis", "Tumbuhan menghasilkan oksigen"], ["Habitat", "Tempat hidup makhluk"], ["Polusi", "Pencemaran lingkungan"]], why: "Istilah ini penting untuk memahami ekosistem." },
      { type: "situasi", q: "Tetanggamu ingin membakar sampah daun. Kamu menyarankan …", options: ["Silakan saja", "Dijadikan kompos", "Dibakar malam hari"], answer: 1, why: "Kompos mengurangi asap dan menyuburkan tanah." },
    ],
    reflection: "Tulis dalam hati: satu janjimu untuk menjaga alam Indonesia.",
    reward: { xp: 340, coins: 120 },
  },
];
