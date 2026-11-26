// Nest Egg app: hash router + wiring for the month picker, filters and forms.
import { loadStore, saveStore, monthName } from './data.js';
import { renderDashboard, renderTransactions, renderBudgets, renderGoals, renderReports } from './views.js';

const store = loadStore();
let currentMonth = '2026-11';
const filter = { cat: '', type: '' };

const view = document.getElementById('view');
const monthSelect = document.getElementById('monthSelect');

function availableMonths() {
  const set = new Set(store.months.map((m) => m.month));
  for (const t of store.transactions) set.add(t.date.slice(0, 7));
  set.add('2026-11');
  return [...set].sort();
}

function fillMonthSelect() {
  monthSelect.innerHTML = availableMonths()
    .map((m) => `<option value="${m}"${m === currentMonth ? ' selected' : ''}>${monthName(m)}</option>`)
    .join('');
}

function route() {
  const hash = location.hash || '#/dashboard';
  const name = hash.replace(/^#\//, '').split('?')[0] || 'dashboard';
  document.querySelectorAll('.mainnav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === name);
  });
  if (name === 'transactions') view.innerHTML = renderTransactions(store, currentMonth, filter);
  else if (name === 'budgets') view.innerHTML = renderBudgets(store, currentMonth);
  else if (name === 'goals') view.innerHTML = renderGoals(store);
  else if (name === 'reports') view.innerHTML = renderReports(store, currentMonth);
  else view.innerHTML = renderDashboard(store, currentMonth);
  wirePage(name);
}

function wirePage(name) {
  if (name === 'transactions') {
    const fCat = document.getElementById('fCat');
    const fType = document.getElementById('fType');
    if (fCat) fCat.addEventListener('change', () => { filter.cat = fCat.value; route(); });
    if (fType) fType.addEventListener('change', () => { filter.type = fType.value; route(); });
    const form = document.getElementById('addTx');
    if (form) form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const type = fd.get('type');
      const amount = Math.abs(Number(fd.get('amount')));
      store.transactions.push({
        id: `t${Date.now()}`,
        date: fd.get('date'),
        desc: String(fd.get('desc')).trim(),
        amount: type === 'income' ? amount : -amount,
        type,
        category: fd.get('category'),
      });
      saveStore(store);
      route();
    });
  }
  if (name === 'goals') {
    view.querySelectorAll('[data-goal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const goal = store.goals.find((g) => g.id === btn.dataset.goal);
        if (!goal) return;
        goal.saved = Math.min(goal.target, goal.saved + Number(btn.dataset.add));
        saveStore(store);
        route();
      });
    });
  }
  view.querySelectorAll('[data-del]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.transactions = store.transactions.filter((t) => t.id !== btn.dataset.del);
      saveStore(store);
      route();
    });
  });
}

monthSelect.addEventListener('change', () => {
  currentMonth = monthSelect.value;
  fillMonthSelect();
  route();
});

fillMonthSelect();
window.addEventListener('hashchange', route);
route();
