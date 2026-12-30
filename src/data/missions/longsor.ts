import type { Mission } from "../../types";

export const longsor: Mission[] = [
  {
    id: "longsor-1", region: "longsor", num: 10, name: "Tanah Bergerak",
    desc: "Kenali tanda-tanda lereng yang akan longsor.",
    briefing: "Hujan turun tiga hari. Warga melihat retakan di lereng. Periksa tandanya dari jarak aman.",
    material: [
      { title: "Tanah longsor", text: "Longsor adalah perpindahan tanah atau batuan menuruni lereng karena gravitasi. Air hujan membuat tanah makin berat dan ikatannya melemah." },
      { title: "Tanda bahaya", text: "Retakan di lereng, pohon atau tiang miring, air keruh tiba-tiba muncul dari tebing, dan kerikil berjatuhan." },
    ],
    goals: ["Mengamati 3 tanda", "Mengambil keputusan cepat"],
    steps: [
      { t: "talk", text: "Temui Kepala Desa", npc: "kades", lines: [
        { who: "kades", text: "Ada suara gemeretak dari lereng utara, Nak." },
        { who: "saya", text: "Saya periksa dari jarak aman, Pak." },
      ] },
      { t: "observe", text: "Periksa 3 tanda bahaya", points: [
        { pos: [-16, -18], label: "Retakan tanah", fact: "Retakan memudahkan air masuk dan melemahkan lereng." },
        { pos: [0, -17], label: "Pohon miring", fact: "Pohon dan tiang miring menunjukkan tanah sedang bergerak pelan." },
        { pos: [17, -17], label: "Rembesan keruh", fact: "Air keruh dari tebing menandakan tanah jenuh air." },
      ] },
      { t: "choose", text: "Laporkan keputusan di pos penyelamatan", pos: [12, 20], title: "Keputusan Darurat", situation: "Semua tanda muncul dan hujan makin deras. Apa saranmu?", options: [
        { label: "Warga di bawah lereng segera mengungsi ke arah samping yang aman", ok: true, why: "Tepat. Menjauh ke samping jalur longsoran lebih aman daripada lari searah turunnya tanah." },
        { label: "Menggali kaki lereng agar air keluar", ok: false, why: "Memotong kaki lereng membuatnya semakin tidak stabil." },
        { label: "Tidur dan memeriksa besok pagi", ok: false, why: "Longsor bisa terjadi kapan saja, termasuk malam hari." },
      ] },
    ],
    quiz: [
      { type: "pg", q: "Longsor lebih mudah terjadi pada …", options: ["Lereng curam yang gundul saat hujan lebat", "Tanah datar berumput", "Lantai rumah"], answer: 0, why: "Kemiringan, air hujan, dan hilangnya akar meningkatkan risiko." },
      { type: "bs", q: "Pohon yang tiba-tiba miring bisa menjadi tanda tanah bergerak.", answer: true, why: "Pergerakan lambat tanah membuat benda di atasnya miring." },
      { type: "cocok", q: "Jodohkan faktor dan pengaruhnya.", pairs: [["Hujan lebat", "Tanah menjadi berat dan jenuh"], ["Akar pohon", "Mengikat tanah"], ["Lereng curam", "Gaya gravitasi lebih mudah menarik tanah"]], why: "Kestabilan lereng dipengaruhi air, vegetasi, dan kemiringan." },
      { type: "situasi", q: "Kamu mendengar gemuruh dari bukit saat hujan. Apa yang dilakukan?", options: ["Mendekat untuk melihat", "Segera menjauh dan beri tahu orang dewasa", "Berteduh di kaki bukit"], answer: 1, why: "Gemuruh bisa berarti longsor sedang terjadi." },
    ],
    reflection: "Adakah lereng di sekitar tempat tinggalmu? Apa yang tumbuh di sana?",
    reward: { xp: 220, coins: 75 },
  },
  {
    id: "longsor-2", region: "longsor", num: 11, name: "Jalur Penyelamatan",
    desc: "Buka jalur aman dan evakuasi warga lereng.",
    briefing: "Sebagian jalan tertimbun. Bersihkan jalur yang sudah dinyatakan aman oleh petugas, lalu evakuasi warga.",
    material: [
      { title: "Erosi", text: "Erosi adalah terkikisnya tanah oleh air, angin, atau es. Erosi berlangsung sedikit demi sedikit, sedangkan longsor memindahkan banyak tanah sekaligus." },
      { title: "Keselamatan", text: "Setelah longsor, jangan mendekati area timbunan sebelum petugas menyatakan aman karena longsor susulan bisa terjadi." },
    ],
    goals: ["Membersihkan jalur", "Menyelamatkan 3 warga"],
    steps: [
      { t: "talk", text: "Temui Petugas Penyelamat", npc: "petugas", lines: [
        { who: "petugas", text: "Ahli geologi sudah memeriksa: jalan utama aman dibersihkan dari batu kecil." },
        { who: "saya", text: "Siap, saya kerjakan dengan sarung tangan dan helm." },
      ] },
      { t: "act", text: "Singkirkan 3 timbunan di jalan", kind: "bersih", targets: [
        { pos: [0, -8], label: "Timbunan 1", fact: "Longsor dapat memutus jalan sehingga bantuan terlambat." },
        { pos: [0, 2], label: "Timbunan 2", fact: "Selalu lihat ke arah lereng saat bekerja." },
        { pos: [-6, 14], label: "Timbunan 3", fact: "Alat berat dipakai untuk batu besar. Jangan diangkat sendiri." },
      ] },
      { t: "rescue", text: "Antar warga ke posko lewat jalur aman", safe: [14, 23], safeName: "Posko Aman", victims: [
        { pos: [-22, -4], name: "Pak Joko", kind: "bapak", say: "Jalan sudah terbuka? Alhamdulillah." },
        { pos: [8, -5], name: "Salwa", kind: "anakP", say: "Aku dengar batu jatuh tadi, Kak." },
        { pos: [22, -3], name: "Kakek Harun", kind: "kakek", say: "Kakek ikut pelan-pelan." },
      ] },
    ],
    quiz: [
      { type: "pg", q: "Terkikisnya tanah sedikit demi sedikit oleh air disebut …", options: ["Erosi", "Erupsi", "Evaporasi"], answer: 0, why: "Erupsi adalah letusan gunung, evaporasi adalah penguapan." },
      { type: "bs", q: "Setelah longsor, area timbunan langsung aman untuk dilewati.", answer: false, why: "Longsor susulan masih mungkin terjadi." },
      { type: "situasi", q: "Jalan tertutup longsor. Kamu harus …", options: ["Memanjat timbunan", "Berbalik, mencari tempat aman, dan melapor", "Berfoto di atas timbunan"], answer: 1, why: "Timbunan masih labil dan bisa bergerak." },
      { type: "urut", q: "Urutkan tindakan evakuasi.", items: ["Kenali tanda bahaya", "Beri peringatan", "Menjauh lewat jalur aman", "Lapor di posko"], why: "Melapor membantu petugas mengetahui siapa yang belum ditemukan." },
    ],
    reflection: "Mengapa melapor di posko penting setelah mengungsi?",
    reward: { xp: 260, coins: 90 },
  },
  {
    id: "longsor-3", region: "longsor", num: 12, name: "Pulihkan Lereng",
    desc: "Tanam vegetasi untuk menstabilkan lereng.",
    briefing: "Lereng gundul harus dipulihkan. Tanam pohon berakar kuat dan rumput penutup tanah.",
    material: [
      { title: "Vegetasi", text: "Akar pohon membantu mengikat tanah, sedangkan rumput seperti vetiver mengurangi erosi permukaan. Daun memperlambat jatuhnya air hujan." },
      { title: "Terasering", text: "Terasering adalah lahan bertingkat yang memperlambat aliran air sehingga tanah tidak mudah terkikis." },
    ],
    goals: ["Menanam 4 bibit", "Memilih pengelolaan lahan"],
    steps: [
      { t: "act", text: "Tanam 4 bibit di kaki lereng", kind: "tanam", targets: [
        { pos: [-18, -18], label: "Lubang tanam 1", fact: "Pilih tanaman yang sesuai dengan kondisi setempat." },
        { pos: [-8, -18], label: "Lubang tanam 2", fact: "Vetiver berakar rapat dan dalam." },
        { pos: [8, -18], label: "Lubang tanam 3", fact: "Bibit perlu dirawat agar tumbuh besar." },
        { pos: [18, -18], label: "Lubang tanam 4", fact: "Butuh bertahun-tahun agar akar kuat. Karena itu jagalah hutan yang sudah ada." },
      ] },
      { t: "choose", text: "Beri saran pertanian di balai desa", pos: [-10, 10], title: "Kelola Lereng", situation: "Petani ingin berkebun di lahan miring. Saran terbaik?", options: [
        { label: "Menebang semua pohon agar luas", ok: false, why: "Tanah kehilangan pengikat dan mudah longsor." },
        { label: "Terasering, saluran air yang baik, dan tetap menanam pohon", ok: true, why: "Aliran air melambat dan akar menjaga tanah." },
        { label: "Membuat kolam besar di puncak lereng", ok: false, why: "Air kolam dapat meresap dan menambah beban lereng." },
      ] },
      { t: "sequence", text: "Jelaskan proses terjadinya longsor di sekolah", pos: [14, 13], title: "Urutkan Proses Longsor", items: ["Pohon di lereng ditebang", "Hujan lebat turun lama", "Tanah jenuh air dan menjadi berat", "Tanah meluncur menuruni lereng"], why: "Memahami prosesnya membantu kita memutus salah satu penyebabnya." },
    ],
    quiz: [
      { type: "pg", q: "Lahan bertingkat untuk mengurangi erosi disebut …", options: ["Terasering", "Reklamasi", "Irigasi"], answer: 0, why: "Terasering memperpendek dan melandaikan lereng." },
      { type: "bs", q: "Akar tanaman membantu menjaga kestabilan tanah.", answer: true, why: "Akar mengikat butiran tanah." },
      { type: "cocok", q: "Jodohkan upaya dan manfaat.", pairs: [["Reboisasi", "Memulihkan tutupan hutan"], ["Saluran drainase", "Mengalirkan kelebihan air"], ["Terasering", "Memperlambat aliran air"]], why: "Gabungan beberapa upaya lebih efektif." },
      { type: "situasi", q: "Bibit yang baru ditanam tampak layu. Apa sikapmu?", options: ["Biarkan saja", "Rawat, siram, dan ganti bila mati", "Cabut semuanya"], answer: 1, why: "Pemulihan alam perlu perawatan berkelanjutan." },
    ],
    reflection: "Bagaimana satu pohon bisa memberi manfaat bagi banyak makhluk hidup?",
    reward: { xp: 300, coins: 100 },
  },
];
