const STORAGE_KEY = 'wellspace_health_data_v1';
const GOALS_KEY = 'wellspace_health_goals_v1';
const IMPORT_LOG_KEY = 'wellspace_import_log_v1';
const THEME_KEY = 'wellspace_theme_v1';

const DEFAULT_GOALS = { steps: 8000, sleepHours: 7.5, waterGlasses: 8, workoutMins: 30, restingBpm: 65, spo2: 97 };

const MOOD_META = {
  great: { emoji: '😄', label: 'Great', bg: 'bg-emerald-100 border-emerald-300 text-emerald-900' },
  good:  { emoji: '🙂', label: 'Good',  bg: 'bg-teal-100 border-teal-300 text-teal-900' },
  okay:  { emoji: '😐', label: 'Okay',  bg: 'bg-amber-100 border-amber-300 text-amber-900' },
  low:   { emoji: '😴', label: 'Low',   bg: 'bg-indigo-100 border-indigo-300 text-indigo-900' },
  sick:  { emoji: '🤒', label: 'Sick',  bg: 'bg-rose-100 border-rose-300 text-rose-900' }
};

function getTodayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function shiftDateISO(iso, days) {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d + days);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}
function loadData() {
  try { const r = localStorage.getItem(STORAGE_KEY); if (r) return JSON.parse(r); } catch (e) {}
  const seed = generateSampleData();
  saveData(seed);
  return seed;
}
function saveData(d) { localStorage.setItem(STORAGE_KEY, JSON.stringify(d)); }
function loadGoals() {
  try { return { ...DEFAULT_GOALS, ...JSON.parse(localStorage.getItem(GOALS_KEY) || '{}') }; } catch (e) { return { ...DEFAULT_GOALS }; }
}
function saveGoals(g) { localStorage.setItem(GOALS_KEY, JSON.stringify(g)); }
function loadImportLogs() {
  try { return JSON.parse(localStorage.getItem(IMPORT_LOG_KEY) || '[]'); } catch (e) { return []; }
}
function addImportLog(entry) {
  const logs = loadImportLogs();
  logs.unshift(entry);
  localStorage.setItem(IMPORT_LOG_KEY, JSON.stringify(logs.slice(0, 20)));
}
function ensureDay(data, iso) {
  if (!data[iso]) {
    data[iso] = { date: iso, steps: 0, sleepHours: 0, restingBpm: 0, hrv: 0, spo2: 0, skinTemp: 0, stress: 0, waterGlasses: 0, mood: 'okay', workout: '', workoutMins: 0, calories: 0, meals: [], sick: false, symptoms: '', meds: [], notes: '' };
  }
  return data[iso];
}
function generateSampleData() {
  const today = getTodayISO(), data = {};
  const base = [
    { steps: 9420, sleepHours: 7.8, restingBpm: 60, hrv: 64, spo2: 98, skinTemp: 0.0, stress: 28, waterGlasses: 9, mood: 'great', workout: 'Morning Walk (35m)', workoutMins: 35, calories: 1950, meals: ['Oats & eggs', 'Grilled chicken salad'], sick: false, symptoms: '', meds: [] },
    { steps: 5300, sleepHours: 6.1, restingBpm: 66, hrv: 46, spo2: 97, skinTemp: 0.4, stress: 58, waterGlasses: 6, mood: 'okay', workout: '', workoutMins: 0, calories: 1850, meals: ['Mushroom soup'], sick: false, symptoms: '', meds: [] },
    { steps: 2900, sleepHours: 8.5, restingBpm: 72, hrv: 38, spo2: 96, skinTemp: 1.1, stress: 68, waterGlasses: 8, mood: 'sick', workout: '', workoutMins: 0, calories: 1500, meals: ['Clear chicken soup'], sick: true, symptoms: 'Mild fever, sore throat', meds: [{ name: 'Paracetamol 500mg', time: '09:00', note: '' }] }
  ];
  for (let i = 13; i >= 0; i--) {
    const iso = shiftDateISO(today, -i);
    const p = base[(13 - i) % base.length];
    data[iso] = { date: iso, ...p, meals: [...p.meals], meds: p.meds.map(m => ({ ...m })), notes: '' };
  }
  return data;
}
function mergeCsvText(text, fileName) {
  const lines = text.split(/\r?\n/).filter(l => l.trim());
  if (lines.length < 2) return 0;
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  const data = loadData();
  let merged = 0;
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',').map(c => c.trim());
    const row = {};
    headers.forEach((h, idx) => row[h] = cols[idx]);
    const iso = row.date || row.day;
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) continue;
    const d = ensureDay(data, iso);
    if (row.steps) d.steps = Number(row.steps);
    if (row.sleephours || row.sleep) d.sleepHours = Number(row.sleephours || row.sleep);
    if (row.restingbpm || row.bpm) d.restingBpm = Number(row.restingbpm || row.bpm);
    if (row.hrv) d.hrv = Number(row.hrv);
    if (row.spo2) d.spo2 = Number(row.spo2);
    if (row.skintemp || row.temp) d.skinTemp = Number(row.skintemp || row.temp);
    if (row.stress) d.stress = Number(row.stress);
    if (row.calories) d.calories = Number(row.calories);
    merged++;
  }
  saveData(data);
  addImportLog({ file: fileName, count: merged, time: new Date().toLocaleString() });
  return merged;
}
