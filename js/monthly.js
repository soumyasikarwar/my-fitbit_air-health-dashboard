function renderMonthly(app, days) {
  const buckets = {};
  Object.values(days).forEach(r => {
    if (!r?.date) return;
    const m = r.date.slice(0, 7);
    (buckets[m] = buckets[m] || []).push(r);
  });

  const rows = Object.keys(buckets).sort().reverse().map(m => {
    const arr = buckets[m];
    const steps = arr.reduce((a, b) => a + (+b.steps || 0), 0);
    const sleep = (arr.reduce((a, b) => a + (+b.sleepHours || 0), 0) / arr.length).toFixed(1);
    const sick = arr.filter(x => x.sick).length;
    return `<tr class="border-b dark:border-slate-800"><td class="py-2 px-3 font-semibold">${m}</td><td class="py-2 px-3">${arr.length}</td><td class="py-2 px-3">${steps.toLocaleString()}</td><td class="py-2 px-3">${sleep}h</td><td class="py-2 px-3">${sick}</td></tr>`;
  }).join('');

  app.innerHTML = `
    <section class="bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-2xl p-5 overflow-x-auto">
      <h2 class="font-bold mb-3">Monthly Roll-Up</h2>
      <table class="w-full text-sm text-left">
        <thead><tr class="border-b dark:border-slate-800"><th class="py-2 px-3">Month</th><th class="py-2 px-3">Days</th><th class="py-2 px-3">Steps</th><th class="py-2 px-3">Avg Sleep</th><th class="py-2 px-3">Sick Days</th></tr></thead>
        <tbody>${rows || '<tr><td colspan="5" class="p-4 text-slate-400">No entries yet.</td></tr>'}</tbody>
      </table>
    </section>`;
}
