const TABS = [
  ['today', 'Today'],
  ['monthly', 'Monthly'],
  ['goals', 'Goals'],
  ['sync', 'CSV Sync']
];
let activeTab = 'today';
let chart = null;

function applyTheme() {
  const isDark = localStorage.getItem(THEME_KEY) === 'dark';
  document.documentElement.classList.toggle('dark', isDark);
  const btn = document.getElementById('themeBtn');
  if (btn) btn.textContent = isDark ? 'Light' : 'Dark';
}

function renderTabs() {
  const nav = document.getElementById('tabs');
  if (!nav) return;
  nav.innerHTML = TABS.map(([id, label]) =>
    `<button type="button" data-tab="${id}" class="px-3.5 py-1.5 rounded-lg text-sm font-medium ${activeTab === id ? 'bg-teal-700 text-white' : 'hover:bg-slate-200/70 dark:hover:bg-slate-800'}">${label}</button>`
  ).join('');
  nav.querySelectorAll('button').forEach(b => {
    b.onclick = () => { activeTab = b.dataset.tab; render(); };
  });
}

function render() {
  renderTabs();
  if (chart) { chart.destroy(); chart = null; }
  const app = document.getElementById('app');
  if (!app) return;

  try {
    const iso = document.getElementById('activeDate')?.value || todayISO();
    const days = loadDays();
    const day = ensureDay(days, iso);

    if (activeTab === 'today') renderToday(app, days, day, iso);
    else if (activeTab === 'monthly') renderMonthly(app, days);
    else if (activeTab === 'goals') renderGoals(app, day, iso);
    else renderSync(app, days);
  } catch (err) {
    app.innerHTML = `<pre class="bg-white dark:bg-slate-900 border border-rose-400 rounded-2xl p-4 text-xs text-rose-600 whitespace-pre-wrap">${esc(err.stack || err.message)}</pre>`;
  }
}

document.getElementById('activeDate').value = todayISO();
document.getElementById('activeDate').onchange = render;
document.getElementById('themeBtn').onclick = () => {
  localStorage.setItem(THEME_KEY, document.documentElement.classList.contains('dark') ? 'light' : 'dark');
  applyTheme();
  render();
};
applyTheme();
render();
