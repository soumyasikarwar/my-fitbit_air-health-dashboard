function renderMonthly(app, data) {
  const buckets = {};
  Object.values(data || {}).forEach(rec => {
    if (!rec || !rec.date) return;
    const monthKey = rec.date.slice(0, 7); // YYYY-MM
    (buckets[monthKey] = buckets[monthKey] || []).push(rec);
  });

  const months = Object.keys(buckets).sort().reverse();
  const rows = months.map(ym => {
    const arr = buckets[ym];
    const avg = fn => {
      const vals = arr.map(fn).filter(v => typeof v === 'number' && !Number.isNaN(v) && v > 0);
      return vals.length ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1) : '--';
    };
    const totalSteps = arr.reduce((a, b) => a + (Number(b.steps) || 0), 0);
    const totalWorkout = arr.reduce((a, b) => a + (Number(b.workoutMins) || 0), 0);
    const sickCount = arr.filter(x => x.sick).length;

    return `
      <tr class="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
        <td class="py-2.5 px-3 font-semibold">${ym}</td>
        <td class="py-2.5 px-3">${arr.length} days</td>
        <td class="py-2.5 px-3">${totalSteps.toLocaleString()}</td>
        <td class="py-2.5 px-3">${avg(x => Number(x.sleepHours))}h</td>
        <td class="py-2.5 px-3">${avg(x => Number(x.restingBpm))} bpm</td>
        <td class="py-2.5 px-3">${avg(x => Number(x.spo2))}%</td>
        <td class="py-2.5 px-3">${totalWorkout}m</td>
        <td class="py-2.5 px-3">${sickCount ? `<span class="text-rose-500 font-semibold">${sickCount}</span>` : '0'}</td>
      </tr>
    `;
  }).join('');

  app.innerHTML = `
    <section class="card p-5 overflow-x-auto">
      <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h2 class="text-lg font-bold">Monthly Summaries</h2>
        <span class="text-xs text-slate-500 dark:text-slate-400">Rolled up from daily records (e.g., 2026-12 from Dec 17)</span>
      </div>
      <table class="w-full text-sm text-left">
        <thead class="bg-slate-100 dark:bg-slate-800 text-xs uppercase">
          <tr>
            <th class="py-2 px-3">Month</th>
            <th class="py-2 px-3">Logged</th>
            <th class="py-2 px-3">Total Steps</th>
            <th class="py-2 px-3">Avg Sleep</th>
            <th class="py-2 px-3">Avg BPM</th>
            <th class="py-2 px-3">Avg SpO₂</th>
            <th class="py-2 px-3">Workouts</th>
            <th class="py-2 px-3">Sick Days</th>
          </tr>
        </thead>
        <tbody>${rows || '<tr><td colspan="8" class="p-4 text-slate-400">No monthly data yet.</td></tr>'}</tbody>
      </table>
    </section>
  `;
}
