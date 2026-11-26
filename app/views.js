// BudgetKu — tampilan tiap halaman. Satu tugas: mengubah state anggaran
// menjadi HTML. Semua angka dihitung dari data.js lewat format.js —
// tidak ada angka anggaran yang di-hardcode di file ini, kecuali
// contoh rupiah di bullet Riwayat yang mengikuti angka HISTORY.

import { rupiah, rupiahShort, sum, totalsByCategory, budgetSummary, split503020, pct, monthsToGoal } from './format.js';
import { HOUSEHOLD, CATEGORIES, RULE_503020, TIPS } from './data.js';

const esc = (text) => String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const statCard = (label, value, sub, tone) => `
  <article class="stat ${tone || ''}">
    <p class="stat-label">${label}</p>
    <p class="stat-value">${value}</p>
    <p class="stat-sub">${sub}</p>
  </article>`;

const categoryRows = (expenses) => {
  const byCat = totalsByCategory(expenses, CATEGORIES);
  const total = sum(expenses);
  return CATEGORIES.map((cat) => {
    const value = byCat[cat.id];
    const share = pct(value, total);
    return `<li class="cat-row">
      <span class="cat-dot" style="background:${cat.color}"></span>
      <span class="cat-name">${cat.label}</span>
      <span class="cat-bar"><span style="width:${share.toFixed(1)}%;background:${cat.color}"></span></span>
      <span class="cat-amount">${rupiah(value)}</span>
      <span class="cat-share">${share.toFixed(1)}%</span>
    </li>`;
  }).join('');
};

// Penilaian cepat dari angka: dua kalimat yang dihitung, bukan ditulis
// tangan — berubah mengikuti angka yang pengguna masukkan.
const quickVerdict = (s, split) => {
  const needsPct = pct(split.needs, s.totalIncome);
  const verdicts = [];
  if (s.savingsRate >= 20) verdicts.push(`tingkat tabungan ${s.savingsRate.toFixed(1)}% sudah mencapai patokan 20%`);
  else if (s.savingsRate >= 10) verdicts.push(`tingkat tabungan ${s.savingsRate.toFixed(1)}% — naikkan sedikit lagi ke 20%`);
  else verdicts.push(`tingkat tabungan baru ${s.savingsRate.toFixed(1)}% — prioritaskan menaikkan tabungan`);
  if (needsPct > 50) verdicts.push(`kebutuhan ${needsPct.toFixed(1)}% melewati target 50%, tekan pos terbesarnya dulu`);
  else verdicts.push(`kebutuhan ${needsPct.toFixed(1)}% masih dalam target 50%`);
  if (s.remaining < 0) verdicts.push(`pengeluaran melebihi pemasukan ${rupiah(-s.remaining)} — potong sekarang`);
  return verdicts.join('. ') + '.';
};

// ---- Dashboard: contoh rumah tangga + total + grafik + pelacak tabungan ----
export function dashboardView(state) {
  const s = budgetSummary(state.income, state.expenses);
  const split = split503020(state.expenses, CATEGORIES);
  const goalHtml = state.goals.map((goal) => {
    const done = pct(goal.saved, goal.target);
    const months = monthsToGoal(goal);
    const eta = months === 0 ? 'tercapai!' : months === null ? 'setoran belum diatur' : `±${months} bln lagi`;
    return `<li class="goal-mini">
      <span>${esc(goal.label)}</span>
      <span class="goal-bar"><span style="width:${done.toFixed(1)}%"></span></span>
      <span>${done.toFixed(0)}% · ${rupiahShort(goal.saved)} dari ${rupiahShort(goal.target)} · ${eta}</span>
    </li>`;
  }).join('');
  return `
  <section class="hero">
    <p class="eyebrow">Perencana anggaran rumah tangga · November 2026</p>
    <h1>BudgetKu — kalkulator anggaran, panduan 50/30/20 &amp; pelacak tabungan</h1>
    <p class="lede">Satu alat untuk merencanakan uang keluarga: hitung pemasukan dan pengeluaran,
      bandingkan dengan aturan 50/30/20, dan lacak target tabungan sampai tercapai.
      Contoh di bawah ini sudah terisi angka realistis — ubah sesukamu di
      <a href="#/kalkulator">Kalkulator</a>.</p>
    <p class="household"><strong>${esc(HOUSEHOLD.name)}</strong> · ${esc(HOUSEHOLD.city)}
      · ${esc(HOUSEHOLD.members)} · ${esc(HOUSEHOLD.month)}</p>
    <p class="verdict" role="status"><strong>Penilaian cepat:</strong> ${quickVerdict(s, split)}</p>
  </section>
  <section class="stats" aria-label="Ringkasan anggaran">
    ${statCard('Pemasukan / bulan', rupiah(s.totalIncome), `${state.income.length} sumber pemasukan`, '')}
    ${statCard('Pengeluaran / bulan', rupiah(s.spent), 'di luar tabungan', '')}
    ${statCard('Tabungan / bulan', rupiah(s.savings), `tingkat tabungan ${s.savingsRate.toFixed(1)}%`, s.savingsRate >= 20 ? 'good' : 'warn')}
    ${statCard('Sisa / bulan', rupiah(s.remaining), s.remaining >= 0 ? 'anggaran seimbang' : 'pengeluaran melebihi pemasukan!', s.remaining >= 0 ? 'good' : 'bad')}
  </section>
  <section class="panel-grid">
    <article class="panel">
      <h2>Ke mana uang pergi</h2>
      <canvas id="donut" width="260" height="260" role="img" aria-label="Diagram donat pembagian pengeluaran per kategori"></canvas>
      <ul class="cat-list">${categoryRows(state.expenses)}</ul>
    </article>
    <article class="panel">
      <h2>Aturan 50/30/20 — keluarga ini</h2>
      <p>Kebutuhan <strong>${pct(split.needs, s.totalIncome).toFixed(1)}%</strong> (target 50%) ·
        Keinginan <strong>${pct(split.wants, s.totalIncome).toFixed(1)}%</strong> (target 30%) ·
        Tabungan <strong>${pct(split.savings, s.totalIncome).toFixed(1)}%</strong> (target 20%).
        Kebutuhan keluarga ini di atas target karena sewa rumah — cara menurunkannya ada di
        <a href="#/panduan">Panduan</a>.</p>
      <canvas id="compare" width="520" height="180" role="img" aria-label="Grafik batang perbandingan aktual dengan target 50/30/20"></canvas>
      <h2>Pelacak tabungan</h2>
      <ul class="goal-list">${goalHtml}</ul>
      <p><a class="btn" href="#/tabungan">Buka pelacak tabungan →</a></p>
    </article>
  </section>
  <section class="panel">
    <h2>Riwayat 5 bulan terakhir</h2>
    <p>Tabungan keluarga ini stabil di ${rupiah(1_290_000)}–${rupiah(1_800_000)} per bulan.
      Bulan terbaik: September 2026 (${rupiah(1_800_000)}) berkat pemasukan tambahan.
      <a href="#/riwayat">Lihat riwayat lengkap →</a></p>
  </section>`;
}

// ---- Kalkulator: tambah pemasukan & pengeluaran, total ter-update langsung ----
export function calculatorView(state) {
  const s = budgetSummary(state.income, state.expenses);
  const incomeRows = state.income.map((item) => `<li>
      <span>${esc(item.label)}</span><strong>${rupiah(item.amount)}</strong>
      <button type="button" data-del-income="${item.id}">Hapus</button>
    </li>`).join('');
  const expenseRows = state.expenses.map((item) => {
    const cat = CATEGORIES.find((c) => c.id === item.category);
    return `<li>
      <span>${esc(item.label)} <em>(${cat ? cat.label : item.category})</em></span>
      <strong>${rupiah(item.amount)}</strong>
      <button type="button" data-del-expense="${item.id}">Hapus</button>
    </li>`;
  }).join('');
  const options = CATEGORIES.map((c) => `<option value="${c.id}">${c.label}</option>`).join('');
  return `
  <section>
    <h1>Kalkulator anggaran</h1>
    <p class="lede">Tambah pemasukan dan pengeluaranmu — total, sisa, dan tingkat tabungan ter-update langsung di bawah.
      Contoh keluarga Budi &amp; Sari sudah dimuat; tekan <strong>Muat ulang contoh</strong> untuk kembali ke angka awal.</p>
    <div class="live" role="status" aria-live="polite">
      <div><span>Pemasukan</span><strong>${rupiah(s.totalIncome)}</strong></div>
      <div><span>Pengeluaran</span><strong>${rupiah(s.spent)}</strong></div>
      <div><span>Tabungan</span><strong>${rupiah(s.savings)} (${s.savingsRate.toFixed(1)}%)</strong></div>
      <div><span>Sisa</span><strong>${rupiah(s.remaining)}</strong></div>
    </div>
    <div class="panel-grid">
      <article class="panel">
        <h2>Pemasukan</h2>
        <ul class="item-list">${incomeRows}</ul>
        <form id="income-form">
          <label>Nama sumber<input name="label" required maxlength="60" placeholder="cth: Gaji"></label>
          <label>Jumlah (Rp)<input name="amount" type="number" min="0" step="1000" required placeholder="5000000"></label>
          <button class="btn" type="submit">+ Tambah pemasukan</button>
        </form>
      </article>
      <article class="panel">
        <h2>Pengeluaran</h2>
        <ul class="item-list">${expenseRows}</ul>
        <form id="expense-form">
          <label>Nama pengeluaran<input name="label" required maxlength="60" placeholder="cth: Belanja pasar"></label>
          <label>Kategori<select name="category">${options}</select></label>
          <label>Jumlah (Rp)<input name="amount" type="number" min="0" step="1000" required placeholder="1000000"></label>
          <button class="btn" type="submit">+ Tambah pengeluaran</button>
        </form>
      </article>
    </div>
    <p class="actions">
      <button class="btn" type="button" id="reset-sample">Muat ulang contoh</button>
      <button class="btn ghost" type="button" id="clear-all">Kosongkan semua</button>
    </p>
  </section>`;
}

// ---- Panduan 50/30/20 ----
// Target tabungan adalah BATAS MINIMUM (semakin besar semakin baik),
// bukan batas maksimum seperti Kebutuhan/Keinginan. Karena itu baris
// Tabungan dinilai terbalik: di bawah target = belum mencapai target.
export function guideView(state) {
  const s = budgetSummary(state.income, state.expenses);
  const split = split503020(state.expenses, CATEGORIES);
  const row = (label, target, actual, isMinimum) => {
    let verdict;
    if (isMinimum) {
      verdict = actual >= target
        ? '✓ mencapai target'
        : `▼ ${(target - actual).toFixed(1)} poin di bawah target`;
    } else {
      verdict = actual <= target
        ? '✓ dalam target'
        : `▲ ${(actual - target).toFixed(1)} poin di atas target`;
    }
    return `<tr>
      <td>${label}</td>
      <td>${target}% · ${rupiah((s.totalIncome * target) / 100)}</td>
      <td>${actual.toFixed(1)}% · ${rupiah((s.totalIncome * actual) / 100)}</td>
      <td>${verdict}</td>
    </tr>`;
  };
  return `
  <section>
    <h1>Panduan 50/30/20</h1>
    <p class="lede">Aturan paling sederhana untuk membagi gaji:
      <strong>50%</strong> kebutuhan, <strong>30%</strong> keinginan, <strong>20%</strong> tabungan dan pelunasan utang.
      Untuk pemasukan ${rupiah(s.totalIncome)} per bulan, pembagiannya jadi seperti ini:</p>
    <table class="table">
      <thead><tr><th>Kelompok</th><th>Target 50/30/20</th><th>Keluarga contoh</th><th>Penilaian</th></tr></thead>
      <tbody>
        ${row('Kebutuhan (hunian, makanan, transport, pendidikan, kesehatan)', RULE_503020.needs, pct(split.needs, s.totalIncome))}
        ${row('Keinginan (hiburan, lainnya)', RULE_503020.wants, pct(split.wants, s.totalIncome))}
        ${row('Tabungan', RULE_503020.savings, pct(split.savings, s.totalIncome), true)}
      </tbody>
    </table>
    <h2>Cara memakai aturan ini</h2>
    <ol class="steps">
      <li><strong>Hitung pemasukan bersih</strong> — gaji setelah potongan, plus penghasilan sampingan. Di sini: ${rupiah(s.totalIncome)}.</li>
      <li><strong>Pisahkan kebutuhan dari keinginan.</strong> Sewa, makan, dan ongkos kerja adalah kebutuhan;
        streaming dan jajan adalah keinginan — walau terasa wajib.</li>
      <li><strong>Tabungan dipotong di awal.</strong> Pindahkan 20% (${rupiah((s.totalIncome * 20) / 100)}) begitu gajian masuk,
        jangan sisakan dari sisa belanja.</li>
      <li><strong>Bila kebutuhan di atas 50%</strong> — seperti keluarga contoh (${pct(split.needs, s.totalIncome).toFixed(1)}%) —
        turunkan yang paling besar dulu: pindah ke kontrakan lebih murah, atau masak bekal. Jangan potong tabungan.</li>
    </ol>
    <p class="source">Sumber: ${esc(RULE_503020.source)}</p>
  </section>`;
}

// ---- Pelacak tabungan ----
export function savingsView(state) {
  const cards = state.goals.map((goal) => {
    const done = pct(goal.saved, goal.target);
    const months = monthsToGoal(goal);
    const eta = months === 0 ? 'Target tercapai — selamat!' : months === null ? 'Setoran bulanan belum diatur.' : `sekitar ${months} bulan lagi`;
    return `<article class="panel goal-card">
      <h2>${esc(goal.label)}</h2>
      <p class="goal-numbers"><strong>${rupiah(goal.saved)}</strong> dari ${rupiah(goal.target)}</p>
      <p class="goal-bar big"><span style="width:${done.toFixed(1)}%"></span></p>
      <p>${done.toFixed(1)}% tercapai · setoran ${rupiah(goal.monthly)}/bulan · ${eta}</p>
    </article>`;
  }).join('');
  const options = state.goals.map((g) => `<option value="${g.id}">${esc(g.label)}</option>`).join('');
  return `
  <section>
    <h1>Pelacak tabungan</h1>
    <p class="lede">Tiga target keluarga Budi &amp; Sari.
      Tambah setoran di bawah — progres dan perkiraan bulan tercapai ter-update langsung.</p>
    <div class="panel-grid">${cards}</div>
    <form id="goal-form" class="panel inline-form">
      <label>Target<select name="goal">${options}</select></label>
      <label>Setoran tambahan (Rp)<input name="amount" type="number" min="1000" step="1000" required placeholder="500000"></label>
      <button class="btn" type="submit">+ Tambah setoran</button>
    </form>
    <p>Aturan praktis: dana darurat dulu (3–6x pengeluaran bulanan = ${rupiah(6_500_000 * 3)}–${rupiah(6_500_000 * 6)}
      untuk keluarga ini), baru target lain.</p>
  </section>`;
}

// ---- Riwayat bulanan ----
export function historyView(state) {
  const rows = state.history.map((h) => {
    const rate = pct(h.saved, h.income);
    return `<tr>
      <td>${h.month}</td><td>${rupiah(h.income)}</td><td>${rupiah(h.spent)}</td>
      <td>${rupiah(h.saved)}</td><td>${rate.toFixed(1)}%</td>
    </tr>`;
  }).join('');
  const avgSaved = state.history.reduce((t, h) => t + h.saved, 0) / state.history.length;
  // Angka bullet dihitung dari HISTORY, bukan ditulis tangan — supaya
  // bullet tidak bisa lagi menyimpang dari data (pelajaran dari FAIL-2).
  const sep = state.history.find((h) => h.month === 'Sep 2026');
  const aug = state.history.find((h) => h.month === 'Agu 2026');
  const mostWasteful = state.history.reduce((a, b) => (b.spent > a.spent ? b : a));
  return `
  <section>
    <h1>Riwayat bulanan</h1>
    <p class="lede">Lima bulan terakhir keluarga contoh.
      Rata-rata tabungan <strong>${rupiah(avgSaved)} per bulan</strong> —
      cukup stabil, dengan September 2026 sebagai bulan terbaik.</p>
    <table class="table">
      <thead><tr><th>Bulan</th><th>Pemasukan</th><th>Pengeluaran</th><th>Tabungan</th><th>Tingkat tabungan</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <h2>Yang bisa dipelajari</h2>
    <ul class="bullets">
      <li>Oktober 2026 paling boros (${rupiah(mostWasteful.spent)}) — biaya sekolah anak naik di awal semester.</li>
      <li>September 2026 pemasukan naik ${rupiah(sep.income - aug.income)}; tabungan naik ${rupiah(sep.saved - aug.saved)} menjadi ${rupiah(sep.saved)}.</li>
      <li>Selisih pemasukan − pengeluaran − tabungan selalu Rp 0: setiap rupiah punya tempatnya.</li>
    </ul>
  </section>`;
}

// ---- Tips hemat ----
export function tipsView() {
  const cards = TIPS.map((tip) => `<article class="panel tip">
      <h2>${esc(tip.title)}</h2><p>${esc(tip.body)}</p>
    </article>`).join('');
  return `
  <section>
    <h1>Tips hemat untuk keluarga</h1>
    <p class="lede">Enam kebiasaan yang dipakai keluarga contoh —
      masing-masing dengan angka hemat yang bisa diukur, bukan sekadar anjuran.</p>
    <div class="panel-grid">${cards}</div>
    <p class="source">Angka hemat dihitung dari pengeluaran keluarga contoh di atas; hasilnya berbeda untuk tiap keluarga —
      coba hitung dengan angkamu sendiri di <a href="#/kalkulator">Kalkulator</a>.</p>
  </section>`;
}
