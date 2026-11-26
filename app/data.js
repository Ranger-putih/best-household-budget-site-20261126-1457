// BudgetKu — data contoh: satu keluarga Indonesia dengan angka realistis.
// Semua nominal rupiah per bulan, November 2026. Keluarga contoh: Budi & Sari,
// Jakarta, dua anak (7 dan 4 tahun). Angka disusun dari harga umum 2026:
// kontrakan pinggiran Jakarta, belanja pasar + supermarket, KRL/ojek,
// SPP + les, BPJS + obat. Baris di sini tidak membawa id — id dibuat
// aplikasi saat state dimuat, supaya baris contoh dan baris pengguna sama.

export const HOUSEHOLD = {
  name: 'Keluarga Budi & Sari',
  city: 'Jakarta',
  members: '2 dewasa + 2 anak (7 thn, 4 thn)',
  month: 'November 2026',
  hint: 'Contoh yang sudah terisi — ubah angkanya di Kalkulator.',
};

export const INCOME_ROWS = [
  { label: 'Gaji Budi — staf gudang', amount: 5_500_000 },
  { label: 'Gaji Sari — admin paruh waktu', amount: 2_000_000 },
  { label: 'Jualan online Sari', amount: 500_000 },
];

// category: kunci dari CATEGORIES di bawah. Total baris = Rp 8.000.000,
// persis sama dengan total pemasukan, jadi sisa bulan ini Rp 0.
export const EXPENSE_ROWS = [
  { category: 'hunian', label: 'Sewa rumah', amount: 2_000_000 },
  { category: 'hunian', label: 'Listrik, air & internet', amount: 350_000 },
  { category: 'makanan', label: 'Belanja pasar & supermarket', amount: 1_500_000 },
  { category: 'makanan', label: 'Jajan & makan di luar', amount: 150_000 },
  { category: 'transport', label: 'KRL + ojek online', amount: 700_000 },
  { category: 'pendidikan', label: 'SPP + les anak', amount: 900_000 },
  { category: 'kesehatan', label: 'BPJS + obat', amount: 400_000 },
  { category: 'hiburan', label: 'Streaming & main anak', amount: 300_000 },
  { category: 'lainnya', label: 'Pulsa & keperluan tak terduga', amount: 200_000 },
  { category: 'tabungan', label: 'Dana darurat', amount: 1_000_000 },
  { category: 'tabungan', label: 'Tabungan pendidikan anak', amount: 500_000 },
];

export const CATEGORIES = [
  { id: 'hunian', label: 'Hunian', color: '#0f766e', need: true },
  { id: 'makanan', label: 'Makanan', color: '#ea7a28', need: true },
  { id: 'transport', label: 'Transport', color: '#2563eb', need: true },
  { id: 'pendidikan', label: 'Pendidikan', color: '#7c3aed', need: true },
  { id: 'kesehatan', label: 'Kesehatan', color: '#dc2626', need: true },
  { id: 'hiburan', label: 'Hiburan', color: '#db2777', need: false },
  { id: 'lainnya', label: 'Lainnya', color: '#64748b', need: false },
  { id: 'tabungan', label: 'Tabungan', color: '#16a34a', need: false },
];

// Target tabungan keluarga contoh. Dana darurat Rp 24.000.000 setara
// ±3,7x pengeluaran bulanan (Rp 6.500.000) — di atas patokan minimum 3x.
export const GOALS = [
  { id: 'darurat', label: 'Dana darurat keluarga', target: 24_000_000, saved: 13_500_000, monthly: 1_000_000 },
  { id: 'pendidikan', label: 'Tabungan pendidikan anak', target: 12_000_000, saved: 4_200_000, monthly: 500_000 },
  { id: 'liburan', label: 'Liburan keluarga ke Yogyakarta', target: 6_000_000, saved: 1_800_000, monthly: 300_000 },
];

// Riwayat bulanan: pemasukan, pengeluaran di luar tabungan, tabungan.
// INVARIAN: pemasukan − pengeluaran − tabungan = 0 di setiap bulan —
// setiap rupiah punya tempatnya, sesuai klaim di halaman Riwayat.
// Jul–Agu 2026: pengeluaran 6.500.000; Sep 2026: 6.700.000 (pemasukan
// naik 500.000 dari jualan online, tabungan naik 300.000); Okt 2026
// tetap bulan paling boros (6.710.000, biaya sekolah awal semester).
export const HISTORY = [
  { month: 'Jul 2026', income: 8_000_000, spent: 6_500_000, saved: 1_500_000 },
  { month: 'Agu 2026', income: 8_000_000, spent: 6_500_000, saved: 1_500_000 },
  { month: 'Sep 2026', income: 8_500_000, spent: 6_700_000, saved: 1_800_000 },
  { month: 'Okt 2026', income: 8_000_000, spent: 6_710_000, saved: 1_290_000 },
  { month: 'Nov 2026', income: 8_000_000, spent: 6_500_000, saved: 1_500_000 },
];

// Aturan 50/30/20, dari buku "All Your Worth" (Elizabeth Warren &
// Amelia Warren Tyagi, 2005): 50% kebutuhan, 30% keinginan, 20% tabungan
// & pelunasan utang. OJK memakai pembagian serupa di materi literasi
// keuangan. Angka target di bawah dipakai tabel Panduan.
export const RULE_503020 = {
  source: 'Elizabeth Warren & Amelia Warren Tyagi, "All Your Worth: The Ultimate Lifetime Money Plan" (2005); dipakai juga dalam materi literasi keuangan OJK.',
  needs: 50,
  wants: 30,
  savings: 20,
};

export const TIPS = [
  { title: 'Belanja mingguan, bukan harian', body: 'Belanja sekali seminggu dengan daftar tertulis memangkas jajan impulsif. Keluarga contoh menghemat sekitar Rp 200.000/bulan dengan cara ini.' },
  { title: 'Pisahkan rekening tabungan', body: 'Pindahkan Rp 1.500.000 ke rekening terpisah begitu gajian masuk — sebelum sempat terpakai. Prinsipnya: bayar diri sendiri dulu.' },
  { title: 'Masak bekal 4 hari seminggu', body: 'Bekal dari rumah menggantikan 4x makan siang di luar (Rp 25.000 sekali makan) — hemat sekitar Rp 800.000/bulan untuk dua orang dewasa (Rp 400.000/bulan per orang: 4 × Rp 25.000 × 4 minggu).' },
  { title: 'Langganan dicek tiap 3 bulan', body: 'Satu langganan streaming yang jarang ditonton (Rp 150.000/bulan) sama dengan Rp 1.800.000 setahun. Batalkan yang tidak dipakai.' },
  { title: 'Dana darurat dulu, liburan kemudian', body: 'Target dana darurat 3–6x pengeluaran bulanan (di sini Rp 19.500.000–Rp 39.000.000). Baru setelah itu tambah porsi liburan dan hiburan.' },
  { title: 'Catat setiap pengeluaran 30 hari', body: 'Kebocoran terbesar biasanya "lainnya" — pulsa, jajan, ongkir. Mencatat 30 hari penuh menunjukkan ke mana uang benar-benar pergi.' },
];
