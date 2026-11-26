// Nest Egg views: one render function per section, all fed by the store in data.js.
import { CATEGORIES, money, monthName, monthTx, monthTotals, categorySpend } from './data.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function summaryCards(data, ym) {
  const { income, expenses, balance } = monthTotals(data, ym);
  const rate = income > 0 ? Math.round(((income - expenses) / income) * 100) : 0;
  return `<section class="cards">
    <div class="card good"><div class="label">Income</div><div class="big">${money(income)}</div><div class="sub">${monthName(ym)}</div></div>
    <div class="card bad"><div class="label">Expenses</div><div class="big">${money(expenses)}</div><div class="sub">${monthTx(data, ym).filter((t) => t.type === 'expense').length} payments</div></div>
    <div class="card ${balance >= 0 ? 'good' : 'bad'}"><div class="label">Left over</div><div class="big">${money(balance)}</div><div class="sub">${rate}% saved this month</div></div>
    <div class="card"><div class="label">Savings rate</div><div class="big">${rate}%</div><div class="sub">Goal: 25% every month</div></div>
  </section>`;
}

function categoryBars(data, ym) {
  const spend = categorySpend(data, ym);
  const rows = data.budgets
    .map((b) => ({ ...b, spent: spend[b.category] ?? 0 }))
    .sort((a, b) => b.spent - a.spent);
  const max = Math.max(1, ...rows.map((r) => r.spent));
  return rows.map((r) => {
    const pct = Math.min(100, Math.round((r.spent / max) * 100));
    const cls = r.spent > r.limit ? 'red' : r.spent > r.limit * 0.85 ? 'amber' : 'green';
    return `<div class="bar-row"><span class="name">${esc(r.category)}</span>
      <div class="bar-track"><div class="bar-fill ${cls}" style="width:${pct}%"></div></div>
      <span class="amt">${money(r.spent)}</span></div>`;
  }).join('');
}

function txTable(rows, withDelete) {
  if (rows.length === 0) return '<p class="empty">Nothing here yet — add your first entry below.</p>';
  const body = rows.map((t) => `<tr>
    <td>${esc(t.date)}</td><td>${esc(t.desc)}</td>
    <td><span class="badge ${t.type === 'income' ? 'green' : 'blue'}">${esc(t.category)}</span></td>
    <td class="num ${t.type === 'income' ? 'pos' : 'neg'}">${money(t.amount)}</td>
    ${withDelete ? `<td><button class="danger" data-del="${t.id}">Delete</button></td>` : ''}
  </tr>`).join('');
  return `<table><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th>${withDelete ? '<th></th>' : ''}</tr></thead><tbody>${body}</tbody></table>`;
}

export function renderDashboard(data, ym) {
  const recent = [...monthTx(data, ym)].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const { income, expenses } = monthTotals(data, ym);
  const over = data.budgets.filter((b) => (categorySpend(data, ym)[b.category] ?? 0) > b.limit);
  return `${summaryCards(data, ym)}
  ${over.length ? `<div class="tip"><strong>Heads up:</strong> ${over.map((b) => esc(b.category)).join(', ')} ${over.length > 1 ? 'are' : 'is'} over budget this month. Small trims there free up the most money.</div>` : ''}
  <div class="grid2">
    <section class="panel"><h2>Where the money went</h2>${categoryBars(data, ym)}</section>
    <section class="panel"><h2>Recent transactions</h2>${txTable(recent, false)}
      <p style="margin-top:12px"><a href="#/transactions">See all transactions →</a></p></section>
  </div>
  <section class="panel"><h2>Income vs expenses — last 6 months</h2>${monthChart(data, ym)}</section>`;
}

function monthChart(data, ym) {
  const months = [...data.months, { month: ym, ...monthTotals(data, ym) }].slice(-6);
  const max = Math.max(1, ...months.flatMap((m) => [m.income, m.expenses]));
  const cols = months.map((m) => `<div class="col"><div class="v">${money(m.income).replace('.00', '')}</div>
    <div class="c" style="height:${Math.round((m.income / max) * 120)}px"></div>
    <div class="v neg">${money(m.expenses).replace('.00', '')}</div>
    <div class="c exp" style="height:${Math.round((m.expenses / max) * 120)}px"></div>
    <div class="m">${esc(m.month.slice(5))}/${esc(m.month.slice(2, 4))}</div></div>`).join('');
  return `<div class="chart">${cols}</div>
  <p class="legend"><span><i class="dot blue"></i>Income</span><span><i class="dot red"></i>Expenses</span></p>`;
}

export function renderTransactions(data, ym, filter) {
  let rows = [...monthTx(data, ym)].sort((a, b) => b.date.localeCompare(a.date));
  if (filter.cat) rows = rows.filter((t) => t.category === filter.cat);
  if (filter.type) rows = rows.filter((t) => t.type === filter.type);
  const opts = CATEGORIES.map((c) => `<option value="${c}"${filter.cat === c ? ' selected' : ''}>${c}</option>`).join('');
  return `<section class="panel"><h2>Transactions — ${monthName(ym)}</h2>
  <div class="filters">
    <label>Category <select id="fCat"><option value="">All</option>${opts}</select></label>
    <label>Type <select id="fType"><option value="">All</option>
      <option value="income"${filter.type === 'income' ? ' selected' : ''}>Income</option>
      <option value="expense"${filter.type === 'expense' ? ' selected' : ''}>Expenses</option></select></label>
    <span class="sub">${rows.length} shown</span>
  </div>
  ${txTable(rows, true)}
  <form class="add-form" id="addTx">
    <label>Description <input name="desc" required maxlength="80" placeholder="e.g. Weekly groceries"></label>
    <label>Amount ($) <input name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></label>
    <label>Type <select name="type"><option value="expense">Expense</option><option value="income">Income</option></select></label>
    <label>Category <select name="category">${CATEGORIES.map((c) => `<option>${c}</option>`).join('')}</select></label>
    <label>Date <input name="date" type="date" value="2026-11-26" required></label>
    <button type="submit">Add transaction</button>
  </form></section>`;
}

export function renderBudgets(data, ym) {
  const spend = categorySpend(data, ym);
  const rows = data.budgets.map((b) => {
    const spent = spend[b.category] ?? 0;
    const pct = Math.min(100, Math.round((spent / b.limit) * 100));
    const left = b.limit - spent;
    const cls = spent > b.limit ? 'red' : spent > b.limit * 0.85 ? 'amber' : 'green';
    const badge = spent > b.limit
      ? '<span class="badge red">Over budget</span>'
      : spent > b.limit * 0.85 ? '<span class="badge amber">Almost there</span>'
      : '<span class="badge green">On track</span>';
    return `<div class="card"><h3>${esc(b.category)} ${badge}</h3>
      <div class="big">${money(spent)} <span class="sub">of ${money(b.limit)}</span></div>
      <div class="bar-track" style="margin:10px 0"><div class="bar-fill ${cls}" style="width:${pct}%"></div></div>
      <p class="sub">${left >= 0 ? `${money(left)} left to spend` : `${money(-left)} over the limit`}</p></div>`;
  }).join('');
  const totalLimit = data.budgets.reduce((s, b) => s + b.limit, 0);
  const totalSpent = Object.values(spend).reduce((s, v) => s + v, 0);
  return `<section class="panel"><h2>Budgets — ${monthName(ym)}</h2>
    <p>Planned <strong>${money(totalLimit)}</strong> across ${data.budgets.length} categories · spent <strong>${money(totalSpent)}</strong> so far.</p>
    <div class="grid2" style="grid-template-columns:1fr 1fr">${rows}</div></section>`;
}

export function renderGoals(data) {
  const cards = data.goals.map((g) => {
    const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
    return `<div class="goal"><div class="emoji">${esc(g.emoji)}</div>
      <h3>${esc(g.name)}</h3><p>${esc(g.note)}</p>
      <div class="big">${money(g.saved)} <span class="sub">of ${money(g.target)}</span></div>
      <div class="bar-track" style="margin:10px 0"><div class="bar-fill blue" style="width:${pct}%"></div></div>
      <p class="remaining">${pct}% there — ${money(g.target - g.saved)} to go</p>
      <button class="small" data-goal="${g.id}" data-add="50">Add $50</button></div>`;
  }).join('');
  return `<section class="panel"><h2>Savings goals</h2>
    <p>Small, steady transfers beat grand plans. Tap “Add $50” to move money into a goal.</p>
    <div class="goal-grid">${cards}</div></section>`;
}

export function renderReports(data, ym) {
  const months = [...data.months, { month: ym, ...monthTotals(data, ym) }].slice(-6);
  const rows = [...months].reverse().map((m) => `<tr>
    <td>${monthName(m.month)}</td><td class="num pos">${money(m.income)}</td>
    <td class="num neg">${money(m.expenses)}</td><td class="num"><strong>${money(m.income - m.expenses)}</strong></td>
    <td class="num">${m.income > 0 ? Math.round(((m.income - m.expenses) / m.income) * 100) : 0}%</td></tr>`).join('');
  const spend = categorySpend(data, ym);
  const top = Object.entries(spend).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const total = Object.values(spend).reduce((s, v) => s + v, 0) || 1;
  const topRows = top.map(([cat, v]) => `<div class="bar-row"><span class="name">${esc(cat)}</span>
    <div class="bar-track"><div class="bar-fill amber" style="width:${Math.round((v / total) * 100)}%"></div></div>
    <span class="amt">${money(v)}</span></div>`).join('');
  return `<div class="grid2">
    <section class="panel"><h2>Monthly report</h2>
      <table><thead><tr><th>Month</th><th class="num">Income</th><th class="num">Expenses</th><th class="num">Saved</th><th class="num">Rate</th></tr></thead><tbody>${rows}</tbody></table></section>
    <section class="panel"><h2>Top spending — ${monthName(ym)}</h2>${topRows}
      <p class="sub" style="margin-top:12px">Groceries lead most months in this household — the weekly shop is where a plan pays off first.</p></section>
  </div>`;
}
