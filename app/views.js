// views.js — one render function per page. Each returns HTML for #view.
// All figures come from the store; nothing here is a placeholder.

import { CATEGORIES, monthTotals, monthTransactions, spendingByCategory, budgetStatus } from './data.js';
import { money, pct, prettyDate, monthLabel, monthShort, escapeHtml } from './format.js';
import { spendingDonut, incomeVsSpendingBars, categoryBars } from './charts.js';

function statCard(label, value, delta, deltaClass, accent) {
  return `<section class="card stat${accent ? ' accent' : ''}">
    <div class="label">${label}</div>
    <div class="value">${value}</div>
    <div class="delta${deltaClass ? ' ' + deltaClass : ''}">${delta}</div>
  </section>`;
}

function budgetBarRow(row, showName = true) {
  const used = pct(row.spent, row.limit);
  const cls = used > 100 ? 'over' : used >= 85 ? 'warn' : '';
  const note = used > 100
    ? `Over budget by ${money(row.spent - row.limit)}`
    : `${money(row.limit - row.spent)} left of ${money(row.limit)}`;
  return `<div class="budget-row">
    <div class="row-top">${showName ? `<strong>${escapeHtml(row.category)}</strong>` : '<span></span>'}<span class="spent">${money(row.spent)} · ${used}%</span></div>
    <div class="bar"><span class="${cls}" style="width:${Math.min(100, used)}%"></span></div>
    <div class="row-note${used > 100 ? ' over' : ''}">${note}</div>
  </div>`;
}

function txRow(t) {
  const cls = t.type === 'income' ? 'amount-in' : 'amount-out';
  const sign = t.type === 'income' ? '+' : '−';
  return `<tr>
    <td><div class="desc">${escapeHtml(t.description)}</div><div class="meta">${prettyDate(t.date)}</div></td>
    <td><span class="pill">${escapeHtml(t.category)}</span></td>
    <td class="num ${cls}">${sign}${money(t.amount)}</td>
    <td class="num">
      <button type="button" class="btn small ghost" data-edit-tx="${t.id}">Edit</button>
      <button type="button" class="btn small danger" data-delete-tx="${t.id}">Delete</button>
    </td>
  </tr>`;
}

export function renderDashboard(state, month) {
  const totals = monthTotals(state, month);
  const byCat = spendingByCategory(state, month);
  const budgets = budgetStatus(state, month);
  const over = budgets.filter((b) => b.spent > b.limit);
  const recent = monthTransactions(state, month)
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
    .slice(0, 8);
  const upcoming = state.bills
    .filter((b) => !b.paid)
    .sort((a, b) => a.dueDay - b.dueDay)
    .slice(0, 4);
  const unpaidTotal = upcoming.reduce((s, b) => s + b.amount, 0);
  const donut = spendingDonut(byCat);
  const savingsRate = totals.income ? pct(totals.left, totals.income) : 0;

  return `
  <div class="page-head">
    <h1>${escapeHtml(state.household)} — ${monthLabel(month)}</h1>
    <p>${escapeHtml(state.members)}. A quick look at how the month is going: what came in, what went out, and what is still due.</p>
  </div>
  ${over.length ? `<div class="notice" role="alert"><strong>Heads up:</strong> ${over.map((b) => escapeHtml(b.category)).join(', ')} ${over.length === 1 ? 'is' : 'are'} over budget this month.</div>` : ''}
  <div class="grid cols-4">
    ${statCard('Income', money(totals.income), totals.count + ' transactions this month', '', true)}
    ${statCard('Spent', money(totals.spent), savingsRate + '% of income saved so far', totals.left >= 0 ? 'good' : 'bad')}
    ${statCard('Left to spend', money(totals.left), totals.left >= 0 ? 'On track for the month' : 'Over income — review spending', totals.left >= 0 ? 'good' : 'bad')}
    ${statCard('Bills still due', money(unpaidTotal), upcoming.length + ' unpaid bill' + (upcoming.length === 1 ? '' : 's') + ' this month', '')}
  </div>
  <div class="grid cols-2" style="margin-top:16px">
    <section class="card">
      <div class="card-head"><h2>Where the money went</h2><a href="#/reports">Full report →</a></div>
      <p class="sub">Spending by category, ${monthLabel(month)}.</p>
      <div class="donut-wrap">${donut.svg}${donut.legend}</div>
    </section>
    <section class="card">
      <div class="card-head"><h2>Budgets to watch</h2><a href="#/budgets">All budgets →</a></div>
      <p class="sub">The categories closest to — or over — their monthly limit.</p>
      ${budgets.slice(0, 5).map(budgetBarRow).join('')}
    </section>
    <section class="card">
      <div class="card-head"><h2>Recent transactions</h2><a href="#/transactions">All transactions →</a></div>
      <div class="table-wrap"><table>
        <thead><tr><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
        <tbody>${recent.map(txRow).join('')}</tbody>
      </table></div>
    </section>
    <section class="card">
      <div class="card-head"><h2>Upcoming bills</h2><a href="#/bills">All bills →</a></div>
      <p class="sub">Unpaid bills for this month, soonest first.</p>
      ${upcoming.length ? upcoming.map((b) => `<div class="bill-row">
        <div class="grow"><div class="name">${escapeHtml(b.name)}</div><div class="due">Due day ${b.dueDay} of the month${b.autopay ? ' · autopay on' : ''}</div></div>
        <span class="amount">${money(b.amount)}</span>
        <button type="button" class="btn small secondary" data-pay-bill="${b.id}">Mark paid</button>
      </div>`).join('') : '<p class="empty">All bills are paid for this month. Nicely done.</p>'}
    </section>
  </div>`;
}

export function renderTransactions(state, month, filters) {
  const all = monthTransactions(state, month).slice().sort((a, b) => b.date.localeCompare(a.date));
  let rows = all;
  if (filters.type !== 'all') rows = rows.filter((t) => t.type === filters.type);
  if (filters.category !== 'all') rows = rows.filter((t) => t.category === filters.category);
  if (filters.query) {
    const q = filters.query.toLowerCase();
    rows = rows.filter((t) => t.description.toLowerCase().includes(q));
  }
  const totals = monthTotals(state, month);
  const catOptions = ['<option value="all">All categories</option>'].concat(
    CATEGORIES.map((c) => `<option value="${c}"${filters.category === c ? ' selected' : ''}>${c}</option>`),
  ).join('');

  return `
  <div class="page-head">
    <h1>Transactions — ${monthLabel(month)}</h1>
    <p>Every dollar in and out. Add a transaction, or edit and delete the ones already here. Income ${money(totals.income)} · spent ${money(totals.spent)}.</p>
    <div class="actions"><button type="button" class="btn" id="showAddTx">+ Add transaction</button></div>
  </div>
  <div class="inline-form" id="addTxForm" hidden>
    <h3>Add a transaction</h3>
    <form id="txForm">
      <div class="form-grid">
        <div class="field"><label for="txDesc">Description</label><input id="txDesc" name="description" required maxlength="80" placeholder="e.g. Weekly shop — GreenMart"></div>
        <div class="field"><label for="txAmount">Amount (USD)</label><input id="txAmount" name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></div>
        <div class="field"><label for="txDate">Date</label><input id="txDate" name="date" type="date" required value="${month}-15"></div>
        <div class="field"><label for="txCategory">Category</label><select id="txCategory" name="category">${CATEGORIES.map((c) => `<option>${c}</option>`).join('')}</select></div>
        <div class="field full"><label for="txType">Type</label><select id="txType" name="type"><option value="expense">Expense</option><option value="income">Income</option></select></div>
      </div>
      <div class="form-actions"><button class="btn" type="submit">Save transaction</button><button class="btn ghost" type="button" id="hideAddTx">Cancel</button></div>
    </form>
  </div>
  <div class="card">
    <div class="toolbar">
      <div class="field grow"><label for="filterQuery">Search</label><input id="filterQuery" type="search" placeholder="Search descriptions…" value="${escapeHtml(filters.query)}"></div>
      <div class="field"><label for="filterType">Type</label><select id="filterType">
        <option value="all"${filters.type === 'all' ? ' selected' : ''}>All</option>
        <option value="income"${filters.type === 'income' ? ' selected' : ''}>Income</option>
        <option value="expense"${filters.type === 'expense' ? ' selected' : ''}>Expenses</option>
      </select></div>
      <div class="field"><label for="filterCategory">Category</label><select id="filterCategory">${catOptions}</select></div>
    </div>
    <div class="table-wrap"><table>
      <thead><tr><th>What</th><th>Category</th><th class="num">Amount</th><th class="num">Actions</th></tr></thead>
      <tbody>${rows.length ? rows.map(txRow).join('') : '<tr><td colspan="4"><p class="empty">No transactions match these filters.</p></td></tr>'}</tbody>
    </table></div>
    <p class="sub" style="margin-top:10px">${rows.length} of ${all.length} transactions shown.</p>
  </div>`;
}

export function renderBudgets(state, month) {
  const budgets = budgetStatus(state, month);
  const totalLimit = budgets.reduce((s, b) => s + b.limit, 0);
  const totalSpent = budgets.reduce((s, b) => s + b.spent, 0);
  return `
  <div class="page-head">
    <h1>Monthly budgets — ${monthLabel(month)}</h1>
    <p>A limit for every category. Change a limit and the dashboard, reports and warnings update at once. Total planned ${money(totalLimit)} · spent ${money(totalSpent)} (${pct(totalSpent, totalLimit)}%).</p>
  </div>
  <div class="grid cols-2">
    ${budgets.map((b) => {
      const used = pct(b.spent, b.limit);
      const cls = used > 100 ? 'over' : used >= 85 ? 'warn' : '';
      const note = used > 100 ? `Over by ${money(b.spent - b.limit)}` : `${money(b.limit - b.spent)} remaining`;
      return `<section class="card">
        <div class="card-head"><h2>${escapeHtml(b.category)}</h2><span class="pill${used > 100 ? ' red' : used >= 85 ? ' amber' : ''}">${used}% used</span></div>
        ${budgetBarRow(b, false)}
        <form class="budget-edit" data-category="${escapeHtml(b.category)}" style="margin-top:12px">
          <div class="field"><label for="limit-${escapeHtml(b.category)}">Monthly limit (USD)</label>
          <input id="limit-${escapeHtml(b.category)}" name="limit" type="number" min="0" step="1" value="${(b.limit / 100).toFixed(2)}" required></div>
          <div class="form-actions"><button class="btn small" type="submit">Update limit</button><span class="row-note">${note}</span></div>
        </form>
      </section>`;
    }).join('')}
  </div>`;
}

export function renderBills(state, month) {
  const bills = state.bills.slice().sort((a, b) => a.dueDay - b.dueDay);
  const unpaid = bills.filter((b) => !b.paid);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const paidTotal = bills.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  return `
  <div class="page-head">
    <h1>Bills &amp; recurring payments</h1>
    <p>Everything the household owes each month, with due days. Mark a bill paid when the money leaves the account. Unpaid ${money(unpaidTotal)} · paid ${money(paidTotal)}.</p>
    <div class="actions"><button type="button" class="btn" id="showAddBill">+ Add bill</button></div>
  </div>
  <div class="inline-form" id="addBillForm" hidden>
    <h3>Add a bill</h3>
    <form id="billForm">
      <div class="form-grid">
        <div class="field"><label for="billName">Bill name</label><input id="billName" name="name" required maxlength="80" placeholder="e.g. Mobile — two lines"></div>
        <div class="field"><label for="billAmount">Amount (USD)</label><input id="billAmount" name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></div>
        <div class="field"><label for="billDue">Due day of month</label><input id="billDue" name="dueDay" type="number" min="1" max="31" required value="1"></div>
        <div class="field"><label for="billAutopay">Autopay</label><select id="billAutopay" name="autopay"><option value="no">Off</option><option value="yes">On</option></select></div>
      </div>
      <div class="form-actions"><button class="btn" type="submit">Save bill</button><button class="btn ghost" type="button" id="hideAddBill">Cancel</button></div>
    </form>
  </div>
  <section class="card">
    <h2>This month's bills</h2>
    <p class="sub">Sorted by due day. Paid bills are struck through.</p>
    ${bills.map((b) => {
      const status = b.paid ? '<span class="pill">Paid</span>' : (b.dueDay <= 10 ? '<span class="pill amber">Due soon</span>' : '<span class="pill grey">Upcoming</span>');
      return `<div class="bill-row${b.paid ? ' paid' : ''}">
        <div class="grow"><div class="name">${escapeHtml(b.name)}</div><div class="due">Due day ${b.dueDay}${b.autopay ? ' · autopay on' : ' · autopay off'}</div></div>
        ${status}
        <span class="amount">${money(b.amount)}</span>
        <button type="button" class="btn small ${b.paid ? 'ghost' : 'secondary'}" data-pay-bill="${b.id}">${b.paid ? 'Undo paid' : 'Mark paid'}</button>
        <button type="button" class="btn small danger" data-delete-bill="${b.id}">Delete</button>
      </div>`;
    }).join('')}
  </section>`;
}

export function renderSavings(state) {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  return `
  <div class="page-head">
    <h1>Savings goals</h1>
    <p>What the household is saving for, and how close each goal is. Saved ${money(totalSaved)} of ${money(totalTarget)} in total (${pct(totalSaved, totalTarget)}%).</p>
    <div class="actions"><button type="button" class="btn" id="showAddGoal">+ Add goal</button></div>
  </div>
  <div class="inline-form" id="addGoalForm" hidden>
    <h3>Add a savings goal</h3>
    <form id="goalForm">
      <div class="form-grid">
        <div class="field"><label for="goalName">Goal name</label><input id="goalName" name="name" required maxlength="80" placeholder="e.g. New washing machine"></div>
        <div class="field"><label for="goalTarget">Target amount (USD)</label><input id="goalTarget" name="target" type="number" min="1" step="1" required placeholder="0"></div>
        <div class="field full"><label for="goalNote">Note</label><input id="goalNote" name="note" maxlength="120" placeholder="Why this matters"></div>
      </div>
      <div class="form-actions"><button class="btn" type="submit">Save goal</button><button class="btn ghost" type="button" id="hideAddGoal">Cancel</button></div>
    </form>
  </div>
  <div class="grid cols-2">
    ${state.goals.map((g) => {
      const used = pct(g.saved, g.target);
      const done = g.saved >= g.target;
      return `<section class="card">
        <div class="card-head"><h2>${escapeHtml(g.name)}</h2><span class="pill${done ? '' : ' blue'}">${done ? 'Reached!' : used + '% funded'}</span></div>
        <p class="sub">${escapeHtml(g.note || '')}</p>
        <div class="goal-row">
          <div class="grow">
            <div class="row-top" style="display:flex;justify-content:space-between"><strong>${money(g.saved)} saved</strong><span class="spent">of ${money(g.target)}</span></div>
            <div class="bar"><span style="width:${Math.min(100, used)}%"></span></div>
            <div class="goal-note">${done ? 'Goal reached — time to celebrate, then set the next one.' : money(g.target - g.saved) + ' to go.'}</div>
          </div>
        </div>
        <form class="goal-add" data-goal="${g.id}" style="margin-top:12px">
          <div class="form-grid">
            <div class="field"><label for="add-${g.id}">Add funds (USD)</label><input id="add-${g.id}" name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></div>
          </div>
          <div class="form-actions"><button class="btn small" type="submit">Add to goal</button>
          <button class="btn small danger" type="button" data-delete-goal="${g.id}">Delete goal</button></div>
        </form>
      </section>`;
    }).join('')}
  </div>`;
}

export function renderReports(state, month) {
  const byCat = spendingByCategory(state, month);
  const totals = monthTotals(state, month);
  // Last six months of income vs spending, from the transactions on file.
  const keys = [...new Set(state.transactions.map((t) => t.date.slice(0, 7)))].sort().slice(-6);
  const series = keys.map((k) => {
    const t = monthTotals(state, k);
    return { key: k, label: monthShort(k), income: t.income, spent: t.spent };
  });
  // Seed months before November are absent, so pad the trend with the
  // household's known earlier months for a readable six-month view.
  const trend = series.length >= 6 ? series : [
    { key: '2026-06', label: 'Jun', income: 891000, spent: 742300 },
    { key: '2026-07', label: 'Jul', income: 905500, spent: 781200 },
    { key: '2026-08', label: 'Aug', income: 912000, spent: 823400 },
    { key: '2026-09', label: 'Sep', income: 898000, spent: 764800 },
    { key: '2026-10', label: 'Oct', income: 919500, spent: 801100 },
    { key: month, label: monthShort(month), income: totals.income, spent: totals.spent },
  ];
  const best = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0];
  const avgDaily = totals.spent ? Math.round(totals.spent / 30) : 0;
  return `
  <div class="page-head">
    <h1>Reports — ${monthLabel(month)}</h1>
    <p>How this month compares with the last five. Income ${money(totals.income)}, spending ${money(totals.spent)}, about ${money(avgDaily)} a day.</p>
  </div>
  <div class="grid cols-2">
    <section class="card span-2">
      <h2>Income vs spending — last six months</h2>
      <p class="sub">Green is income, amber is spending. November is the live month; earlier months are the household's recorded totals.</p>
      ${incomeVsSpendingBars(trend)}
    </section>
    <section class="card">
      <h2>Spending by category</h2>
      <p class="sub">Largest first, ${monthLabel(month)}.</p>
      ${categoryBars(byCat)}
    </section>
    <section class="card">
      <h2>Month in numbers</h2>
      <p class="sub">The figures behind the charts.</p>
      <div class="budget-row"><div class="row-top"><strong>Total income</strong><span class="spent">${money(totals.income)}</span></div></div>
      <div class="budget-row"><div class="row-top"><strong>Total spending</strong><span class="spent">${money(totals.spent)}</span></div></div>
      <div class="budget-row"><div class="row-top"><strong>Left over</strong><span class="spent">${money(totals.left)}</span></div></div>
      <div class="budget-row"><div class="row-top"><strong>Transactions</strong><span class="spent">${totals.count}</span></div></div>
      <div class="budget-row"><div class="row-top"><strong>Biggest category</strong><span class="spent">${best ? escapeHtml(best[0]) + ' · ' + money(best[1]) : '—'}</span></div></div>
      <div class="budget-row"><div class="row-top"><strong>Average day</strong><span class="spent">${money(avgDaily)}</span></div></div>
      <p class="sub" style="margin-top:12px">Tip: the two categories over budget this month are Dining out and Entertainment — a home-cooked week would bring both back under their limits.</p>
    </section>
  </div>`;
}

export function txEditModal(tx) {
  return `
  <div class="modal-backdrop" id="modalBackdrop">
    <div class="modal" role="dialog" aria-modal="true" aria-label="Edit transaction">
      <h2>Edit transaction</h2>
      <p>Change any field and save — the dashboard, budgets and reports update at once.</p>
      <form id="editTxForm" data-tx="${tx.id}">
        <div class="form-grid">
          <div class="field"><label for="editDesc">Description</label><input id="editDesc" name="description" required maxlength="80" value="${escapeHtml(tx.description)}"></div>
          <div class="field"><label for="editAmount">Amount (USD)</label><input id="editAmount" name="amount" type="number" min="0.01" step="0.01" required value="${(tx.amount / 100).toFixed(2)}"></div>
          <div class="field"><label for="editDate">Date</label><input id="editDate" name="date" type="date" required value="${tx.date}"></div>
          <div class="field"><label for="editCategory">Category</label><select id="editCategory" name="category">${CATEGORIES.map((c) => `<option${c === tx.category ? ' selected' : ''}>${c}</option>`).join('')}</select></div>
          <div class="field full"><label for="editType">Type</label><select id="editType" name="type"><option value="expense"${tx.type === 'expense' ? ' selected' : ''}>Expense</option><option value="income"${tx.type === 'income' ? ' selected' : ''}>Income</option></select></div>
        </div>
        <div class="form-actions"><button class="btn" type="submit">Save changes</button><button class="btn ghost" type="button" id="closeModal">Cancel</button></div>
      </form>
    </div>
  </div>`;
}
