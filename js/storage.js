const GOALS_NOTES_KEY = 'wellspace_goals_notes_v1';
const GOALS_PLAN_KEY = 'wellspace_goals_plan_v1';

function loadGoalsNotes() {
  return localStorage.getItem(GOALS_NOTES_KEY) || '';
}

function saveGoalsNotes(text) {
  localStorage.setItem(GOALS_NOTES_KEY, text);
}

function loadSavedPlan() {
  try {
    return JSON.parse(localStorage.getItem(GOALS_PLAN_KEY) || 'null');
  } catch (e) {
    return null;
  }
}

function saveGeneratedPlan(planObj) {
  localStorage.setItem(GOALS_PLAN_KEY, JSON.stringify(planObj));
}
