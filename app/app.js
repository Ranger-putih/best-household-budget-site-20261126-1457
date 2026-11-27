// BudgetKu v3 — aplikasi: state, routing hash, dan semua kontrol.
// Satu tugas: menghubungkan tampilan (views.js) dengan data (data.js).
// State disimpan di localStorage peramban; tidak ada yang dikirim keluar.

import { INCOME_ROWS, EXPENSE_ROWS, GOALS, HISTORY, CATEGORIES } from './data.js';
import { budgetSummary, split503020, pct } from './format.js';
import { drawDonut, drawMonthlyBars, drawCompareBars } from './charts.js';
import { dashboardView, calculatorView, guideView, savingsView, historyView, tipsView } from './views.js';

const STORE_KEY = 'budgetku-state-v1';

// Id dibuat di sini (bukan di data.js) supaya baris contoh dan baris
// pengguna diperlakukan sama saat dihapus.
let uidCounter = 0;
const makeId = (prefix) => `${prefix}-${Date.now().toString(36)}-${(uidCounter += 1)}`;

const freshState = () => ({
  income: INCOME_ROWS.map((item) => ({ ...item, id: makeId('inc') })),
  expenses: EXPENSE_ROWS.map((item) => ({ ...item, id: makeId('exp') })),
  goals: GOALS.map((item) => ({ ...item })),
  history: HISTORY.map((item) => ({ ...item })),
});

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return freshState();
    const saved = JSON.parse(raw);
    if (!Array.isArray(saved.income) || !Array.isArray(saved.expenses)) return freshState();
    return { ...freshState(), ...saved };
  } catch {
    return freshState();
  }
}

let state = loadState();

function saveState() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    // Penyimpanan penuh atau diblokir: aplikasi tetap jalan di memori.
  }
}

const app = document.getElementById('app');
const navLinks = Array.from(document.querySelectorAll('nav a'));

const VIEWS = {
  '/kalkulator': calculatorView,
  '/panduan': guideView,
  '/tabungan': savingsView,
  '/riwayat': historyView,
  '/tips': tipsView,
};

function route() {
  const hash = location.hash || '#/';
  const path = hash.replace(/^#/, '') || '/';
  const view = VIEWS[path] || dashboardView;
  app.innerHTML = view(state);
  navLinks.forEach((link) => {
    const target = link.getAttribute('href').replace(/^#/, '') || '/';
    const active = target === path || (target === '/' && path === '/');
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  window.scrollTo(0, 0);
  wirePage(path);
}

function drawDashboard() {
  const monthly = document.getElementById('monthly');
  if (monthly) drawMonthlyBars(monthly, state.history);
  const donut = document.getElementById('donut');
  if (donut) {
    const byCat = {};
    CATEGORIES.forEach((cat) => { byCat[cat.id] = 0; });
    state.expenses.forEach((item) => { byCat[item.category] += Number(item.amount) || 0; });
    drawDonut(donut, CATEGORIES.map((cat) => ({ value: byCat[cat.id], color: cat.color })));
  }
  const compare = document.getElementById('compare');
  if (compare) {
    const s = budgetSummary(state.income, state.expenses);
    const split = split503020(state.expenses, CATEGORIES);
    // isMinimum: target Tabungan adalah BATAS MINIMUM (20% ke atas
    // itu baik), bukan maksimum seperti Kebutuhan/Keinginan.
    // charts.js menilai baris ini terbalik: di bawah target = belum
    // mencapai target, di atas target = mencapai target (hijau).
    const bar = (label, actual, target, color, isMinimum = false) => ({
      label, actual, target, color, isMinimum,
    });
    drawCompareBars(compare, [
      bar('Kebutuhan', pct(split.needs, s.totalIncome), 50, '#0f766e'),
      bar('Keinginan', pct(split.wants, s.totalIncome), 30, '#ea7a28'),
      bar('Tabungan', pct(split.savings, s.totalIncome), 20, '#16a34a', true),
    ]);
  }
}

function wireCalculator() {
  const incomeForm = document.getElementById('income-form');
  incomeForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(incomeForm);
    const label = String(data.get('label')).trim();
    const amount = Number(data.get('amount'));
    if (!label || !(amount > 0)) return;
    state.income.push({ id: makeId('inc'), label, amount });
    saveState();
    route();
  });
  const expenseForm = document.getElementById('expense-form');
  expenseForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(expenseForm);
    const label = String(data.get('label')).trim();
    const amount = Number(data.get('amount'));
    if (!label || !(amount > 0)) return;
    state.expenses.push({
      id: makeId('exp'),
      category: String(data.get('category')),
      label,
      amount,
    });
    saveState();
    route();
  });
  // Hapus baris lewat delegasi (didaftarkan sekali di bawah, bukan di sini,
  // supaya kunjungan ulang ke Kalkulator tidak menumpuk listener).
  document.getElementById('reset-sample').addEventListener('click', () => {
    state = freshState();
    saveState();
    route();
  });
  document.getElementById('clear-all').addEventListener('click', () => {
    state.income = [];
    state.expenses = [];
    saveState();
    route();
  });
}

function wireSavings() {
  const goalForm = document.getElementById('goal-form');
  goalForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(goalForm);
    const goal = state.goals.find((g) => g.id === String(data.get('goal')));
    const amount = Number(data.get('amount')) || 0;
    if (goal && amount > 0) goal.saved += amount;
    saveState();
    route();
  });
}

function wirePage(path) {
  if (path === '/') drawDashboard();
  else if (path === '/kalkulator') wireCalculator();
  else if (path === '/tabungan') wireSavings();
}

window.addEventListener('hashchange', route);

// Satu listener delegasi untuk semua tombol Hapus di Kalkulator.
// Didaftarkan sekali di sini: wadah #app tidak pernah diganti, hanya
// isinya, jadi listener ini tetap hidup di semua halaman.
app.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-del-income], [data-del-expense]');
  if (!btn) return;
  if (btn.dataset.delIncome) {
    state.income = state.income.filter((item) => item.id !== btn.dataset.delIncome);
  } else {
    state.expenses = state.expenses.filter((item) => item.id !== btn.dataset.delExpense);
  }
  saveState();
  route();
});

route();
