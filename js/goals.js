function renderGoals(app, data, goals, day, iso) {
  const notes = loadGoalsNotes();
  const savedPlan = loadSavedPlan();

  const planHtml = savedPlan && Array.isArray(savedPlan.items) && savedPlan.items.length
    ? `
      <div class="space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p class="text-xs uppercase tracking-wide text-teal-700 dark:text-teal-400 font-semibold">Generated Plan</p>
            <p class="text-xs text-slate-500 dark:text-slate-400">Updated ${escapeHtml(savedPlan.updatedAt)} • Focus: ${escapeHtml(savedPlan.focusSummary)}</p>
          </div>
          <button type="button" onclick="clearGeneratedPlan()" class="text-xs px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800">
            Clear Plan
          </button>
        </div>
        <div class="space-y-2">
          ${savedPlan.items.map((item, idx) => `
            <label class="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 cursor-pointer">
              <input type="checkbox" ${item.done ? 'checked' : ''} onchange="togglePlanItem(${idx})" class="mt-1 w-4 h-4 accent-teal-700" />
              <div class="text-sm">
                <span class="font-semibold text-teal-800 dark:text-teal-300">[${escapeHtml(item.horizon)}]</span>
                <span class="${item.done ? 'line-through text-slate-400' : ''}">${escapeHtml(item.text)}</span>
              </div>
            </label>
          `).join('')}
        </div>
      </div>
    `
    : `<p class="text-sm text-slate-500 dark:text-slate-400">Write your goals on the left and click <strong>Create Plan From My Goals</strong>. It will turn your notes—plus ${escapeHtml(iso)}'s readiness/vitals—into concrete steps.</p>`;

  app.innerHTML = `
    <div class="grid lg:grid-cols-2 gap-6">
      <section class="card p-5 space-y-4">
        <div class="flex items-center justify-between gap-2">
          <div>
            <h2 class="text-lg font-bold">My Written Goals</h2>
            <p class="text-xs text-slate-500 dark:text-slate-400">Write freely—no rigid boxes required.</p>
          </div>
          <button type="button" onclick="saveGoalsTextarea()" class="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800">
            Save Draft
          </button>
        </div>

        <textarea id="goalsTextarea" rows="10" placeholder="Example:
- Hit 8,000 steps most days without burning out
- Sleep 7.5h and keep resting BPM steady
- Rebuild workouts gently after sick days
- Stay on top of water and meals on busy work/study days"
          class="w-full border border-slate-300 dark:border-slate-700 rounded-xl p-3 text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-teal-600">${escapeHtml(notes)}</textarea>

        <div class="flex flex-wrap gap-2">
          <button type="button" onclick="generatePlanFromGoals()" class="bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold px-4 py-2.5 rounded-xl">
            Create Plan From My Goals
          </button>
        </div>
      </section>

      <section class="card p-5 space-y-4">
        <h2 class="text-lg font-bold">Actionable Plan</h2>
        ${planHtml}
      </section>
    </div>
  `;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function saveGoalsTextarea() {
  const el = document.getElementById('goalsTextarea');
  if (!el) return;
  saveGoalsNotes(el.value);
  showToast('Goals saved');
}

function generatePlanFromGoals() {
  const el = document.getElementById('goalsTextarea');
  const rawText = (el ? el.value : loadGoalsNotes()).trim();
  saveGoalsNotes(rawText);

  const data = loadData();
  const goals = loadGoals();
  const iso = getActiveDate();
  const day = ensureDay(data, iso);

  const lines = rawText
    .split(/\r?\n/)
    .map(l => l.replace(/^[-*•\d.)\s]+/, '').trim())
    .filter(Boolean);

  const lower = rawText.toLowerCase();
  const items = [];

  if (day.sick) {
    items.push({ horizon: 'Today', text: 'Recovery first: swap intense workouts for rest, fluids, and logged meds.', done: false });
  } else if (Number(day.skinTemp) >= 0.5) {
    items.push({ horizon: 'Today', text: `Skin temp is +${day.skinTemp}°C — keep intensity moderate and check energy before lifting.`, done: false });
  }

  lines.slice(0, 6).forEach((line, i) => {
    const horizon = i === 0 ? 'Today' : i < 3 ? 'This Week' : 'Ongoing';
    items.push({ horizon, text: line, done: false });
  });

  if (lower.includes('sleep') || lower.includes('rest')) {
    items.push({ horizon: 'Nightly', text: `Protect a ${goals.sleepHours || 7.5}h sleep window with a 30-minute wind-down before bed.`, done: false });
  }
  if (lower.includes('step') || lower.includes('walk') || lower.includes('workout')) {
    const targetSteps = Number(goals.steps) || 8000;
    items.push({ horizon: 'Daily', text: `Anchor movement with a short walk after meals toward ${targetSteps.toLocaleString()} steps.`, done: false });
  }
  if (lower.includes('water') || lower.includes('hydrat')) {
    items.push({ horizon: 'Daily', text: `Track ${goals.waterGlasses || 8} glasses of water in Quick Check-In.`, done: false });
  }

  if (!items.length) {
    items.push({ horizon: 'Today', text: `Log your baseline check-in for ${iso} and write 1–2 priorities in My Written Goals.`, done: false });
  }

  const focuses = [];
  if (lower.includes('sleep')) focuses.push('Sleep');
  if (lower.includes('step') || lower.includes('workout')) focuses.push('Movement');
  if (lower.includes('stress') || lower.includes('calm')) focuses.push('Stress');
  if (day.sick) focuses.push('Recovery');

  saveGeneratedPlan({
    updatedAt: new Date().toLocaleString(),
    focusSummary: focuses.length ? focuses.join(', ') : 'Personal Priorities',
    items
  });

  showToast('Plan created from your goals!');
  render();
}

function togglePlanItem(idx) {
  const plan = loadSavedPlan();
  if (!plan || !Array.isArray(plan.items) || !plan.items[idx]) return;
  plan.items[idx].done = !plan.items[idx].done;
  saveGeneratedPlan(plan);
  render();
}

function clearGeneratedPlan() {
  localStorage.removeItem(GOALS_PLAN_KEY);
  showToast('Plan cleared');
  render();
}
