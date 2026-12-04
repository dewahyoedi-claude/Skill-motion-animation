# Peta Dunia 3D — Indonesia, Jepang, Mesir, Brasil (YouTube Short 1080×1920)

Animasi globe realistis dari **HTML + D3.js + WebGL**, tanpa layanan AI gambar/video.

- Batas negara: `world-atlas` **countries-50m** (TopoJSON) → `d3.geoOrthographic` + `d3.geoPath`.
- Tekstur bumi: **NASA Blue Marble** (Topography & Bathymetry, Des 2004, domain publik), di-render per piksel oleh
  shader WebGL yang memakai proyeksi yang sama dengan D3; crop resolusi penuh (60 px/derajat) dipakai saat kamera zoom.
- Tiap negara: globe berputar → **glow** warna → **zoom kamera** → **terangkat** (dinding ekstrusi + bayangan) → **label nama** muncul huruf demi huruf.
- Urutan: Indonesia → Jepang → Mesir → Brasil, lalu outro. Durasi 29 dtk, 30 fps (870 frame).

## Cara render

```bash
./scripts/fetch_assets.sh          # unduh Blue Marble 21600x10800 dari NASA, buat tekstur (perlu python3 + Pillow)
node render.js                     # Playwright: 1 screenshot per frame -> frames/*.png, lalu ffmpeg -> output/*.mp4
node render.js --still=5.9,18.6    # hanya PNG frame tertentu (untuk cek)
```

Pratinjau langsung: jalankan server statis di folder ini (mis. `npx serve .`) dan buka `index.html`.
Pengaturan waktu ada di `index.html` (`T0`, `SEG`, daftar `COUNTRIES` untuk warna, nama, subjudul).

Output: `output/peta-dunia-4-negara.mp4` (H.264, 1080×1920, 30 fps, yuv420p, tanpa audio).
