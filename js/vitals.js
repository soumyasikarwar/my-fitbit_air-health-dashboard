function renderVitals(app, data, day, iso) {
  const dates = Object.keys(data).sort().slice(-14);
  const avg = fn => dates.length ? (dates.reduce((a, d) => a + (fn(data[d]) || 0), 0) / dates.length).toFixed(1) : '--';
  const sleepAvg = avg(d => d.sleepHours), bpmAvg = avg(d => d.restingBpm), hrvAvg = avg(d => d.hrv), spo2Avg = avg(d => d.spo2), stressAvg = avg(d => d.stress), tempAvg = avg(d => d.skinTemp);

  app.innerHTML = `
    <section class="card p-5 space-y-2">
      <h2 class="text-base font-bold">Plain-English Readings (14-Day Averages)</h2>
      <ul class="list-disc pl-5 text-sm space-y-1">
        <li><strong>Sleep (${sleepAvg}h):</strong> ${sleepAvg >= 7 ? 'Healthy duration overall.' : 'Below 7h — recovery may lag.'}</li>
        <li><strong>Heart &amp; HRV (${bpmAvg} bpm / ${hrvAvg} ms):</strong> ${bpmAvg <= 65 ? 'Calm resting heart rate.' : 'Elevated resting rate — watch fatigue or illness.'}</li>
        <li><strong>SpO₂ (${spo2Avg}%):</strong> ${spo2Avg >= 96 ? 'Normal oxygenation range.' : 'Worth double-checking with your sensor.'}</li>
        <li><strong>Stress (${stressAvg}/100) &amp; Skin Temp (${tempAvg >= 0 ? '+' : ''}${tempAvg}°C):</strong> ${tempAvg >= 0.5 ? 'Temperature drift suggests possible strain or fever.' : 'Baseline looks mostly steady.'}</li>
      </ul>
    </section>
    <div class="grid md:grid-cols-2 gap-6">
      <section class="card p-5"><h3 class="text-base font-bold mb-3">Sleep Duration</h3><canvas id="sleepChart" height="200"></canvas></section>
      <section class="card p-5"><h3 class="text-base font-bold mb-3">Resting BPM &amp; HRV</h3><canvas id="heartChart" height="200"></canvas></section>
      <section class="card p-5"><h3 class="text-base font-bold mb-3">SpO₂ &amp; Stress</h3><canvas id="spo2Chart" height="200"></canvas></section>
      <section class="card p-5"><h3 class="text-base font-bold mb-3">Skin Temp Δ (°C)</h3><canvas id="tempChart" height="200"></canvas></section>
    </div>`;

  const labels = dates.map(d => d.slice(5));
  charts.sleep = new Chart(document.getElementById('sleepChart'), { type: 'bar', data: { labels, datasets: [{ label: 'Hours', data: dates.map(d => data[d].sleepHours || 0), backgroundColor: '#4f46e5', borderRadius: 6 }] } });
  charts.heart = new Chart(document.getElementById('heartChart'), { type: 'line', data: { labels, datasets: [{ label: 'BPM', data: dates.map(d => data[d].restingBpm || null), borderColor: '#e11d48' }, { label: 'HRV', data: dates.map(d => data[d].hrv || null), borderColor: '#0f766e' }] } });
  charts.spo2 = new Chart(document.getElementById('spo2Chart'), { type: 'line', data: { labels, datasets: [{ label: 'SpO₂ %', data: dates.map(d => data[d].spo2 || null), borderColor: '#0284c7' }, { label: 'Stress', data: dates.map(d => data[d].stress || null), borderColor: '#f59e0b' }] } });
  charts.temp = new Chart(document.getElementById('tempChart'), { type: 'bar', data: { labels, datasets: [{ label: 'Temp Δ', data: dates.map(d => data[d].skinTemp || 0), backgroundColor: '#14b8a6' }] } });
}
