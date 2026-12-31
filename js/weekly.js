function getWeekStart(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d), day = dt.getDay();
  const mon = new Date(y, m - 1, dt.getDate() - day + (day === 0 ? -6 : 1));
  return `${mon.getFullYear()}-${String(mon.getMonth() + 1).padStart(2, '0')}-${String(mon.getDate()).padStart(2, '0')}`;
}
function renderWeekly(app, data) {
  const buckets = {};
  Object.values(data).forEach(r => { const k = getWeekStart(r.date); (buckets[k] = buckets[k] || []).push(r); });
  const rows = Object.keys(buckets).sort().reverse().map(wk => {
    const arr = buckets[wk], avg = f => (arr.reduce((a, b) => a + (f(b) || 0), 0) / arr.length).toFixed(1);
    return `<tr class="border-b border-slate-100 dark:border-slate-800"><td class="py-2.5 px-3 font-semibold">${wk}</td><td class="py-2.5 px-3">${arr.reduce((a, b) => a + (b.steps || 0), 0).toLocaleString()}</td><td class="py-2.5 px-3">${avg(x => x.sleepHours)}h</td><td class="py-2.5 px-3">${avg(x => x.restingBpm)}</td><td class="py-2.5 px-3">${avg(x => x.spo2)}%</td><td class="py-2.5 px-3">${arr.filter(x => x.sick).length}</td></tr>`;
  }).join('');
  app.innerHTML = `<section class="card p-5 overflow-x-auto"><h2 class="text-lg font-bold mb-3">Weekly Summaries</h2><table class="w-full text-sm text-left"><thead class="bg-slate-100 dark:bg-slate-800 text-xs uppercase"><tr><th class="py-2 px-3">Week</th><th class="py-2 px-3">Steps</th><th class="py-2 px-3">Sleep</th><th class="py-2 px-3">BPM</th><th class="py-2 px-3">SpO₂</th><th class="py-2 px-3">Sick</th></tr></thead><tbody>${rows}</tbody></table></section>`;
}
