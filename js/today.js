function renderToday(app, days, day, iso) {
  app.innerHTML = `
    <div class="grid md:grid-cols-2 gap-6">
      <form id="dayForm" class="bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-2xl p-5 space-y-3">
        <h2 class="font-bold text-base">Check-In (${esc(iso)})</h2>
        <div class="grid grid-cols-2 gap-3 text-sm">
          <label>Steps <input name="steps" type="number" value="${day.steps}" class="mt-1 w-full border rounded-lg px-2.5 py-1.5 bg-transparent dark:border-slate-700" /></label>
          <label>Sleep (h) <input name="sleepHours" type="number" step="0.1" value="${day.sleepHours}" class="mt-1 w-full border rounded-lg px-2.5 py-1.5 bg-transparent dark:border-slate-700" /></label>
          <label>Resting BPM <input name="restingBpm" type="number" value="${day.restingBpm}" class="mt-1 w-full border rounded-lg px-2.5 py-1.5 bg-transparent dark:border-slate-700" /></label>
          <label>HRV <input name="hrv" type="number" value="${day.hrv}" class="mt-1 w-full border rounded-lg px-2.5 py-1.5 bg-transparent dark:border-slate-700" /></label>
          <label>SpO2 % <input name="spo2" type="number" step="0.1" value="${day.spo2}" class="mt-1 w-full border rounded-lg px-2.5 py-1.5 bg-transparent dark:border-slate-700" /></label>
          <label>Skin Temp Δ <input name="skinTemp" type="number" step="0.1" value="${day.skinTemp}" class="mt-1 w-full border rounded-lg px-2.5 py-1.5 bg-transparent dark:border-slate-700" /></label>
        </div>
        <label class="flex items-center gap-2 text-sm"><input name="sick" type="checkbox" ${day.sick ? 'checked' : ''} /> Sick / recovery day</label>
        <label class="block text-sm">Notes <textarea name="notes" rows="2" class="mt-1 w-full border rounded-lg p-2 bg-transparent dark:border-slate-700">${esc(day.notes)}</textarea></label>
        <button class="bg-teal-700 text-white text-sm font-semibold px-4 py-2 rounded-xl">Save Day</button>
      </form>
      <div class="bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-2xl p-5">
        <h2 class="font-bold text-base mb-3">Recent Steps</h2>
        <canvas id="stepsChart" height="200"></canvas>
      </div>
    </div>`;

  document.getElementById('dayForm').onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    Object.assign(day, {
      steps: +fd.get('steps') || 0,
      sleepHours: +fd.get('sleepHours') || 0,
      restingBpm: +fd.get('restingBpm') || 0,
      hrv: +fd.get('hrv') || 0,
      spo2: +fd.get('spo2') || 0,
      skinTemp: +fd.get('skinTemp') || 0,
      sick: fd.get('sick') === 'on',
      notes: String(fd.get('notes') || '')
    });
    saveDays(days);
    toast('Saved');
    render();
  };

  const dates = Object.keys(days).sort().slice(-14);
  chart = new Chart(document.getElementById('stepsChart'), {
    type: 'bar',
    data: {
      labels: dates,
      datasets: [{ label: 'Steps', data: dates.map(d => days[d].steps || 0), backgroundColor: '#0f766e' }]
    },
    options: { responsive: true, scales: { y: { beginAtZero: true } } }
  });
}
