/**
 * Estimates a WHOOP/Garmin-style Fitness Age from recent non-sick daily metrics.
 * Uses rolling averages (up to 30 recent non-sick days) for RHR, HRV, Steps, and Sleep.
 */
function computeFitnessAge(days, chronologicalAge) {
  const age = Number(chronologicalAge);
  if (!Number.isFinite(age) || age < 13 || age > 110) return null;

  const recent = Object.values(days || {})
    .filter(d => d && d.date && !d.sick)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 30);

  const avgOf = (key) => {
    const vals = recent.map(d => Number(d[key])).filter(v => Number.isFinite(v) && v > 0);
    return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
  };

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const factors = [];

  const avgRhr = avgOf('restingBpm');
  if (avgRhr !== null) {
    const impact = clamp((avgRhr - 65) * 0.25, -4.0, 4.0);
    factors.push({
      key: 'restingBpm',
      label: 'Resting BPM',
      avg: `${avgRhr.toFixed(1)} bpm`,
      impact: +impact.toFixed(1),
      tip: avgRhr <= 65 ? 'Strong aerobic baseline' : 'Aim for lower RHR via Zone 2 cardio'
    });
  }

  const avgHrv = avgOf('hrv');
  if (avgHrv !== null) {
    const expectedHrv = Math.max(25, 65 - (age - 25) * 0.6);
    const impact = clamp(((expectedHrv - avgHrv) / 5) * 0.4, -3.5, 3.5);
    factors.push({
      key: 'hrv',
      label: 'HRV',
      avg: `${avgHrv.toFixed(0)} ms`,
      impact: +impact.toFixed(1),
      tip: avgHrv >= expectedHrv ? 'Above age-adjusted HRV norm' : 'Prioritize recovery & sleep consistency'
    });
  }

  const avgSteps = avgOf('steps');
  if (avgSteps !== null) {
    const impact = clamp(((8000 - avgSteps) / 1000) * 0.4, -2.5, 2.5);
    factors.push({
      key: 'steps',
      label: 'Daily Steps',
      avg: `${Math.round(avgSteps).toLocaleString()}`,
      impact: +impact.toFixed(1),
      tip: avgSteps >= 8000 ? 'Consistent daily movement' : 'Target 8,000+ steps/day'
    });
  }

  const avgSleep = avgOf('sleepHours');
  if (avgSleep !== null) {
    let impact = 0;
    if (avgSleep >= 7.0 && avgSleep <= 8.5) impact = -1.0;
    else if (avgSleep < 6.5) impact = clamp((6.5 - avgSleep) * 1.5, 0, 2.5);
    else if (avgSleep > 9.0) impact = 0.5;
    factors.push({
      key: 'sleepHours',
      label: 'Sleep',
      avg: `${avgSleep.toFixed(1)} h`,
      impact: +impact.toFixed(1),
      tip: avgSleep >= 7.0 && avgSleep <= 8.5 ? 'Optimal 7–8.5h sleep window' : 'Aim for 7–8.5h per night'
    });
  }

  if (!factors.length) return null;

  const rawDelta = factors.reduce((sum, f) => sum + f.impact, 0);
  const delta = +clamp(rawDelta, -10, 10).toFixed(1);
  const fitnessAge = +Math.max(18, age + delta).toFixed(1);

  return {
    chronologicalAge: age,
    fitnessAge,
    delta,
    sampleDays: recent.length,
    factors
  };
}
