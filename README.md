# GARDA NUSANTARA — Disaster Rescue Mission
Game petualangan 3D edukasi IPAS kelas 6 (PC & Android).

**CREATED BY WIYANTO ABU HANIF**

## Menjalankan
```bash
npm install
npm run dev       # pengembangan
npm run build     # hasil di folder dist/
npm run preview   # uji hasil build
```

## Publikasi
- **Vercel**: impor repository. Build `npm run build`, output `dist` (sudah diatur di `vercel.json`).
- **GitHub Pages**: push ke branch `main`, lalu Settings → Pages → Source: **GitHub Actions**.
  Base path otomatis mengikuti nama repository. Manual: `npm run build -- --base=/nama-repo/`.

`dist/index.html` berdiri sendiri (JS, CSS, huruf, dan gambar tertanam), sehingga tidak ada path aset yang bisa rusak.

## Kontrol
- PC: WASD, geser mouse (kamera), roda mouse (jarak), Spasi, Shift, E, Esc.
- Android: joystick, geser layar, tombol Aksi/Lari/Lompat/Jeda (landscape).

## Untuk guru
Pengaturan → **Mode Guru** membuka semua wilayah & misi.
Materi misi ada di `src/data/missions/`; sesuaikan dengan ATP sekolah.

## Struktur
```
src/
  characters/    model & animasi procedural (perempuan selalu berjilbab & bergamis)
  environments/  dunia 3D dan efek
  scenes/        adegan wilayah, NPC, objek misi
  gameplay/      PlayerController, CameraController, InteractionSystem, HUD, sentuh, DialogueManager
  missions/      MissionManager
  quiz/          QuizManager
  education/     Materi, Ensiklopedia
  progression/   ProgressManager
  systems/       SaveManager, AudioManager, input
  data/          wilayah, 19 misi, ensiklopedia
```

## Aset
Model 3D, animasi, dan audio dibuat procedural. Ilustrasi menu/wilayah dibuat dengan AI.
Huruf Lilita One & Nunito (SIL OFL).
