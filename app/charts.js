// BudgetKu v3 — grafik Canvas 2D tanpa library eksternal.
// Tiga gambar: donat pembagian kategori, batang bulanan (pengeluaran vs
// tabungan), dan batang perbandingan aktual vs target 50/30/20.
// Tanpa framework supaya first load tetap kecil dan tidak ada
// dependensi jaringan.

import { rupiahShort } from './format.js';

// Donat: satu irisan per kategori yang nilainya > 0. Persen ditulis di
// dalam irisan yang cukup lebar (>8%), total di tengah lubang.
export function drawDonut(canvas, slices) {
  const ctx = canvas.getContext('2d');
  const size = canvas.width;
  const cx = size / 2;
  const cy = size / 2;
  const outer = size / 2 - 6;
  const inner = outer * 0.62;
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  ctx.clearRect(0, 0, size, size);
  if (total <= 0) {
    ctx.fillStyle = '#a8a29e';
    ctx.font = '600 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Belum ada data', cx, cy);
    return;
  }
  let angle = -Math.PI / 2;
  for (const slice of slices) {
    if (slice.value <= 0) continue;
    const sweep = (slice.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = slice.color;
    ctx.fill();
    if (sweep > 0.5) {
      const mid = angle + sweep / 2;
      const r = (outer + inner) / 2;
      ctx.fillStyle = '#fff';
      ctx.font = '700 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(Math.round((slice.value / total) * 100) + '%', cx + Math.cos(mid) * r, cy + Math.sin(mid) * r);
    }
    angle += sweep;
  }
  // Lubang tengah + total per bulan.
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#1c1917';
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(rupiahShort(total), cx, cy - 2);
  ctx.fillStyle = '#78716c';
  ctx.font = '500 12px system-ui, sans-serif';
  ctx.fillText('per bulan', cx, cy + 16);
}

// Batang bulanan: tiap bulan dua batang berdampingan — pengeluaran
// (amber) dan tabungan (hijau) — supaya trennya terbaca sekali lirik:
// pengeluaran stabil, tabungan naik di bulan pemasukan naik.
export function drawMonthlyBars(canvas, history) {
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;
  const padLeft = 34;
  const padRight = 6;
  const padTop = 22;
  const padBottom = 22;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const maxValue = 8_000_000;
  const y = (v) => padTop + plotH - (v / maxValue) * plotH;
  ctx.clearRect(0, 0, width, height);

  // Garis grid + label sumbu (0, 2, 4, 6, 8 jt).
  ctx.font = '500 11px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (const v of [0, 2_000_000, 4_000_000, 6_000_000, 8_000_000]) {
    ctx.strokeStyle = '#e7e5e4';
    ctx.beginPath();
    ctx.moveTo(padLeft, y(v));
    ctx.lineTo(width - padRight, y(v));
    ctx.stroke();
    ctx.fillStyle = '#78716c';
    ctx.fillText(v === 0 ? '0' : (v / 1_000_000) + ' jt', padLeft - 6, y(v));
  }

  const n = history.length;
  const groupW = plotW / n;
  const barW = Math.min(22, (groupW - 18) / 2);
  const gap = 3;
  history.forEach((row, i) => {
    const gx = padLeft + i * groupW + (groupW - (barW * 2 + gap)) / 2;
    // Pengeluaran (amber).
    const spentH = (row.spent / maxValue) * plotH;
    ctx.fillStyle = '#ea7a28';
    ctx.fillRect(gx, y(row.spent), barW, spentH);
    // Tabungan (hijau).
    const savedH = (row.saved / maxValue) * plotH;
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(gx + barW + gap, y(row.saved), barW, savedH);
    // Label nilai di atas batang.
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#57534e';
    ctx.fillText((row.spent / 1_000_000).toFixed(1).replace('.', ',') + ' jt', gx + barW / 2, y(row.spent) - 4);
    ctx.fillText((row.saved / 1_000_000).toFixed(1).replace('.', ',') + ' jt', gx + barW + gap + barW / 2, y(row.saved) - 4);
    // Label bulan di bawah.
    ctx.font = '500 12px system-ui, sans-serif';
    ctx.fillStyle = '#57534e';
    ctx.fillText(row.month.replace(' 2026', ''), padLeft + i * groupW + groupW / 2, height - 6);
  });
}

// Penilaian satu baris batang. Target TABUNGAN adalah BATAS MINIMUM
// (semakin besar semakin baik), jadi dinilai terbalik dibanding
// Kebutuhan/Keinginan yang targetnya batas maksimum:
//  - minimum: di bawah target = "▼ … di bawah target" (amber, bukan
//    hijau); mencapai/melebihi target = "✓ mencapai target" (hijau).
//  - maksimum: di atas target = "▲ … di atas target" (merah);
//    dalam target = "✓ dalam target" (hijau).
export function barVerdict(row) {
  const gap = Math.abs(row.actual - row.target).toFixed(1);
  if (row.isMinimum) {
    return row.actual >= row.target
      ? { text: '✓ mencapai target', color: '#15803d' }
      : { text: `▼ ${gap} poin di bawah target`, color: '#b45309' };
  }
  return row.actual > row.target
    ? { text: `▲ ${gap} poin di atas target`, color: '#b91c1c' }
    : { text: '✓ dalam target', color: '#15803d' };
}

// Batang horizontal: tiap baris berisi label, batang abu-abu
// (skala 0–100%), batang aktual berwarna, garis penanda target,
// lalu angka aktual vs target dan statusnya di bawah batang.
export function drawCompareBars(canvas, rows) {
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const rowH = 56;
  const barW = width - 8;
  canvas.height = rows.length * rowH + 8;
  ctx.clearRect(0, 0, width, canvas.height);
  rows.forEach((row, i) => {
    const y = 8 + i * rowH;
    ctx.fillStyle = '#1c1917';
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(row.label, 0, y + 12);
    const targetW = (Math.min(100, row.target) / 100) * barW;
    const actualW = (Math.min(100, row.actual) / 100) * barW;
    ctx.fillStyle = '#e7e5e4';
    ctx.fillRect(0, y + 20, barW, 12);
    ctx.fillStyle = row.color;
    ctx.fillRect(0, y + 20, actualW, 12);
    // Garis vertikal penanda target.
    ctx.fillStyle = '#44403c';
    ctx.fillRect(targetW - 1, y + 17, 2, 18);
    const verdict = barVerdict(row);
    const numbers = row.actual.toFixed(1) + '% aktual · target ' + row.target + '%';
    ctx.font = '500 12px system-ui, sans-serif';
    ctx.fillStyle = '#57534e';
    ctx.fillText(numbers, 0, y + 50);
    ctx.fillStyle = verdict.color;
    // Status mulai setelah angka, bukan di x tetap: angka terpanjang
    // ("100.0% aktual · target 100%") tidak akan menabrak status.
    ctx.fillText(verdict.text, ctx.measureText(numbers).width + 16, y + 50);
  });
}
