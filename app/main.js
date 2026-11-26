// main.js — router and event wiring for NestEgg. Views render HTML; this file
// owns the current month, the hash routes and every form and button.

import { store, availableMonths } from './data.js';
import { monthKey, monthLabel } from './format.js';
import {
  renderDashboard, renderTransactions, renderBudgets,
  renderBills, renderSavings, renderReports, txEditModal,
} from './views.js';

const viewEl = document.getElementById('view');
const modalRoot = document.getElementById('modalRoot');
const monthSelect = document.getElementById('monthSelect');

let currentMonth = '2026-11';
const filters = { type: 'all', category: 'all', query: '' };

function route() {
  const hash = location.hash || '#/';
  return hash.replace(/^#\/?/, '').split('/')[0] || 'dashboard';
}

function render() {
  const page = route();
  document.querySelectorAll('[data-nav]').forEach((a) => {
    a.classList.toggle('active', a.dataset.nav === page);
  });
  if (page === 'transactions') viewEl.innerHTML = renderTransactions(store.state, currentMonth, filters);
  else if (page === 'budgets') viewEl.innerHTML = renderBudgets(store.state, currentMonth);
  else if (page === 'bills') viewEl.innerHTML = renderBills(store.state, currentMonth);
  else if (page === 'savings') viewEl.innerHTML = renderSavings(store.state);
  else if (page === 'reports') viewEl.innerHTML = renderReports(store.state, currentMonth);
  else viewEl.innerHTML = renderDashboard(store.state, currentMonth);
  window.scrollTo(0, 0);
}

function refreshMonths() {
  const months = availableMonths(store.state);
  if (!months.includes(currentMonth)) currentMonth = months[0] || '2026-11';
  monthSelect.innerHTML = months
    .map((m) => `<option value="${m}"${m === currentMonth ? ' selected' : ''}>${monthLabel(m)}</option>`)
    .join('');
}

function dollarsToCents(value) {
  return Math.round(Number(value) * 100);
}

function openModal(html) {
  modalRoot.innerHTML = html;
}

function closeModal() {
  modalRoot.innerHTML = '';
}

monthSelect.addEventListener('change', () => {
  currentMonth = monthSelect.value;
  render();
});

window.addEventListener('hashchange', render);

document.getElementById('resetDemo').addEventListener('click', () => {
  if (window.confirm('Restore the sample household data? Your changes will be lost.')) {
    store.reset();
    currentMonth = '2026-11';
    refreshMonths();
    render();
  }
});

// --- Delegated clicks: edit/delete/pay buttons inside rendered views --------
viewEl.addEventListener('click', (event) => {
  const target = event.target.closest('[data-edit-tx], [data-delete-tx], [data-pay-bill], [data-delete-bill], [data-delete-goal]');
  if (!target) return;
  if (target.hasAttribute('data-edit-tx')) {
    const tx = store.state.transactions.find((t) => t.id === target.dataset.editTx);
    if (tx) openModal(txEditModal(tx));
    return;
  }
  if (target.hasAttribute('data-delete-tx')) {
    if (window.confirm('Delete this transaction?')) {
      store.deleteTransaction(target.dataset.deleteTx);
      render();
    }
    return;
  }
  if (target.hasAttribute('data-pay-bill')) {
    store.toggleBillPaid(target.dataset.payBill);
    render();
    return;
  }
  if (target.hasAttribute('data-delete-bill')) {
    if (window.confirm('Delete this bill?')) {
      store.deleteBill(target.dataset.deleteBill);
      render();
    }
    return;
  }
  if (target.hasAttribute('data-delete-goal')) {
    if (window.confirm('Delete this savings goal?')) {
      store.deleteGoal(target.dataset.deleteGoal);
      render();
    }
  }
});

const SHOW_FORMS = { showAddTx: 'addTxForm', showAddBill: 'addBillForm', showAddGoal: 'addGoalForm' };
const HIDE_FORMS = { hideAddTx: 'showAddTx', hideAddBill: 'showAddBill', hideAddGoal: 'showAddGoal' };

viewEl.addEventListener('click', (event) => {
  const show = event.target.closest('#showAddTx, #showAddBill, #showAddGoal');
  const hide = event.target.closest('#hideAddTx, #hideAddBill, #hideAddGoal');
  if (show) {
    const form = document.getElementById(SHOW_FORMS[show.id]);
    if (form) form.hidden = false;
    show.hidden = true;
  }
  if (hide) {
    const form = hide.closest('.inline-form');
    if (form) form.hidden = true;
    const showBtn = document.getElementById(HIDE_FORMS[hide.id]);
    if (showBtn) showBtn.hidden = false;
  }
});

// --- Forms ------------------------------------------------------------------
viewEl.addEventListener('submit', (event) => {
  const form = event.target;
  event.preventDefault();
  const data = new FormData(form);

  if (form.id === 'txForm') {
    store.addTransaction({
      description: String(data.get('description')).trim(),
      amount: dollarsToCents(data.get('amount')),
      date: String(data.get('date')),
      category: String(data.get('category')),
      type: String(data.get('type')),
    });
    refreshMonths();
    render();
    return;
  }
  if (form.id === 'billForm') {
    store.addBill({
      name: String(data.get('name')).trim(),
      amount: dollarsToCents(data.get('amount')),
      dueDay: Number(data.get('dueDay')),
      autopay: data.get('autopay') === 'yes',
    });
    render();
    return;
  }
  if (form.id === 'goalForm') {
    store.addGoal({
      name: String(data.get('name')).trim(),
      target: dollarsToCents(data.get('target')),
      note: String(data.get('note') || '').trim(),
    });
    render();
    return;
  }
  if (form.classList.contains('budget-edit')) {
    store.setBudget(form.dataset.category, dollarsToCents(data.get('limit')));
    render();
    return;
  }
  if (form.classList.contains('goal-add')) {
    store.addToGoal(form.dataset.goal, dollarsToCents(data.get('amount')));
    render();
  }
});

viewEl.addEventListener('input', (event) => {
  const el = event.target;
  if (el.id === 'filterQuery') {
    filters.query = el.value;
    const pos = el.selectionStart;
    render();
    const next = document.getElementById('filterQuery');
    if (next) {
      next.focus();
      next.setSelectionRange(pos, pos);
    }
  }
});

viewEl.addEventListener('change', (event) => {
  const el = event.target;
  if (el.id === 'filterType') {
    filters.type = el.value;
    render();
  }
  if (el.id === 'filterCategory') {
    filters.category = el.value;
    render();
  }
});

// --- Modal events ------------------------------------------------------------
modalRoot.addEventListener('click', (event) => {
  if (event.target.id === 'modalBackdrop' || event.target.id === 'closeModal') closeModal();
});

modalRoot.addEventListener('submit', (event) => {
  const form = event.target;
  if (form.id !== 'editTxForm') return;
  event.preventDefault();
  const data = new FormData(form);
  store.updateTransaction(form.dataset.tx, {
    description: String(data.get('description')).trim(),
    amount: dollarsToCents(data.get('amount')),
    date: String(data.get('date')),
    category: String(data.get('category')),
    type: String(data.get('type')),
  });
  closeModal();
  refreshMonths();
  render();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeModal();
});

refreshMonths();
render();
