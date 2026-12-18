# Pipeline Konten

Web app buat **manage & maintain pipeline konten video anime/3D**: proyek yang
sudah dibuat, statusnya, storyboard per klip, antrean berikutnya, 28 referensi
gaya dari X, dan style bible-nya.

Ini versi repo GitHub dari web app "Pipeline Konten" di Muse, dibuat supaya
bisa dipelajari dan di-deploy sendiri. UI Bahasa Indonesia, gaya montage
sinematik 3D dari referensi X: satu warna field dominan per kartu, tipografi
display raksasa di belakang subjek, chip kaca melayang, gerak
push-in/parallax/tilt 3D (CSS transform, tanpa library 3D biar ringan
dipelajari).

## Menjalankan

Butuh Node.js 18+ (disarankan 20+).

```bash
npm install
npm run dev
```

Lalu buka alamat yang ditampilkan Vite (biasanya `http://localhost:5173`).

Perintah lain:

```bash
npm run build      # typecheck + build produksi ke dist/
npm run preview    # pratinjau hasil build
npm run typecheck  # cek TypeScript saja
```

## Fitur

Tiga mode tampilan (segmented control di atas):

1. **Overview** — hero showcase Gojo vs Sukuna (tilt 3D mengikuti mouse),
   strip ringkasan, dinding tile pustaka (tiap konten warna dominan sendiri +
   judul display besar + chip status), daftar 28 referensi gaya dengan toggle
   sudah/belum dibaca, dan ringkasan style bible.
2. **Preview** — split editor: panel kiri berisi log produksi, catatan, dan
   storyboard per klip; kanan preview sinematik besar dengan label hotspot,
   toggle lapisan **Subtitle / BGM / Color grade** yang langsung mengubah
   preview, pill tahap pipeline (Ide → Storyboard → Generate → QC → Selesai)
   di bawah, dan minimap progres.
3. **Plan** — kanban per tahap produksi plus form tambah/edit/hapus proyek.
   Semua CRUD ada di sini, tidak tersembunyi di balik tampilan 3D.

Plus **antrean ekspor** dengan badge jumlah (tombol di kanan atas): tandai
proyek dari Preview untuk diekspor/dikirim.

## Data

- Seed awal ada di `src/data/seed.ts`: 10 proyek asli pipeline
  (Gojo vs Sukuna selesai; Toji & Toji versi panjang terblokir menunggu jalur
  berbayar; poster & teaser Toji selesai; Doom vs Franklin antri remake 3D
  realistis; slate Yuta+Rika, Maki, Shibuya, Sorcerer Jakarta), 28 referensi
  gaya X, dan 9 catatan style bible.
- Saat pertama dibuka, data disalin ke **localStorage** browser. Semua
  perubahan (tambah/edit/hapus proyek, ganti tahap, toggle referensi, antrean
  ekspor) tersimpan lokal di browser itu saja — belum ada backend/database.
- Tombol **Reset data ke awal** di Plan mengembalikan ke seed.

## Struktur proyek

```
pipeline-konten/
├── index.html              # pintu masuk HTML
├── vercel.json             # konfigurasi deploy Vercel
├── vite.config.ts          # konfigurasi Vite
├── tsconfig.json           # konfigurasi TypeScript (strict)
└── src/
    ├── main.tsx            # render React ke #root
    ├── App.tsx             # state global, localStorage, 3 mode tampilan
    ├── types.ts            # tipe data: Project, Clip, ReferenceItem, Stage
    ├── styles.css          # semua gaya: hero 3D, tile, split editor, kanban
    ├── data/
    │   └── seed.ts         # data awal pipeline asli
    ├── hooks/
    │   └── useTilt.ts      # tilt 3D rAF + jeda animasi di luar viewport
    └── components/
        ├── Overview.tsx    # Hero showcase + dinding tile pustaka
        ├── Editor.tsx      # split editor Preview (toggle, pill, minimap)
        ├── Plan.tsx        # kanban + form CRUD
        └── Sections.tsx    # daftar referensi + style bible
```

## Urutan belajar yang disarankan

1. `src/types.ts` — pahami bentuk datanya dulu.
2. `src/data/seed.ts` — lihat data aslinya, coba ubah satu proyek.
3. `src/App.tsx` — bagaimana state + localStorage bekerja (`useStored`).
4. `src/components/Overview.tsx` — tilt 3D hero & tile wall.
5. `src/components/Editor.tsx` — toggle lapisan, pill tahap, minimap.
6. `src/styles.css` — cari `.hero`, `.tile`, `.preview-stage` untuk resep
   visualnya (perspective, translateZ, color-mix, backdrop-filter).

Latihan kecil: tambah proyek baru lewat Plan, lalu ubah warnanya di
`seed.ts`; atau tambahkan toggle lapisan baru (mis. "Speed lines") di
`Editor.tsx` yang mengubah overlay preview.

## Deploy ke Vercel

Repo ini sudah berisi `vercel.json` (framework Vite, build `npm run build`,
output `dist`). Tinggal:

1. Push repo ini ke GitHub.
2. Di [vercel.com/new](https://vercel.com/new), import repo-nya.
3. Deploy — tidak ada environment variable yang dibutuhkan.

Catatan: karena data di localStorage, tiap pengunjung/pelajar punya datanya
sendiri di browser masing-masing. Kalau nanti mau data bersama, langkah
berikutnya adalah backend (mis. Supabase) menggantikan `useStored` di
`App.tsx`.

## Stack

Vite + React 19 + TypeScript (strict). Tanpa library UI/3D eksternal —
animasi 3D-nya CSS transform murni, menghormati `prefers-reduced-motion`.

## Performa 3D

3D-nya bagus tapi tetap ringan, tanpa three.js/WebGL:

- **CSS 3D transforms saja** (`perspective`, `rotateX/rotateY`, `translateZ`)
  — semua GPU-composited, tidak memicu layout/paint ulang per frame.
- **Tilt hero via `requestAnimationFrame`** (`src/hooks/useTilt.ts`):
  `pointermove` hanya mencatat target, satu loop rAF menggerakkan transform
  sekali per frame dengan smoothing (lerp), lalu berhenti sendiri saat sampai.
  `will-change` hanya dipasang selama animasi berjalan.
- **Animasi dijeda di luar viewport** (`usePauseOffscreen`,
  IntersectionObserver): push-in/float/equalizer yang tidak terlihat tidak
  membakar GPU.
- **`content-visibility: auto`** pada tile/referensi/catatan: browser melewati
  render kartu yang jauh di luar layar.
- **`prefers-reduced-motion`** mematikan tilt dan memangkas animasi CSS;
  pointer sentuh (coarse) juga tidak menjalankan tilt.
- Bundle produksi sekitar **80 KB JS (gzip)** + 4 KB CSS — hampir semuanya
  React itu sendiri.
