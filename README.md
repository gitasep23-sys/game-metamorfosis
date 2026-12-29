# Petualangan Metamorfosis 🦋🐸🦗

Video game edukasi interaktif berbasis web (HTML5 Canvas 2D) untuk siswa **kelas 3 SD** mengenai **metamorfosis hewan** (*metamorfosis sempurna* dan *metamorfosis tidak sempurna*).

## Fitur Utama
- **3 Dunia Petualangan Hewan:**
  1. **Kupu-kupu** (*Metamorfosis Sempurna*): Telur → Ulat → Kepompong → Kupu-kupu
  2. **Katak** (*Metamorfosis Sempurna*): Telur → Berudu → Katak Muda → Katak Dewasa
  3. **Belalang** (*Metamorfosis Tidak Sempurna*): Telur → Nimfa → Dewasa *(tanpa kepompong!)*
- **Gameplay bervariasi di setiap tahap:** berguling & melompat, platformer daun teratai/ranting, mode perisai kepompong, berenang di kolam, terbang mengumpulkan nektar, hingga melayang dengan sayap!
- **Evolusi & fakta singkat** setiap naik tahap metamorfosis.
- **Kuis ceria** di akhir setiap hewan untuk meraih hingga 3 bintang (tersimpan di `localStorage`).
- **Buku Mini Metamorfosis** untuk membandingkan metamorfosis sempurna dan tidak sempurna.
- **Musik & efek suara ceria** memakai Web Audio API (tanpa file audio eksternal).
- **Responsif:** mendukung keyboard (`← → ↑ ↓` / `WASD` / `Spasi`) maupun tombol sentuh di HP/tablet.

## Cara Menjalankan
Tidak perlu instalasi atau build step!
- Cukup buka [index.html](index.html) langsung di browser, **atau**
- Jalankan server lokal sederhana, lalu buka di browser.

## Cara Deploy ke GitHub Pages
1. Pastikan file berada di branch utama (`main`).
2. Buka **Settings → Pages** di repositori GitHub.
3. Pada **Source**, pilih **Deploy from a branch** → branch `main` → folder `/ (root)`.
4. Simpan, lalu tunggu beberapa saat hingga link game aktif.

## Struktur File
- `index.html` — Struktur halaman, HUD, layar menu, kuis, dan kontrol sentuh
- `styles.css` — Tampilan ceria ramah anak dan responsif
- `data.js` — Materi kurikulum kelas 3 SD, tahap metamorfosis, dan soal kuis
- `audio.js` — Efek suara dan musik latar prosedural (Web Audio API)
- `renderer.js` — Grafis vektor Canvas 2D untuk dunia, hewan tiap tahap, rintangan, dan efek partikel
- `game.js` — Loop permainan, fisika tiap mode, kolisi, transisi evolusi, dan penyimpanan bintang
