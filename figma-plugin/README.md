# Cryptonize — Figma Mockup Generator

Plugin ini membuat **16 layar Cryptonize** langsung di file Figma yang sedang dibuka. Semua frame, teks, tombol, tabel, dan chart bisa diedit (bukan gambar).

## Cara pakai (2 menit)

1. Buka **Figma Desktop** (plugin development belum tersedia di browser).
2. Buka file Figma tujuan.
3. Menu **Plugins → Development → Import plugin from manifest…**
4. Pilih file `figma-plugin/manifest.json` dari folder proyek ini.
5. Jalankan **Plugins → Development → Cryptonize Mockup Generator**.
6. Plugin membuat 16 frame di halaman aktif, tersusun grid 4×4:

| ID | Layar |
| --- | --- |
| AUTH-01 | Landing |
| AUTH-02 | Registrasi |
| AUTH-03 | Login |
| USR-01 | Profil |
| DASH-01 | Dashboard |
| EDU-01 | Daftar Materi |
| EDU-02 | Detail Materi |
| GAME-01 | Daftar Kuis |
| GAME-02 | Soal Kuis |
| GAME-03 | Leaderboard |
| MARKET-01 | Markets |
| SIM-01 | Trade — Beli |
| SIM-02 | Trade — Jual |
| SIM-03 | Trade — Limit |
| ADM-01 | Admin Materi |
| ADM-02 | Admin Kuis |

## Catatan

- Ukuran tiap layar **1440 × 900**, tema gelap Cryptonize (`#05070b`, aksen `#c6f432`).
- Plugin menaruh frame baru **di sebelah kanan** isi halaman yang sudah ada, jadi desain lama tidak tertimpa.
- Figma REST API tidak bisa membuat node desain; plugin adalah jalur resmi untuk “push” mockup ke Figma.
- Setelah diimpor, plugin bisa dijalankan ulang kapan saja. Frame baru akan dibuat lagi, jadi hapus frame lama dulu jika tidak ingin duplikat.

## Menghubungkan ke aplikasi

Aplikasi React-nya sudah memakai warna, tipografi, dan komponen yang sama dengan mockup ini:

- `src/styles.css` — token warna & font
- `src/components/SiteHeader.tsx` — navigasi + notifikasi
- `src/routes/` — 16 layar fungsional (login, dashboard, materi, kuis, trade, wallet, admin)
