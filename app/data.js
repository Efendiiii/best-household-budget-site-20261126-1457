// data.js — the household's data: seed content plus the store that reads and
// writes it in localStorage. All money is integer cents. Categories are shared
// by transactions and budgets so the two views always agree.

export const CATEGORIES = [
  'Groceries', 'Housing', 'Utilities', 'Transport', 'Dining out',
  'Entertainment', 'Health', 'Shopping', 'Kids & school', 'Subscriptions', 'Other',
];

export const CATEGORY_COLORS = {
  'Groceries': '#2e7d5b',
  'Housing': '#2f6f8f',
  'Utilities': '#6a5a9e',
  'Transport': '#b7791f',
  'Dining out': '#b3402e',
  'Entertainment': '#c2703d',
  'Health': '#3d8a6a',
  'Shopping': '#8a5a9e',
  'Kids & school': '#4a7a2e',
  'Subscriptions': '#5a7a8a',
  'Other': '#8a978f',
};

const STORAGE_KEY = 'nestegg-household-v1';

let counter = 1000;
function id(prefix) {
  counter += 1;
  return prefix + '-' + counter + '-' + Date.now().toString(36);
}

function seedTransactions() {
  // November 2026 for the Alvarez household (two adults, two kids).
  const rows = [
    // income
    ['2026-11-01', 'Salary — Maya (nurse, St. Mary Hospital)', 'Other', 485000, 'income'],
    ['2026-11-01', 'Salary — Daniel (teacher, Lincoln High)', 'Other', 392000, 'income'],
    ['2026-11-06', 'Weekend tutoring — Daniel', 'Other', 24000, 'income'],
    ['2026-11-13', 'Freelance design — Maya', 'Other', 18500, 'income'],
    ['2026-11-20', 'Sold kids bikes on marketplace', 'Other', 12000, 'income'],
    // housing & utilities
    ['2026-11-01', 'Mortgage payment', 'Housing', 145000, 'expense'],
    ['2026-11-03', 'Electric bill — City Power', 'Utilities', 13240, 'expense'],
    ['2026-11-03', 'Water bill', 'Utilities', 4860, 'expense'],
    ['2026-11-05', 'Internet — Fiber 500', 'Utilities', 6500, 'expense'],
    ['2026-11-09', 'Home insurance (monthly)', 'Housing', 11800, 'expense'],
    ['2026-11-15', 'Plumber — fixed kitchen tap', 'Housing', 9500, 'expense'],
    // groceries
    ['2026-11-02', 'Weekly shop — GreenMart', 'Groceries', 18765, 'expense'],
    ['2026-11-07', 'Weekly shop — GreenMart', 'Groceries', 16420, 'expense'],
    ['2026-11-08', 'Farmers market', 'Groceries', 4230, 'expense'],
    ['2026-11-14', 'Weekly shop — GreenMart', 'Groceries', 19840, 'expense'],
    ['2026-11-19', 'Weekly shop — GreenMart', 'Groceries', 17255, 'expense'],
    ['2026-11-21', 'Bulk rice & pantry — Costco', 'Groceries', 8640, 'expense'],
    ['2026-11-25', 'Thanksgiving groceries', 'Groceries', 11290, 'expense'],
    // transport
    ['2026-11-04', 'Fuel — Shell', 'Transport', 4820, 'expense'],
    ['2026-11-11', 'Fuel — Shell', 'Transport', 5100, 'expense'],
    ['2026-11-18', 'Fuel — Shell', 'Transport', 4650, 'expense'],
    ['2026-11-24', 'Fuel — Shell', 'Transport', 4980, 'expense'],
    ['2026-11-12', 'Car service — oil & brakes', 'Transport', 21400, 'expense'],
    ['2026-11-16', 'Bus passes — kids', 'Transport', 6000, 'expense'],
    // dining & fun
    ['2026-11-06', 'Pizza night — Tony’s', 'Dining out', 3840, 'expense'],
    ['2026-11-13', 'Lunch with friends — Café Luna', 'Dining out', 2750, 'expense'],
    ['2026-11-20', 'Takeaway — Thai Garden', 'Dining out', 4290, 'expense'],
    ['2026-11-07', 'Cinema — family movie', 'Entertainment', 5200, 'expense'],
    ['2026-11-15', 'Board game — The Settlers', 'Entertainment', 3499, 'expense'],
    // health, kids, shopping, subscriptions
    ['2026-11-10', 'Pharmacy — vitamins', 'Health', 2890, 'expense'],
    ['2026-11-17', 'Dentist check-up — Leo', 'Health', 7500, 'expense'],
    ['2026-11-05', 'School trip — science museum', 'Kids & school', 4500, 'expense'],
    ['2026-11-18', 'New school shoes — Ana', 'Kids & school', 6800, 'expense'],
    ['2026-11-22', 'Winter coats — kids', 'Shopping', 12400, 'expense'],
    ['2026-11-02', 'Streaming — StreamFlix', 'Subscriptions', 1599, 'expense'],
    ['2026-11-02', 'Music — TuneWave', 'Subscriptions', 1099, 'expense'],
    ['2026-11-11', 'Gym — CityFit', 'Subscriptions', 3500, 'expense'],
    ['2026-11-23', 'Gift — Grandma’s birthday', 'Other', 5500, 'expense'],
  ];
  return rows.map(([date, description, category, amount, type], i) => ({
    id: 'seed-tx-' + (i + 1),
    date, description, category, amount, type,
  }));
}

function seed() {
  return {
    household: 'The Alvarez Household',
    members: 'Maya & Daniel, Leo (9) and Ana (7)',
    transactions: seedTransactions(),
    budgets: [
      { category: 'Groceries', limit: 82000 },
      { category: 'Housing', limit: 168000 },
      { category: 'Utilities', limit: 28000 },
      { category: 'Transport', limit: 48000 },
      { category: 'Dining out', limit: 15000 },
      { category: 'Entertainment', limit: 12000 },
      { category: 'Health', limit: 15000 },
      { category: 'Shopping', limit: 15000 },
      { category: 'Kids & school', limit: 15000 },
      { category: 'Subscriptions', limit: 7000 },
      { category: 'Other', limit: 10000 },
    ],
    bills: [
      { id: 'bill-mortgage', name: 'Mortgage — First National Bank', amount: 145000, dueDay: 1, autopay: true, paid: true },
      { id: 'bill-electric', name: 'Electric — City Power', amount: 13240, dueDay: 5, autopay: true, paid: true },
      { id: 'bill-water', name: 'Water — City Water', amount: 4860, dueDay: 5, autopay: false, paid: true },
      { id: 'bill-internet', name: 'Internet — Fiber 500', amount: 6500, dueDay: 10, autopay: true, paid: true },
      { id: 'bill-phone', name: 'Mobile — two lines', amount: 9200, dueDay: 15, autopay: true, paid: false },
      { id: 'bill-insurance', name: 'Home insurance', amount: 11800, dueDay: 20, autopay: false, paid: false },
      { id: 'bill-gym', name: 'Gym — CityFit', amount: 3500, dueDay: 25, autopay: true, paid: false },
      { id: 'bill-stream', name: 'Streaming — StreamFlix', amount: 1599, dueDay: 28, autopay: true, paid: false },
    ],
    goals: [
      { id: 'goal-emergency', name: 'Emergency fund', target: 1200000, saved: 745000, note: '6 months of essentials' },
      { id: 'goal-vacation', name: 'Summer beach trip', target: 240000, saved: 168500, note: 'July 2027 — flights + cabin' },
      { id: 'goal-car', name: 'Next car — down payment', target: 800000, saved: 212000, note: 'Replace the 2014 sedan' },
      { id: 'goal-college', name: 'Kids’ college fund', target: 500000, saved: 96000, note: 'Small monthly top-ups' },
    ],
  };
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions)) return parsed;
    }
  } catch {
    // corrupted storage: fall through to the seed data
  }
  const fresh = seed();
  save(fresh);
  return fresh;
}

function save(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // storage full or unavailable: the page still works for this session
  }
}

export const store = {
  state: load(),

  reset() {
    this.state = seed();
    save(this.state);
  },

  persist() {
    save(this.state);
  },

  addTransaction(tx) {
    const row = { id: id('tx'), ...tx };
    this.state.transactions.push(row);
    this.persist();
    return row;
  },

  updateTransaction(txId, patch) {
    const row = this.state.transactions.find((t) => t.id === txId);
    if (!row) return false;
    Object.assign(row, patch);
    this.persist();
    return true;
  },

  deleteTransaction(txId) {
    const before = this.state.transactions.length;
    this.state.transactions = this.state.transactions.filter((t) => t.id !== txId);
    if (this.state.transactions.length !== before) this.persist();
    return this.state.transactions.length !== before;
  },

  setBudget(category, limitCents) {
    const row = this.state.budgets.find((b) => b.category === category);
    if (row) row.limit = limitCents;
    else this.state.budgets.push({ category, limit: limitCents });
    this.persist();
  },

  addBill(bill) {
    const row = { id: id('bill'), paid: false, autopay: false, ...bill };
    this.state.bills.push(row);
    this.persist();
    return row;
  },

  toggleBillPaid(billId) {
    const row = this.state.bills.find((b) => b.id === billId);
    if (!row) return false;
    row.paid = !row.paid;
    this.persist();
    return true;
  },

  deleteBill(billId) {
    const before = this.state.bills.length;
    this.state.bills = this.state.bills.filter((b) => b.id !== billId);
    if (this.state.bills.length !== before) this.persist();
    return this.state.bills.length !== before;
  },

  addToGoal(goalId, cents) {
    const row = this.state.goals.find((g) => g.id === goalId);
    if (!row) return false;
    row.saved = Math.max(0, row.saved + cents);
    this.persist();
    return true;
  },

  addGoal(goal) {
    const row = { id: id('goal'), saved: 0, ...goal };
    this.state.goals.push(row);
    this.persist();
    return row;
  },

  deleteGoal(goalId) {
    const before = this.state.goals.length;
    this.state.goals = this.state.goals.filter((g) => g.id !== goalId);
    if (this.state.goals.length !== before) this.persist();
    return this.state.goals.length !== before;
  },
};

// --- Derived numbers -------------------------------------------------------

export function monthTransactions(state, month) {
  return state.transactions.filter((t) => t.date.slice(0, 7) === month);
}

export function monthTotals(state, month) {
  const txs = monthTransactions(state, month);
  let income = 0;
  let spent = 0;
  for (const t of txs) {
    if (t.type === 'income') income += t.amount;
    else spent += t.amount;
  }
  return { income, spent, left: income - spent, count: txs.length };
}

export function spendingByCategory(state, month) {
  const totals = {};
  for (const t of monthTransactions(state, month)) {
    if (t.type !== 'expense') continue;
    totals[t.category] = (totals[t.category] || 0) + t.amount;
  }
  return totals;
}

export function budgetStatus(state, month) {
  const spent = spendingByCategory(state, month);
  return state.budgets
    .map((b) => ({ category: b.category, limit: b.limit, spent: spent[b.category] || 0 }))
    .sort((a, b) => b.spent - a.spent);
}

export function availableMonths(state) {
  const keys = new Set(state.transactions.map((t) => t.date.slice(0, 7)));
  return [...keys].sort().reverse();
}
