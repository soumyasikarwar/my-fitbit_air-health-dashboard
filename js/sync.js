function renderSync(app, days) {
  app.innerHTML = `
    <section class="bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-2xl p-5 space-y-4">
      <h2 class="font-bold">CSV Sync &amp; Backup</h2>
      <div class="flex flex-wrap gap-2">
        <button id="tplBtn" type="button" class="border dark:border-slate-700 text-sm px-3.5 py-2 rounded-xl">Download Template CSV</button>
        <button id="jsonBtn" type="button" class="border dark:border-slate-700 text-sm px-3.5 py-2 rounded-xl">Export JSON Backup</button>
        <label class="bg-teal-700 text-white text-sm font-semibold px-4 py-2 rounded-xl cursor-pointer">
          Import CSV <input id="csvInput" type="file" accept=".csv,text/csv" class="hidden" />
        </label>
      </div>
      <p class="text-xs text-slate-500">Supports WellSpace CSV (<code>date,steps,sleepHours,restingBpm,hrv,spo2,skinTemp,stress,calories,sick</code>) or Google Fit Takeout <code>Daily activity metrics.csv</code>.</p>
    </section>`;

  document.getElementById('tplBtn').onclick = () => {
    const csv = 'date,steps,sleepHours,restingBpm,hrv,spo2,skinTemp,stress,calories,sick\n2026-12-17,7500,7.4,62,48,97.5,0.1,30,1900,false\n';
    const a = Object.assign(document.createElement('a'), {
      href: URL.createObjectURL(new Blob([csv], { type: 'text/csv' })),
      download: 'wellspace-template.csv'
    });
    a.click();
  };

  document.getElementById('jsonBtn').onclick = () => {
    const a = Object.assign(document.createElement('a'), {
      href: URL.createObjectURL(new Blob([JSON.stringify(days, null, 2)], { type: 'application/json' })),
      download: 'wellspace-backup.json'
    });
    a.click();
  };

  document.getElementById('csvInput').onchange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const lines = (await file.text()).split(/\r?\n/).filter(Boolean);
    const headers = lines[0].split(',').map(h => h.trim());
    const colMap = {
      Date: 'date',
      'Step count': 'steps',
      'Calories (kcal)': 'calories'
    };
    const normHeaders = headers.map(h => colMap[h] || h);
    let count = 0;
    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(',').map(c => c.trim());
      const row = Object.fromEntries(normHeaders.map((h, idx) => [h, cols[idx]]));
      if (!/^\d{4}-\d{2}-\d{2}$/.test(row.date || '')) continue;
      const rec = ensureDay(days, row.date);
      ['steps', 'sleepHours', 'restingBpm', 'hrv', 'spo2', 'skinTemp', 'stress', 'calories'].forEach(k => {
        if (row[k] !== undefined && row[k] !== '' && !Number.isNaN(+row[k])) rec[k] = +row[k];
      });
      if (row.sick !== undefined && row.sick !== '') rec.sick = /^(true|1|yes)$/i.test(row.sick);
      count++;
    }
    saveDays(days);
    toast(`Imported ${count} rows`);
    render();
  };
}
