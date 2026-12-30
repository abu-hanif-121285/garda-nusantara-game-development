import type { Mission } from "../../types";
import { banjir } from "./banjir";
import { gempa } from "./gempa";
import { gunung } from "./gunung";
import { longsor } from "./longsor";
import { tsunami } from "./tsunami";
import { hutan } from "./hutan";

export const finalMission: Mission = {
  id: "final", region: "final", num: 19, name: "Operasi Nusantara Bersatu",
  desc: "Latihan terpadu dan evaluasi akhir enam wilayah.",
  briefing: "Kadet, inilah latihan terpadu GARDA NUSANTARA. Baca peta, kenali bahaya, tentukan prioritas, pilih jalur, dan buktikan kemampuanmu!",
  material: [
    { title: "Siklus manajemen bencana", text: "Mitigasi → Kesiapsiagaan → Tanggap darurat → Pemulihan. Keempatnya saling berkaitan." },
    { title: "Prinsip penyelamat", text: "Aman diri, aman lingkungan, baru menolong. Selalu koordinasi dengan petugas resmi." },
  ],
  goals: ["Membaca peta", "Mengenali bahaya", "Menentukan prioritas dan jalur", "Evakuasi", "Evaluasi akhir"],
  steps: [
    { t: "talk", text: "Terima instruksi Komandan", npc: "komandan", lines: [
      { who: "komandan", text: "Ini puncak latihanmu. Semua ilmu dari enam wilayah akan diuji." },
      { who: "saya", text: "Siap melaksanakan, Komandan!" },
    ] },
    { t: "match", text: "Baca peta di pos penyelamatan", pos: [12, 20], title: "Membaca Peta: Simbol dan Arti", pairs: [["▲ merah", "Gunung api"], ["≈ biru", "Sungai rawan meluap"], ["Orang berlari hijau", "Jalur evakuasi"], ["Palang merah", "Pos kesehatan"]], why: "Peta rawan bencana membantu menentukan tempat aman dan berbahaya." },
    { t: "observe", text: "Kenali 4 bahaya di kota simulasi", points: [
      { pos: [-18, -4], label: "Lereng retak", fact: "Ancaman longsor: menjauh ke samping dan lapor petugas." },
      { pos: [8, -5], label: "Kabel listrik putus", fact: "Jangan disentuh. Jauhi genangan di dekatnya." },
      { pos: [22, -3], label: "Titik asap", fact: "Ancaman kebakaran: pakai masker, menjauh, laporkan." },
      { pos: [-3, -17], label: "Air sungai naik", fact: "Ancaman banjir: bunyikan peringatan dan evakuasi ke tempat tinggi." },
    ] },
    { t: "sequence", text: "Tentukan prioritas di balai desa", pos: [-10, 10], title: "Urutan Prioritas Operasi", items: ["Pastikan keselamatan diri dan tim", "Selamatkan nyawa yang paling terancam", "Penuhi kebutuhan dasar pengungsi", "Pulihkan lingkungan dan fasilitas"], why: "Nyawa didahulukan, pemulihan dilakukan setelah keadaan darurat terkendali." },
    { t: "choose", text: "Pilih jalur evakuasi di persimpangan", pos: [0, 13], title: "Jalur Terbaik", situation: "Terjadi gempa kuat dan peringatan tsunami. Jalur mana?", options: [
      { label: "Jalan pantai menuju pelabuhan", ok: false, why: "Mendekati laut saat ancaman tsunami sangat berbahaya." },
      { label: "Jalur bertanda menuju bukit, jauh dari pantai dan lereng retak", ok: true, why: "Tepat: tinggi, jauh dari pantai, dan menghindari ancaman longsor." },
      { label: "Masuk ruang bawah tanah", ok: false, why: "Ruang bawah tanah akan terendam." },
    ] },
    { t: "rescue", text: "Evakuasi warga ke bukit aman", safe: [28, 27], safeName: "Bukit Aman", victims: [
      { pos: [-22, -4], name: "Nenek Sri", kind: "nenek", say: "Tunjukkan jalannya, Nak." },
      { pos: [6, 4], name: "Fatimah", kind: "anakP", say: "Aku sudah pegang tas siaga!" },
      { pos: [-16, -17], name: "Pak Hasan", kind: "bapak", say: "Saya bantu jaga barisan." },
    ] },
    { t: "act", text: "Pulihkan lingkungan: tanam 3 pohon", kind: "tanam", targets: [
      { pos: [-6, 4], label: "Pohon persatuan 1", fact: "Pemulihan adalah bagian dari siklus bencana." },
      { pos: [-8, -3], label: "Pohon persatuan 2", fact: "Gotong royong mempercepat pemulihan." },
      { pos: [5, 14], label: "Pohon persatuan 3", fact: "Alam yang terjaga mengurangi risiko bencana." },
    ] },
  ],
  quiz: [
    { type: "pg", q: "Air menjadi awan melalui proses …", options: ["Kondensasi", "Infiltrasi", "Abrasi"], answer: 0, why: "Uap air mengembun menjadi titik-titik air." },
    { type: "pg", q: "Sumber gempa di dalam bumi disebut …", options: ["Episentrum", "Hiposentrum", "Kawah"], answer: 1, why: "Episentrum berada di permukaan, tepat di atas hiposentrum." },
    { type: "bs", q: "Lava adalah magma yang sudah keluar ke permukaan bumi.", answer: true, why: "Perbedaannya terletak pada tempatnya." },
    { type: "situasi", q: "Lereng retak dan hujan lebat. Kamu …", options: ["Berteduh di bawah lereng", "Menjauh dan melapor", "Menggali retakan"], answer: 1, why: "Itu tanda bahaya longsor." },
    { type: "bs", q: "Setelah gempa kuat di pantai, kita menunggu gelombang terlihat baru mengungsi.", answer: false, why: "Segera ke tempat tinggi tanpa menunggu." },
    { type: "cocok", q: "Jodohkan bencana dengan mitigasinya.", pairs: [["Banjir", "Lubang biopori"], ["Longsor", "Terasering dan vegetasi"], ["Tsunami", "Jalur ke tempat tinggi"], ["Kebakaran hutan", "Buka lahan tanpa bakar"]], why: "Setiap bencana punya cara pengurangan risiko." },
    { type: "urut", q: "Urutkan siklus penanggulangan bencana.", items: ["Mitigasi", "Kesiapsiagaan", "Tanggap darurat", "Pemulihan"], why: "Siklus ini terus berulang dan saling menguatkan." },
    { type: "situasi", q: "Prinsip pertama seorang penolong adalah …", options: ["Menjadi terkenal", "Memastikan diri aman", "Berlari secepatnya ke pusat bahaya"], answer: 1, why: "Penolong yang celaka tidak dapat menolong orang lain." },
  ],
  reflection: "Kamu telah menjelajahi enam wilayah. Ilmu apa yang akan kamu bagikan kepada keluargamu?",
  reward: { xp: 600, coins: 300 },
};

export const MISSIONS: Mission[] = [...banjir, ...gempa, ...gunung, ...longsor, ...tsunami, ...hutan, finalMission];
export const getMission = (id: string) => MISSIONS.find((m) => m.id === id);
