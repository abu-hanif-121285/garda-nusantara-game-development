import type { Mission } from "../../types";

export const gunung: Mission[] = [
  {
    id: "gunung-1", region: "gunung", num: 7, name: "Gunung Terbangun",
    desc: "Amati tanda aktivitas gunung api.",
    briefing: "Pos pengamatan mencatat gempa-gempa kecil di bawah gunung. Kumpulkan data dan jelaskan status gunung api.",
    material: [
      { title: "Magma dan lava", text: "Magma adalah batuan cair panas di dalam bumi. Saat magma keluar ke permukaan, ia disebut lava." },
      { title: "Status gunung api", text: "PVMBG menetapkan 4 tingkat aktivitas: Normal (I), Waspada (II), Siaga (III), dan Awas (IV)." },
    ],
    goals: ["Mengamati 3 tanda", "Mengurutkan status gunung"],
    steps: [
      { t: "talk", text: "Lapor ke Komandan", npc: "komandan", lines: [
        { who: "komandan", text: "Gunung Merbuk mulai aktif. Kumpulkan data dari titik pengamatan." },
        { who: "saya", text: "Siap, Komandan!" },
      ] },
      { t: "observe", text: "Kumpulkan data di 3 titik pengamatan", points: [
        { pos: [0, -17], label: "Seismograf", fact: "Gempa vulkanik meningkat. Ini tanda magma sedang bergerak naik." },
        { pos: [-18, -18], label: "Sensor gas", fact: "Kadar gas belerang meningkat. Gas vulkanik berbahaya bila terhirup." },
        { pos: [18, -18], label: "Mata air", fact: "Suhu mata air naik. Perubahan suhu bisa menjadi tanda aktivitas vulkanik." },
      ] },
      { t: "sequence", text: "Pasang papan status di balai desa", pos: [-10, 10], title: "Urutkan Status dari Terendah", items: ["Normal", "Waspada", "Siaga", "Awas"], why: "Normal → Waspada → Siaga → Awas. Warga mengikuti rekomendasi jarak aman sesuai status." },
    ],
    quiz: [
      { type: "pg", q: "Magma yang keluar ke permukaan bumi disebut …", options: ["Lahar", "Lava", "Kawah", "Abu"], answer: 1, why: "Di dalam bumi disebut magma, di permukaan disebut lava." },
      { type: "urut", q: "Urutkan status dari paling rendah.", items: ["Normal", "Waspada", "Siaga", "Awas"], why: "Awas adalah tingkat tertinggi." },
      { type: "bs", q: "Gempa vulkanik dapat menjadi tanda magma bergerak.", answer: true, why: "Magma yang mendesak batuan menimbulkan getaran." },
      { type: "situasi", q: "Status gunung naik menjadi Siaga. Sikap yang benar?", options: ["Mendaki untuk melihat kawah", "Jauhi zona bahaya dan siapkan pengungsian", "Abaikan saja"], answer: 1, why: "Ikuti rekomendasi PVMBG dan pemerintah daerah." },
    ],
    reflection: "Mengapa kita harus mempercayai informasi resmi tentang gunung api?",
    reward: { xp: 220, coins: 75 },
  },
  {
    id: "gunung-2", region: "gunung", num: 8, name: "Evakuasi Desa",
    desc: "Bagikan masker dan pimpin warga mengungsi.",
    briefing: "Status naik menjadi Siaga dan abu mulai turun. Siapkan perlindungan pernapasan, lalu evakuasi desa.",
    material: [
      { title: "Abu vulkanik", text: "Abu vulkanik berupa serpihan batu dan kaca yang sangat halus. Ia mengganggu pernapasan, mata, merusak tanaman, dan membuat atap menjadi berat." },
      { title: "Perlengkapan", text: "Gunakan masker, kacamata pelindung, baju lengan panjang, dan tetap di dalam ruangan bila tidak perlu keluar." },
    ],
    goals: ["Mengambil perlengkapan", "Memilih jalur", "Mengevakuasi 3 warga"],
    steps: [
      { t: "collect", text: "Ambil perlengkapan pelindung abu", items: [
        { pos: [-7, 18], label: "Masker", fact: "Masker menyaring debu halus agar tidak masuk paru-paru." },
        { pos: [9, 18], label: "Kacamata pelindung", fact: "Abu yang tajam dapat menggores mata." },
        { pos: [4, 6], label: "Radio komunikasi", fact: "Radio menerima informasi saat jaringan telepon terganggu." },
      ] },
      { t: "choose", text: "Tentukan jalur evakuasi di persimpangan", pos: [0, 13], title: "Jalur Evakuasi Gunung", situation: "Lahar dan awan panas cenderung mengikuti lembah sungai. Jalur mana yang dipilih?", options: [
        { label: "Menyusuri lembah sungai", ok: false, why: "Lembah sungai adalah jalan lahar dan awan panas." },
        { label: "Jalur evakuasi resmi yang menjauhi gunung dan sungai", ok: true, why: "Tepat! Rambu jalur evakuasi dibuat menjauhi aliran bahaya." },
        { label: "Naik ke arah puncak agar bisa melihat", ok: false, why: "Semakin dekat puncak, semakin besar bahayanya." },
      ] },
      { t: "rescue", text: "Antar warga ke barak pengungsian", safe: [14, 23], safeName: "Barak Pengungsian", victims: [
        { pos: [-18, -4], name: "Bu Sari", kind: "ibu", say: "Masker sudah saya pakai. Ayo berangkat." },
        { pos: [8, -5], name: "Dimas", kind: "anakL", say: "Abunya membuat mataku perih, Kak." },
        { pos: [-24, 7], name: "Nenek Aminah", kind: "nenek", say: "Terima kasih sudah menjemput Nenek." },
      ] },
    ],
    quiz: [
      { type: "pg", q: "Alat untuk melindungi pernapasan dari abu vulkanik adalah …", options: ["Masker", "Sarung", "Payung"], answer: 0, why: "Masker menyaring partikel abu." },
      { type: "bs", q: "Lahar hujan dapat mengalir melalui sungai setelah letusan.", answer: true, why: "Hujan dapat membawa material vulkanik menuruni sungai, disebut lahar dingin atau lahar hujan." },
      { type: "cocok", q: "Jodohkan istilah.", pairs: [["Awan panas", "Campuran gas dan material sangat panas yang meluncur cepat"], ["Lahar", "Air bercampur material vulkanik"], ["Abu", "Serpihan halus yang terbawa angin"]], why: "Awan panas adalah ancaman paling berbahaya di dekat gunung." },
      { type: "situasi", q: "Atap rumah tertutup abu tebal setelah erupsi mereda. Apa tindakan aman?", options: ["Biarkan sampai musim hujan", "Orang dewasa membersihkannya dengan alat pelindung dan hati-hati", "Anak-anak bermain di atap"], answer: 1, why: "Abu yang berat, apalagi basah, dapat merobohkan atap." },
    ],
    reflection: "Apa yang akan kamu bawa bila harus mengungsi dalam 5 menit?",
    reward: { xp: 260, coins: 90 },
  },
  {
    id: "gunung-3", region: "gunung", num: 9, name: "Misi Penyelamatan",
    desc: "Pulihkan desa dan kenali manfaat gunung api.",
    briefing: "Erupsi mereda. Bantu membersihkan abu dan temukan bahwa gunung api juga membawa manfaat.",
    material: [
      { title: "Dampak letusan", text: "Dampak buruk: rumah rusak, tanaman mati, air tercemar. Dampak baik dalam jangka panjang: tanah menjadi subur, tersedia pasir dan batu, serta energi panas bumi." },
      { title: "Perubahan permukaan", text: "Letusan dapat membentuk kawah, kaldera, dan lapisan tanah baru." },
    ],
    goals: ["Membersihkan abu", "Mengelompokkan dampak"],
    steps: [
      { t: "talk", text: "Bicara dengan Kepala Desa", npc: "kades", lines: [
        { who: "kades", text: "Sumber air dan ladang tertutup abu. Bisakah kalian membantu?" },
        { who: "saya", text: "Tentu, Pak. Kami bersihkan bersama dengan masker terpasang." },
      ] },
      { t: "act", text: "Bersihkan abu di 4 tempat", kind: "bersih", targets: [
        { pos: [6, 4], label: "Sumber air", fact: "Sumber air harus ditutup saat hujan abu agar tidak tercemar." },
        { pos: [-8, -3], label: "Jalan desa", fact: "Sedikit dibasahi agar abu tidak beterbangan saat disapu." },
        { pos: [8, -5], label: "Kebun sayur", fact: "Setelah melapuk, abu vulkanik memperkaya mineral tanah." },
        { pos: [-18, -4], label: "Halaman rumah", fact: "Abu dikumpulkan dalam karung, jangan dibuang ke selokan." },
      ] },
      { t: "match", text: "Buat poster pengetahuan di sekolah", pos: [14, 13], title: "Dampak dan Manfaat", pairs: [["Panas bumi", "Sumber energi listrik"], ["Tanah vulkanik", "Menyuburkan pertanian"], ["Hujan abu", "Mengganggu pernapasan"], ["Pasir vulkanik", "Bahan bangunan"]], why: "Gunung api memiliki risiko sekaligus manfaat. Mitigasi membuat kita bisa hidup berdampingan dengan aman." },
    ],
    quiz: [
      { type: "pg", q: "Manfaat gunung api dalam jangka panjang adalah …", options: ["Tanah menjadi subur", "Udara selalu dingin", "Tidak ada bencana lain"], answer: 0, why: "Material vulkanik yang melapuk kaya mineral." },
      { type: "bs", q: "Energi panas bumi dapat dipakai untuk pembangkit listrik.", answer: true, why: "Indonesia memiliki banyak pembangkit listrik tenaga panas bumi." },
      { type: "situasi", q: "Saat menyapu abu, sebaiknya …", options: ["Disapu kering sekuat tenaga", "Dibasahi sedikit, memakai masker dan kacamata", "Ditiup dengan kipas"], answer: 1, why: "Membasahi sedikit mengurangi debu beterbangan." },
      { type: "urut", q: "Urutkan kejadian erupsi.", items: ["Magma mendesak naik", "Gempa vulkanik meningkat", "Terjadi letusan", "Tanah lama-lama menjadi subur"], why: "Aktivitas di dalam bumi mendahului letusan, kesuburan muncul jauh sesudahnya." },
    ],
    reflection: "Mengapa banyak orang tetap tinggal di dekat gunung api, dan apa yang harus mereka siapkan?",
    reward: { xp: 300, coins: 100 },
  },
];
