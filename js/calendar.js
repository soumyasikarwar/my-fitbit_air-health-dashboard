function renderCalendar(app, data) {
  const now = new Date(), view = new Date(now.getFullYear(), now.getMonth() + calMonthOffset, 1);
  const y = view.getFullYear(), m = view.getMonth(), first = new Date(y, m, 1).getDay(), total = new Date(y, m + 1, 0).getDate();
  let cells = '';
  for (let i = 0; i < first; i++) cells += '<div></div>';
  for (let d = 1; d <= total; d++) {
    const iso = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const rec = data[iso];
    const info = rec ? (MOOD_META[rec.sick ? 'sick' : rec.mood] || MOOD_META.okay) : null;
    cells += `<button onclick="openDayModal('${iso}')" class="cal-cell border rounded-xl p-2 text-left flex flex-col justify-between ${info ? info.bg : 'border-slate-200 dark:border-slate-800'}"><span class="text-xs font-bold">${d}</span>${rec ? `<span class="text-xl">${info.emoji}</span>` : ''}</button>`;
  }
  app.innerHTML = `<section class="card p-5"><div class="flex justify-between items-center mb-4"><h2 class="text-lg font-bold">${view.toLocaleString('default', { month: 'long', year: 'numeric' })}</h2><div class="flex gap-2"><button onclick="calMonthOffset--;render()" class="px-3 py-1 border rounded-lg text-sm">←</button><button onclick="calMonthOffset=0;render()" class="px-3 py-1 border rounded-lg text-sm">Today</button><button onclick="calMonthOffset++;render()" class="px-3 py-1 border rounded-lg text-sm">→</button></div></div><div class="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-slate-500 mb-2"><div>Sun</div><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div></div><div class="grid grid-cols-7 gap-2">${cells}</div></section>`;
}
function openDayModal(iso) {
  const rec = loadData()[iso];
  document.getElementById('modalTitle').textContent = `Health Snapshot — ${iso}`;
  document.getElementById('modalBody').innerHTML = rec ? `<p>Steps: ${(rec.steps || 0).toLocaleString()} | Sleep: ${rec.sleepHours || 0}h | BPM: ${rec.restingBpm || '--'} | Stress: ${rec.stress || '--'}</p><p>Workout: ${rec.workout || 'None'}</p><p>Meals: ${(rec.meals || []).join(', ') || 'None'}</p>` : 'No data logged.';
  document.getElementById('modalJumpBtn').onclick = () => { document.getElementById('activeDate').value = iso; closeDayModal(); switchTab('overview'); };
  const m = document.getElementById('dayModal'); m.classList.remove('hidden'); m.classList.add('flex');
}
function closeDayModal() { const m = document.getElementById('dayModal'); m.classList.add('hidden'); m.classList.remove('flex'); }
