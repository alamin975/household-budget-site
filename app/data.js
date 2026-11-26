// Nest Egg seed data + store: the household's money, kept in this browser only.
export const CATEGORIES = [
  'Housing', 'Groceries', 'Transport', 'Utilities',
  'Dining', 'Entertainment', 'Health', 'Savings', 'Other',
];

const SEED_TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', desc: 'Monthly salary — Ayesha', amount: 4800, type: 'income', category: 'Other' },
  { id: 't02', date: '2026-11-02', desc: 'Rent — 2-bed flat', amount: -1450, type: 'expense', category: 'Housing' },
  { id: 't03', date: '2026-11-03', desc: 'Weekly groceries — FreshMart', amount: -186, type: 'expense', category: 'Groceries' },
  { id: 't04', date: '2026-11-04', desc: 'Bus + metro passes', amount: -92, type: 'expense', category: 'Transport' },
  { id: 't05', date: '2026-11-05', desc: 'Electricity bill', amount: -118, type: 'expense', category: 'Utilities' },
  { id: 't06', date: '2026-11-06', desc: 'Freelance design work', amount: 400, type: 'income', category: 'Other' },
  { id: 't07', date: '2026-11-07', desc: 'Family dinner out', amount: -74, type: 'expense', category: 'Dining' },
  { id: 't08', date: '2026-11-08', desc: 'Pharmacy — vitamins', amount: -43, type: 'expense', category: 'Health' },
  { id: 't09', date: '2026-11-09', desc: 'Weekly groceries — FreshMart', amount: -172, type: 'expense', category: 'Groceries' },
  { id: 't10', date: '2026-11-10', desc: 'Internet + mobile', amount: -86, type: 'expense', category: 'Utilities' },
  { id: 't11', date: '2026-11-11', desc: 'Cinema night — two tickets', amount: -38, type: 'expense', category: 'Entertainment' },
  { id: 't12', date: '2026-11-12', desc: 'Fuel — family car', amount: -64, type: 'expense', category: 'Transport' },
  { id: 't13', date: '2026-11-14', desc: 'Weekly groceries — FreshMart', amount: -198, type: 'expense', category: 'Groceries' },
  { id: 't14', date: '2026-11-15', desc: 'Transfer to emergency fund', amount: -300, type: 'expense', category: 'Savings' },
  { id: 't15', date: '2026-11-16', desc: 'Lunch with colleagues', amount: -29, type: 'expense', category: 'Dining' },
  { id: 't16', date: '2026-11-17', desc: 'Dentist check-up — Rahim', amount: -120, type: 'expense', category: 'Health' },
  { id: 't17', date: '2026-11-18', desc: 'Weekly groceries — FreshMart', amount: -164, type: 'expense', category: 'Groceries' },
  { id: 't18', date: '2026-11-19', desc: 'Streaming subscriptions', amount: -24, type: 'expense', category: 'Entertainment' },
  { id: 't19', date: '2026-11-20', desc: 'Water bill', amount: -47, type: 'expense', category: 'Utilities' },
  { id: 't20', date: '2026-11-21', desc: 'Birthday gift — mum', amount: -55, type: 'expense', category: 'Other' },
  { id: 't21', date: '2026-11-22', desc: 'Weekly groceries — FreshMart', amount: -181, type: 'expense', category: 'Groceries' },
  { id: 't22', date: '2026-11-23', desc: 'Takeaway — Friday night', amount: -41, type: 'expense', category: 'Dining' },
  { id: 't23', date: '2026-11-24', desc: 'School supplies — kids', amount: -67, type: 'expense', category: 'Other' },
  { id: 't24', date: '2026-11-25', desc: 'Car service — oil + filter', amount: -210, type: 'expense', category: 'Transport' },
];

const SEED_BUDGETS = [
  { category: 'Housing', limit: 1500 },
  { category: 'Groceries', limit: 850 },
  { category: 'Transport', limit: 420 },
  { category: 'Utilities', limit: 300 },
  { category: 'Dining', limit: 180 },
  { category: 'Entertainment', limit: 120 },
  { category: 'Health', limit: 200 },
  { category: 'Other', limit: 150 },
];

const SEED_GOALS = [
  { id: 'g1', emoji: '🛟', name: 'Emergency fund', target: 8000, saved: 5200, note: 'Six months of essentials, for peace of mind.' },
  { id: 'g2', emoji: '🏖️', name: 'Family holiday — Cox’s Bazar', target: 1500, saved: 1120, note: 'Sea, sand and five days off work.' },
  { id: 'g3', emoji: '💻', name: 'New laptop for Ayesha', target: 1800, saved: 940, note: 'The old one dies every second Tuesday.' },
];

const SEED_MONTHS = [
  { month: '2026-06', income: 5100, expenses: 3620 },
  { month: '2026-07', income: 5150, expenses: 3890 },
  { month: '2026-08', income: 5200, expenses: 3710 },
  { month: '2026-09', income: 5200, expenses: 4050 },
  { month: '2026-10', income: 5200, expenses: 3780 },
];

const KEY = 'nestegg-v1';

function seed() {
  return {
    transactions: SEED_TRANSACTIONS,
    budgets: SEED_BUDGETS,
    goals: SEED_GOALS,
    months: SEED_MONTHS,
  };
}

export function loadStore() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return seed();
    const data = JSON.parse(raw);
    if (!Array.isArray(data.transactions) || !Array.isArray(data.budgets)) return seed();
    return data;
  } catch {
    return seed();
  }
}

export function saveStore(data) {
  localStorage.setItem(KEY, JSON.stringify(data));
}

export function money(n) {
  const sign = n < 0 ? '−' : '';
  return `${sign}$${Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function monthName(ym) {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function monthTx(data, ym) {
  return data.transactions.filter((t) => t.date.startsWith(ym));
}

export function monthTotals(data, ym) {
  let income = 0;
  let expenses = 0;
  for (const t of monthTx(data, ym)) {
    if (t.type === 'income') income += t.amount;
    else expenses += -t.amount;
  }
  return { income, expenses, balance: income - expenses };
}

export function categorySpend(data, ym) {
  const out = {};
  for (const t of monthTx(data, ym)) {
    if (t.type !== 'expense') continue;
    out[t.category] = (out[t.category] ?? 0) + -t.amount;
  }
  return out;
}
