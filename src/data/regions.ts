import type { RegionId } from "../types";
import banjir from "../assets/r-banjir.jpg";
import gempa from "../assets/r-gempa.jpg";
import gunung from "../assets/r-gunung.jpg";
import longsor from "../assets/r-longsor.jpg";
import tsunami from "../assets/r-tsunami.jpg";
import hutan from "../assets/r-hutan.jpg";
import keyart from "../assets/keyart.jpg";

export interface Region {
  id: RegionId;
  name: string;
  short: string;
  image: string;
  badge: string;
  icon: string;
  topics: string[];
  intro: string;
  sky: string;
  fog: [number, number];
  ground: string;
  sun: number;
  weather: "hujan" | "cerah" | "abu" | "asap" | "debu";
  sounds: ("hujan" | "petir" | "air" | "angin" | "alam")[];
}

export const REGIONS: Region[] = [
  { id: "banjir", name: "Kota Banjir", short: "Kota Banjir", image: banjir, badge: "Pahlawan Banjir", icon: "🌊",
    topics: ["Siklus air", "Curah hujan", "Penyebab banjir", "Aliran air", "Dampak lingkungan", "Mitigasi banjir"],
    intro: "Hujan deras mengguyur desa di tepi sungai. Bantu warga dan pelajari bagaimana air bergerak di bumi.",
    sky: "#8ea9c4", fog: [35, 95], ground: "#5d8a4a", sun: 1.3, weather: "hujan", sounds: ["hujan", "petir", "air"] },
  { id: "gempa", name: "Kota Gempa", short: "Kota Gempa", image: gempa, badge: "Ahli Mitigasi Gempa", icon: "🏚️",
    topics: ["Gempa bumi", "Perubahan permukaan bumi", "Mitigasi gempa", "Perlindungan diri", "Evakuasi"],
    intro: "Bumi bergetar! Lindungi diri, bantu warga, dan pahami mengapa gempa terjadi.",
    sky: "#cdbfa8", fog: [35, 100], ground: "#8c8a72", sun: 1.8, weather: "debu", sounds: ["angin"] },
  { id: "gunung", name: "Gunung Berapi", short: "Gunung Berapi", image: gunung, badge: "Penjaga Gunung", icon: "🌋",
    topics: ["Aktivitas vulkanik", "Magma dan lava", "Abu vulkanik", "Dampak letusan", "Mitigasi"],
    intro: "Gunung api menunjukkan tanda-tanda aktif. Bantu desa pegunungan bersiap dan mengungsi.",
    sky: "#9d8b88", fog: [35, 175], ground: "#63704a", sun: 1.3, weather: "abu", sounds: ["angin", "petir"] },
  { id: "longsor", name: "Pegunungan Longsor", short: "Longsor", image: longsor, badge: "Penjaga Lereng", icon: "⛰️",
    topics: ["Tanah longsor", "Erosi", "Curah hujan", "Vegetasi", "Kestabilan tanah"],
    intro: "Lereng mulai retak setelah hujan berhari-hari. Selamatkan warga dan pulihkan lereng.",
    sky: "#9fb4bd", fog: [30, 95], ground: "#527d42", sun: 1.3, weather: "hujan", sounds: ["hujan", "angin", "alam"] },
  { id: "tsunami", name: "Pesisir Tsunami", short: "Tsunami", image: tsunami, badge: "Penyelamat Pesisir", icon: "🏖️",
    topics: ["Wilayah pesisir", "Gempa bawah laut", "Tsunami", "Peringatan dini", "Mitigasi tsunami"],
    intro: "Di pesisir yang indah, warga harus siap menghadapi ancaman tsunami.",
    sky: "#8fd0ee", fog: [50, 140], ground: "#d8c27f", sun: 2.1, weather: "cerah", sounds: ["air", "angin"] },
  { id: "hutan", name: "Hutan Kebakaran", short: "Hutan Kebakaran", image: hutan, badge: "Sahabat Lingkungan", icon: "🔥",
    topics: ["Ekosistem", "Kebakaran hutan", "Pencemaran udara", "Dampak pada makhluk hidup", "Pelestarian"],
    intro: "Asap terlihat dari hutan tropis. Lindungi ekosistem dan pulihkan alam.",
    sky: "#c99a75", fog: [22, 80], ground: "#4f7a38", sun: 1.5, weather: "asap", sounds: ["angin", "alam"] },
];

export const FINAL_REGION: Region = {
  id: "final", name: "Operasi Nusantara Bersatu", short: "Operasi Nusantara", image: keyart, badge: "Pahlawan Nusantara", icon: "🇮🇩",
  topics: ["Latihan terpadu enam wilayah"], intro: "Skenario latihan terpadu yang menggabungkan semua ilmu penyelamatanmu.",
  sky: "#9ccbee", fog: [40, 120], ground: "#5c9148", sun: 2, weather: "cerah", sounds: ["alam", "angin"],
};

export const getRegion = (id: RegionId) => REGIONS.find((r) => r.id === id) ?? FINAL_REGION;
