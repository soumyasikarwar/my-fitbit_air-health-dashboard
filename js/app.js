const TABS = [
  { id: 'overview', label: "Today's Health" },
  { id: 'calendar', label: 'Calendar' },
  { id: 'vitals', label: 'Vitals & Sleep' },
  { id: 'activity', label: 'Activity & Food' },
  { id: 'sick', label: 'Sick Days & Meds' },
  { id: 'weekly', label: 'Weekly Summary' },
  { id: 'monthly', label: 'Monthly Summary' },
  { id: 'goals', label: 'Goals' },
  { id: 'sync', label: 'CSV Sync' }
];
let currentTab = 'overview', advisorMode = 'morning', calMonthOffset = 0, charts = {};

function applyTheme() {
  const dark = localStorage.getItem(THEME_KEY) === 'dark';
  document.documentElement.classList.toggle('dark', dark);
  const btn = document.getElementById('themeToggle');
  if (btn) btn.textContent = dark ? '☀️ Light' : '🌙 Dark';
}
function toggleTheme() {
  const next = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
  localStorage.setItem(THEME_KEY, next);
  applyTheme();
  render();
}
function getActiveDate() {
  const el = document.getElementById('activeDate');
  return (el && el.value) || getTodayISO();
}
function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.remove('opacity-0');
  clearTimeout(window._t);
  window._t = setTimeout(() => t.classList.add('opacity-0'), 2600);
}
function destroyCharts() {
  Object.values(charts).forEach(c => { try { c.destroy(); } catch (e) {} });
  charts = {};
}
function renderTabs() {
  const nav = document.getElementById('navTabs');
  if (!nav) return;
  nav.innerHTML = TABS.map(t => `<button type="button" onclick="switchTab('${t.id}')" class="px-3.5 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap ${currentTab === t.id ? 'tab-active' : 'tab-inactive'}">${t.label}</button>`).join('');
}
function switchTab(id) {
  currentTab = id;
  renderTabs();
  render();
}
function setAdvisorMode(m) {
  advisorMode = m;
  render();
}

function render() {
  destroyCharts();
  const data = loadData(), goals = loadGoals(), iso = getActiveDate(), day = ensureDay(data, iso), app = document.getElementById('app');
  if (!app) return;
  if (currentTab === 'overview') renderOverview(app, data, goals, day, iso);
  else if (currentTab === 'calendar') renderCalendar(app, data);
  else if (currentTab === 'vitals') renderVitals(app, data, day, iso);
  else if (currentTab === 'activity') renderActivity(app, data, goals, day, iso);
  else if (currentTab === 'sick') renderSick(app, data, day, iso);
  else if (currentTab === 'weekly') renderWeekly(app, data);
  else if (currentTab === 'monthly') renderMonthly(app, data);
  else if (currentTab === 'goals') renderGoals(app, data, goals, day, iso);
  else if (currentTab === 'sync') renderSync(app, data, goals);
}

const dateInput = document.getElementById('activeDate');
if (dateInput) {
  dateInput.value = getTodayISO();
  dateInput.addEventListener('change', render);
}
applyTheme();
renderTabs();
render();
