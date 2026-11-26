# BudgetKu — Kalkulator Anggaran, Panduan 50/30/20 & Pelacak Tabungan

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/Ranger-putih/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/Ranger-putih/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

BudgetKu adalah perencana anggaran rumah tangga yang **bekerja penuh di browser, offline, tanpa build step**: kalkulator anggaran interaktif (tambah pemasukan & pengeluaran per kategori, total + sisa + tingkat tabungan ter-update langsung), contoh keluarga Indonesia yang sudah dimuat (pemasukan Rp 8.000.000/bulan, anggaran seimbang persis), panduan aturan 50/30/20 dengan sumber, pelacak target tabungan, riwayat bulanan, dan tips hemat dengan angka yang bisa diukur.

## Yang ada di situs

- **Dashboard** — contoh Keluarga Budi & Sari (Jakarta): total pemasukan, pengeluaran, tabungan, sisa; diagram donat pembagian kategori; perbandingan aktual vs target 50/30/20; pelacak tabungan; plus penilaian cepat yang dihitung dari angkamu.
- **Kalkulator** — tambah/hapus pemasukan dan pengeluaran per kategori; ringkasan live (pemasukan, pengeluaran, tabungan, sisa); tombol muat ulang contoh & kosongkan semua. Data tersimpan di localStorage peramban, tidak dikirim ke mana pun.
- **Panduan 50/30/20** — tabel target vs aktual keluarga contoh + 4 langkah memakai aturan ini, bersumber dari Warren & Tyagi, *All Your Worth* (2005).
- **Pelacak Tabungan** — 3 target (dana darurat Rp 24.000.000, pendidikan anak, liburan) dengan progres dan perkiraan bulan tercapai; tambah setoran langsung dari halaman.
- **Riwayat** — tabel Jul–Nov 2026: pemasukan, pengeluaran, tabungan, tingkat tabungan, plus pelajaran dari tiap bulan.
- **Tips Hemat** — 6 kebiasaan dengan angka hemat yang bisa diukur.

## Menjalankan

```sh
node serve.ts        # lalu buka http://localhost:8080
```

Situs statis murni: `app/index.html` + CSS + JavaScript vanilla (tanpa framework), semua file di bawah `app/`, tanpa request jaringan.

## Menyerahkan (program entry)

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, stdlib saja) menyalin `app/` dan `screenshots/` ke output dan menulis `dossier.json` via `vendor/makefun-frontend.ts`.

## Struktur

- `app/index.html` — kerangka + navigasi hash
- `app/app.js` — state, routing, semua kontrol
- `app/views.js` — tampilan tiap halaman
- `app/data.js` — contoh rumah tangga, kategori, target, riwayat, tips
- `app/format.js` — format rupiah & hitung anggaran
- `app/charts.js` — grafik donat & batang (Canvas 2D)
- `app/style.css` — gaya situs
- `main.ts` — program penyerahan entry
- `serve.ts` — server statis lokal
- `screenshots/` — 4 screenshot asli situs (lihat `shots.json`)

## Lisensi

MIT — lihat `LICENSE`.
