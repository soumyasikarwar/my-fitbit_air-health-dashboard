function renderGoals(app, day, iso) {
  const text = localStorage.getItem(GOALS_TEXT_KEY) || '';
  const plan = JSON.parse(localStorage.getItem(GOALS_PLAN_KEY) || 'null');

  app.innerHTML = `
    <div class="grid md:grid-cols-2 gap-6">
      <section class="bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-2xl p-5 space-y-3">
        <h2 class="font-bold">Written Goals</h2>
        <textarea id="goalsBox" rows="9" placeholder="Write anything—sleep targets, step ranges, energy goals..." class="w-full border rounded-xl p-3 text-sm bg-transparent dark:border-slate-700">${esc(text)}</textarea>
        <div class="flex gap-2">
          <button id="saveGoalsBtn" type="button" class="border dark:border-slate-700 text-sm px-3.5 py-2 rounded-xl">Save</button>
          <button id="buildPlanBtn" type="button" class="bg-teal-700 text-white text-sm font-semibold px-4 py-2 rounded-xl">Create Plan From Goals</button>
        </div>
      </section>
      <section class="bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-2xl p-5 space-y-3">
        <h2 class="font-bold">Action Plan (${esc(iso)})</h2>
        ${plan?.items?.length ? plan.items.map((it, i) => `
          <label class="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-sm">
            <input type="checkbox" data-idx="${i}" ${it.done ? 'checked' : ''} class="mt-1 plan-cb" />
            <span class="${it.done ? 'line-through text-slate-400' : ''}"><strong>[${esc(it.horizon)}]</strong> ${esc(it.text)}</span>
          </label>`).join('') : '<p class="text-sm text-slate-500">Write goals on the left and click Create Plan From Goals.</p>'}
      </section>
    </div>`;

  document.getElementById('saveGoalsBtn').onclick = () => {
    localStorage.setItem(GOALS_TEXT_KEY, document.getElementById('goalsBox').value);
    toast('Goals saved');
  };

  document.getElementById('buildPlanBtn').onclick = () => {
    const raw = document.getElementById('goalsBox').value.trim();
    localStorage.setItem(GOALS_TEXT_KEY, raw);
    const lines = raw.split(/\r?\n/).map(l => l.replace(/^[-*•\d.)\s]+/, '').trim()).filter(Boolean);
    const items = [];
    if (day.sick) items.push({ horizon: 'Today', text: 'Recovery day: prioritize rest and fluids.', done: false });
    lines.slice(0, 8).forEach((l, i) => items.push({ horizon: i === 0 ? 'Today' : 'This Week', text: l, done: false }));
    if (!items.length) items.push({ horizon: 'Today', text: 'Write one concrete goal in Written Goals.', done: false });
    localStorage.setItem(GOALS_PLAN_KEY, JSON.stringify({ items }));
    toast('Plan generated');
    render();
  };

  document.querySelectorAll('.plan-cb').forEach(cb => {
    cb.onchange = () => {
      const p = JSON.parse(localStorage.getItem(GOALS_PLAN_KEY) || '{"items":[]}');
      p.items[+cb.dataset.idx].done = cb.checked;
      localStorage.setItem(GOALS_PLAN_KEY, JSON.stringify(p));
      render();
    };
  });
}
