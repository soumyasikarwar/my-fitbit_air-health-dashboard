const STORAGE_KEY = 'wellspace_v2_data';
const GOALS_TEXT_KEY = 'wellspace_v2_goals_text';
const GOALS_PLAN_KEY = 'wellspace_v2_goals_plan';
const THEME_KEY = 'wellspace_v2_theme';
const PROFILE_KEY = 'wellspace_v2_profile';

const todayISO = () => new Date().toISOString().slice(0, 10);

const toast = (msg) => {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('opacity-0');
  clearTimeout(window._tt);
  window._tt = setTimeout(() => el.classList.add('opacity-0'), 2400);
};

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

function loadDays() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch { return {}; }
}

function saveDays(d) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(d));
}

function loadProfile() {
  try { return { age: 30, ...JSON.parse(localStorage.getItem(PROFILE_KEY) || '{}') }; } catch { return { age: 30 }; }
}

function saveProfile(p) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(p));
}

function ensureDay(days, iso) {
  if (!days[iso]) {
    days[iso] = {
      date: iso, steps: 0, sleepHours: 0, restingBpm: 0,
      hrv: 0, spo2: 0, skinTemp: 0, stress: 0, calories: 0,
      sick: false, notes: ''
    };
  }
  return days[iso];
}
