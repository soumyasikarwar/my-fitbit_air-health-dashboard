function renderFitnessAgeCard(days) {
  const profile = loadProfile();
  const res = computeFitnessAge(days, profile.age);
  const deltaBadge = res
    ? `<span class="text-xs font-semibold px-2.5 py-1 rounded-full ${res.delta <= 0 ? 'bg-teal-100 text-teal-800 dark:bg-teal-900/50 dark:text-teal-200' : 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200'}">${res.delta > 0 ? '+' : ''}${res.delta} yrs vs chronological</span>`
    : '';

  const factorsHtml = res
    ? `<div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">${res.factors.map(f => `
        <div class="rounded-xl border dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3">
          <div class="flex items-center justify-between text-xs text-slate-500">
            <span>${esc(f.label)}</span>
            <span class="font-semibold ${f.impact <= 0 ? 'text-teal-700 dark:text-teal-300' : 'text-amber-600 dark:text-amber-300'}">${f.impact > 0 ? '+' : ''}${f.impact}y</span>
          </div>
          <div class="text-base font-bold mt-1">${esc(f.avg)}</div>
          <p class="text-xs text-slate-500 mt-1">${esc(f.tip)}</p>
        </div>`).join('')}</div>`
    : `<p class="text-sm text-slate-500 mt-3">Log or import at least one non-sick day with steps, sleep, resting BPM, or HRV to estimate your Fitness Age.</p>`;

  return `
    <section class="mt-6 bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-2xl p-5">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 class="font-bold text-base">Estimated Fitness Age</h2>
          <p class="text-xs text-slate-500">WHOOP/Garmin-style rolling estimate across up to 30 non-sick days${res ? ` (${res.sampleDays}d window)` : ''}</p>
        </div>
        <form id="ageForm" class="flex items-center gap-2 text-sm">
          <label for="chronoAge" class="text-xs text-slate-500">Your Age</label>
          <input id="chronoAge" name="age" type="number" min="13" max="110" value="${esc(profile.age)}" class="w-20 border rounded-lg px-2.5 py-1 bg-transparent dark:border-slate-700" />
          <button class="border dark:border-slate-700 text-xs font-medium px-3 py-1.5 rounded-lg">Update</button>
        </form>
      </div>
      ${res ? `<div class="mt-4 flex flex-wrap items-baseline gap-3"><span class="text-3xl font-extrabold text-teal-700 dark:text-teal-400">${res.fitnessAge} yrs</span>${deltaBadge}</div>` : ''}
      ${factorsHtml}
    </section>`;
}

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
    </div>
    ${renderFitnessAgeCard(days)}`;

  document.getElementById('ageForm').onsubmit = (e) => {
    e.preventDefault();
    const age = +new FormData(e.target).get('age');
    if (age >= 13 && age <= 110) {
      saveProfile({ ...loadProfile(), age });
      toast('Age updated');
      render();
    }
  };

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
