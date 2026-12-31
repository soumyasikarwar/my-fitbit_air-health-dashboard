function renderOverview(app, data, goals, day, iso) {
  const pct = (v, t) => t > 0 ? Math.min(100, Math.round((v / t) * 100)) : 0;
  const moodInfo = MOOD_META[day.mood] || MOOD_META.okay;
  const readiness = Math.max(20, Math.min(100, Math.round(((day.sleepHours / 8) * 35) + ((day.hrv ? Math.min(day.hrv, 80) / 80 : 0.7) * 30) + ((100 - (day.stress || 30)) * 0.25) + (day.sick ? -20 : 10))));

  const advisorHtml = advisorMode === 'morning'
    ? `<ul class="list-disc pl-5 space-y-1 text-sm">
        <li><strong>Movement:</strong> ${day.sick ? 'Rest and gentle stretching only.' : readiness >= 75 ? 'Good day for a full workout (35–45 mins).' : 'Keep it moderate (20–30 mins).'}</li>
        <li><strong>Hydration:</strong> Aim for <strong>${goals.waterGlasses} glasses</strong> (currently ${day.waterGlasses}).</li>
        <li><strong>Watch-outs:</strong> ${day.skinTemp >= 0.5 ? `Skin temp +${day.skinTemp}°C — pace yourself.` : day.stress >= 60 ? 'Stress is elevated — build in short breaks.' : 'Vitals look steady.'}</li>
      </ul>`
    : `<ul class="list-disc pl-5 space-y-1 text-sm">
        <li><strong>Activity:</strong> ${(day.steps || 0).toLocaleString()} / ${goals.steps.toLocaleString()} steps (${pct(day.steps, goals.steps)}%).</li>
        <li><strong>Sleep:</strong> ${day.sleepHours < 7 ? 'Short on sleep — wind down 30m earlier.' : 'Solid sleep baseline.'}</li>
        <li><strong>Next Focus:</strong> ${day.sick ? 'Keep fluids and logged meds up.' : 'Check mood & meals before bed.'}</li>
      </ul>`;

  app.innerHTML = `
    <section class="card p-5 border-l-4 ${advisorMode === 'morning' ? 'border-l-teal-600' : 'border-l-indigo-600'}">
      <div class="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div>
          <h2 class="text-base font-bold">${advisorMode === 'morning' ? '☀️' : '🌙'} Today's Health Guidance (${iso}) — Readiness ${readiness}/100</h2>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <label class="cursor-pointer text-xs font-semibold px-3 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-800 text-white">
            Upload CSV
            <input type="file" accept=".csv" class="hidden" onchange="handleQuickCsv(event)" />
          </label>
          <div class="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
            <button onclick="setAdvisorMode('morning')" class="px-2.5 py-1 rounded-md text-xs font-semibold ${advisorMode === 'morning' ? 'bg-white dark:bg-slate-700 text-teal-700 dark:text-teal-300 shadow' : ''}">Morning</button>
            <button onclick="setAdvisorMode('night')" class="px-2.5 py-1 rounded-md text-xs font-semibold ${advisorMode === 'night' ? 'bg-white dark:bg-slate-700 text-indigo-700 dark:text-indigo-300 shadow' : ''}">Night</button>
          </div>
        </div>
      </div>
      ${advisorHtml}
    </section>

    <section class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
      <div class="card p-4"><p class="text-xs text-slate-500">Steps</p><p class="text-2xl font-bold mt-1">${(day.steps || 0).toLocaleString()}</p><div class="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full mt-2"><div class="bg-teal-600 h-1.5 rounded-full" style="width:${pct(day.steps, goals.steps)}%"></div></div></div>
      <div class="card p-4"><p class="text-xs text-slate-500">Sleep</p><p class="text-2xl font-bold mt-1">${day.sleepHours || 0}h</p><div class="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full mt-2"><div class="bg-indigo-600 h-1.5 rounded-full" style="width:${pct(day.sleepHours, goals.sleepHours)}%"></div></div></div>
      <div class="card p-4"><p class="text-xs text-slate-500">Resting BPM</p><p class="text-2xl font-bold mt-1">${day.restingBpm || '--'}</p><p class="text-[11px] text-slate-400 mt-3">HRV: ${day.hrv || '--'} ms</p></div>
      <div class="card p-4"><p class="text-xs text-slate-500">SpO₂</p><p class="text-2xl font-bold mt-1">${day.spo2 ? day.spo2 + '%' : '--'}</p><p class="text-[11px] text-slate-400 mt-3">Goal: ≥${goals.spo2}%</p></div>
      <div class="card p-4"><p class="text-xs text-slate-500">Skin Temp</p><p class="text-2xl font-bold mt-1">${day.skinTemp >= 0 ? '+' : ''}${day.skinTemp || 0}°C</p><p class="text-[11px] text-slate-400 mt-3">Stress: ${day.stress || '--'}/100</p></div>
      <div class="card p-4"><p class="text-xs text-slate-500">Mood</p><p class="text-2xl font-bold mt-1">${moodInfo.emoji} <span class="text-base">${moodInfo.label}</span></p><p class="text-[11px] mt-3 ${day.sick ? 'text-rose-500 font-semibold' : 'text-emerald-500'}">${day.sick ? '🤒 Sick Day' : '✓ Well'}</p></div>
    </section>

    <section class="card p-5">
      <h3 class="text-base font-bold mb-3">Quick Check-In (${iso})</h3>
      <form onsubmit="saveQuickLog(event)" class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3 text-sm">
        <div><label class="text-xs text-slate-500">Steps</label><input id="ql_steps" type="number" value="${day.steps || ''}" class="w-full mt-1 border rounded-lg px-2.5 py-1.5 bg-transparent" /></div>
        <div><label class="text-xs text-slate-500">Sleep (hrs)</label><input id="ql_sleep" type="number" step="0.1" value="${day.sleepHours || ''}" class="w-full mt-1 border rounded-lg px-2.5 py-1.5 bg-transparent" /></div>
        <div><label class="text-xs text-slate-500">Resting BPM</label><input id="ql_bpm" type="number" value="${day.restingBpm || ''}" class="w-full mt-1 border rounded-lg px-2.5 py-1.5 bg-transparent" /></div>
        <div><label class="text-xs text-slate-500">SpO₂ (%)</label><input id="ql_spo2" type="number" step="0.1" value="${day.spo2 || ''}" class="w-full mt-1 border rounded-lg px-2.5 py-1.5 bg-transparent" /></div>
        <div><label class="text-xs text-slate-500">Skin Temp (±°C)</label><input id="ql_temp" type="number" step="0.1" value="${day.skinTemp ?? ''}" class="w-full mt-1 border rounded-lg px-2.5 py-1.5 bg-transparent" /></div>
        <div><label class="text-xs text-slate-500">HRV (ms)</label><input id="ql_hrv" type="number" value="${day.hrv || ''}" class="w-full mt-1 border rounded-lg px-2.5 py-1.5 bg-transparent" /></div>
        <div><label class="text-xs text-slate-500">Stress (0–100)</label><input id="ql_stress" type="number" value="${day.stress || ''}" class="w-full mt-1 border rounded-lg px-2.5 py-1.5 bg-transparent" /></div>
        <div><label class="text-xs text-slate-500">Water</label><input id="ql_water" type="number" value="${day.waterGlasses || ''}" class="w-full mt-1 border rounded-lg px-2.5 py-1.5 bg-transparent" /></div>
        <div><label class="text-xs text-slate-500">Mood</label><select id="ql_mood" class="w-full mt-1 border rounded-lg px-2.5 py-1.5 bg-white dark:bg-slate-900">${Object.entries(MOOD_META).map(([k, v]) => `<option value="${k}" ${day.mood === k ? 'selected' : ''}>${v.emoji} ${v.label}</option>`).join('')}</select></div>
        <div class="flex items-end"><button type="submit" class="w-full bg-teal-700 hover:bg-teal-800 text-white font-semibold rounded-lg py-2">Save Day</button></div>
      </form>
    </section>`;
}
function handleQuickCsv(e) {
  const f = e.target.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = ev => { const n = mergeCsvText(ev.target.result, f.name); showToast(`Merged ${n} day(s).`); render(); };
  r.readAsText(f);
}
function saveQuickLog(e) {
  e.preventDefault();
  const data = loadData(), day = ensureDay(data, getActiveDate());
  day.steps = +document.getElementById('ql_steps').value || 0;
  day.sleepHours = +document.getElementById('ql_sleep').value || 0;
  day.restingBpm = +document.getElementById('ql_bpm').value || 0;
  day.spo2 = +document.getElementById('ql_spo2').value || 0;
  day.skinTemp = +document.getElementById('ql_temp').value || 0;
  day.hrv = +document.getElementById('ql_hrv').value || 0;
  day.stress = +document.getElementById('ql_stress').value || 0;
  day.waterGlasses = +document.getElementById('ql_water').value || 0;
  day.mood = document.getElementById('ql_mood').value;
  if (day.mood === 'sick') day.sick = true;
  saveData(data); showToast('Day saved!'); render();
}
