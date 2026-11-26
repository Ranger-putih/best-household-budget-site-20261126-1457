// BudgetKu — format rupiah & matematika anggaran. Satu tugas: angka.
// Semua fungsi di sini murni (tanpa state), supaya views.js dan app.js
// bisa memakainya tanpa efek samping.

const idr = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

const compact = new Intl.NumberFormat('id-ID', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

// "Rp 8.000.000"
export const rupiah = (n) => idr.format(Math.round(n));

// "Rp 8 jt" — label singkat untuk tengah grafik donat.
export const rupiahShort = (n) => 'Rp ' + compact.format(n).replace(/\s/g, '');

export const sum = (items) =>
  items.reduce((total, item) => total + (Number(item.amount) || 0), 0);

// Total per kategori dari daftar pengeluaran. Kategori yang tidak ada
// barisnya tetap 0, supaya daftar kategori selalu lengkap.
export const totalsByCategory = (expenses, categories) => {
  const out = {};
  categories.forEach((cat) => { out[cat.id] = 0; });
  expenses.forEach((item) => {
    if (out[item.category] !== undefined) out[item.category] += Number(item.amount) || 0;
  });
  return out;
};

// Ringkasan: pemasukan, pengeluaran di luar tabungan, tabungan, sisa,
// dan tingkat tabungan (tabungan / pemasukan). Sisa 0 berarti setiap
// rupiah sudah punya tempat — anggaran seimbang persis.
export const budgetSummary = (income, expenses) => {
  const totalIncome = sum(income);
  const grand = sum(expenses);
  const savings = expenses
    .filter((item) => item.category === 'tabungan')
    .reduce((total, item) => total + (Number(item.amount) || 0), 0);
  return {
    totalIncome,
    spent: grand - savings,
    savings,
    remaining: totalIncome - grand,
    savingsRate: totalIncome > 0 ? (savings / totalIncome) * 100 : 0,
  };
};

// Kelompok 50/30/20 dari pengeluaran: kebutuhan = kategori need,
// keinginan = kategori non-need, tabungan = kategori tabungan.
export const split503020 = (expenses, categories) => {
  const byCat = totalsByCategory(expenses, categories);
  let needs = 0;
  let wants = 0;
  categories.forEach((cat) => {
    if (cat.id === 'tabungan') return;
    if (cat.need) needs += byCat[cat.id];
    else wants += byCat[cat.id];
  });
  return { needs, wants, savings: byCat.tabungan || 0 };
};

export const pct = (part, whole) => (whole > 0 ? (part / whole) * 100 : 0);

// Sisa bulan menuju target dengan setoran bulanan. 0 = sudah tercapai,
// null = tidak ada setoran bulanan sehingga tak terhitung.
export const monthsToGoal = (goal) => {
  const left = Math.max(0, goal.target - goal.saved);
  if (left === 0) return 0;
  if (!goal.monthly || goal.monthly <= 0) return null;
  return Math.ceil(left / goal.monthly);
};
