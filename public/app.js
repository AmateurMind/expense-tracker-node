async function fetchJSON(url, opts) {
  const res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...opts });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

function setAlert(msg, type = 'info') {
  const el = document.getElementById('alert');
  el.textContent = msg;
  el.className = `mb-4 p-2 rounded text-sm ${type === 'error' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`;
  el.classList.remove('hidden');
  setTimeout(() => el.classList.add('hidden'), 2500);
}

async function loadExpenses() {
  try {
    const data = await fetchJSON('/api/expenses');
    const tbody = document.getElementById('tbody');
    tbody.innerHTML = '';
    for (const e of data) {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td class="border-t p-2">${e.title}</td>
        <td class="border-t p-2">${e.category ?? ''}</td>
        <td class="border-t p-2 text-right">${Number(e.amount).toFixed(2)}</td>
        <td class="border-t p-2">${new Date(e.occurred_at).toLocaleString()}</td>
      `;
      tbody.appendChild(tr);
    }
  } catch (e) {
    console.error(e);
  }
}

async function onSubmit(ev) {
  ev.preventDefault();
  const form = ev.currentTarget;
  const payload = Object.fromEntries(new FormData(form).entries());
  payload.amount = Number(payload.amount);
  // If user didn't supply category, backend will AI-categorize
  try {
    await fetchJSON('/api/expenses', { method: 'POST', body: JSON.stringify(payload) });
    form.reset();
    setAlert('Expense added');
    await loadExpenses();
  } catch (e) {
    setAlert('Failed to add expense', 'error');
  }
}

window.addEventListener('DOMContentLoaded', () => {
  document.getElementById('expense-form').addEventListener('submit', onSubmit);
  loadExpenses();
});
