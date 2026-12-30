import laki from "../assets/avatar-l.jpg";
import perempuan from "../assets/avatar-p.jpg";
import type { Gender } from "../types";

/** Foto wajah pemain, diambil langsung dari ilustrasi halaman beranda. */
export function Avatar({ gender, size = 46, className = "" }: { gender: Gender; size?: number; className?: string }) {
  return (
    <img src={gender === "p" ? perempuan : laki} alt={gender === "p" ? "Kadet perempuan" : "Kadet laki-laki"} draggable={false}
      className={`avatar ${className}`} style={{ width: size, height: size }} />
  );
}
