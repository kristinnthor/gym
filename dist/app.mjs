import {
  allEquipment, bandRunLane, buildWorkout, canSetLoad, canSwap, defaultEquipment, describeBlock,
  exercises, fitMovesToEquipment, gymEquipment, homeEquipment, initialMoves, intensityOptions,
  sessionTypes, shuffleMoves, swapMove, validMoves,
} from './workouts.mjs?v=15';
import { historySyncTag, readWorkouts, saveWorkout, syncWorkouts } from './history.mjs?v=15';

const $ = selector => document.querySelector(selector);
const guest = location.pathname === '/guest';
const storageSuffix = guest ? '-guest' : '';
const key = `gym-shuffle-workout-v1${storageSuffix}`;
const starsKey = `gym-shuffle-stars-v1${storageSuffix}`;
const durationOptions = [40, 50, 60];
const effortOptions = ['easy', 'steady'];
const workoutDialog = $('#session-dialog');
const exerciseDialog = $('#exercise-dialog');
const equipmentDialog = $('#equipment-dialog');
const endDialog = $('#end-dialog');
const sessionModes = $('#session-modes');
const checklistItems = $('#checklist-items');
const finishChecklist = $('#finish-checklist');
const typeSelect = $('#session-type');
const tabLinks = document.querySelectorAll('[data-tab]');
let timerInterval;
let installPrompt;
let libraryFilter = 'All';
let historyRefresh;
let finishingWorkout = false;
let pendingShuffle = null;

const defaultState = {
  duration: 40, effort: 'easy', type: 'balanced', ids: initialMoves(), equipment: defaultEquipment,
  homeEquipment: [], moveSettings: {}, sessionMode: 'timer', session: null,
};
const state = restore();
const starred = restoreStars();
const dateLabel = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Atlantic/Reykjavik' });

function selectedEquipment(plan) {
  return plan.type === 'home' ? plan.homeEquipment : plan.equipment;
}

function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (!saved || !durationOptions.includes(saved.duration) || !effortOptions.includes(saved.effort)) return defaultState;
    saved.type = Object.hasOwn(sessionTypes, saved.type) ? saved.type : 'balanced';
    saved.sessionMode = saved.sessionMode === 'checklist' ? 'checklist' : 'timer';
    if (!validMoves(saved.ids, saved.type)) return defaultState;
    saved.equipment = Array.isArray(saved.equipment)
      ? allEquipment.filter(id => saved.equipment.includes(id))
      : defaultEquipment;
    saved.homeEquipment = Array.isArray(saved.homeEquipment)
      ? homeEquipment.filter(id => saved.homeEquipment.includes(id))
      : [];
    saved.moveSettings = Object.fromEntries(Object.entries(saved.moveSettings || {})
      .filter(([id, value]) => Object.hasOwn(exercises, id) && value && typeof value === 'object')
      .map(([id, value]) => [id, {
        intensity: Object.hasOwn(intensityOptions, value.intensity) ? value.intensity : '',
        weight: Number.isFinite(value.weight) && value.weight > 0 ? value.weight : null,
      }]));
    saved.ids = fitMovesToEquipment(saved.ids, selectedEquipment(saved), saved.type);
    const session = saved.session;
    const workout = buildWorkout(saved.ids, saved.duration, saved.effort, selectedEquipment(saved), saved.type);
    if (!session || !Number.isInteger(session.index) || session.index < 0 || session.index >= workout.length
      || !Number.isFinite(session.remaining) || session.remaining < 0
      || session.remaining > workout[session.index].minutes * 60_000
      || (session.deadline !== null && !Number.isFinite(session.deadline))) {
      saved.session = null;
    } else {
      session.workoutId ??= crypto.randomUUID();
      session.startedAt ??= null;
      session.completedSteps = Array.isArray(session.completedSteps)
        ? [...new Set(session.completedSteps.filter(index => Number.isInteger(index) && index >= 0 && index < workout.length))]
        : Array.from({ length: session.index }, (_, index) => index);
    }
    return saved;
  } catch {
    return defaultState;
  }
}

function restoreStars() {
  try {
    const list = JSON.parse(localStorage.getItem(starsKey));
    return new Set(Array.isArray(list) ? list.filter(id => Object.hasOwn(exercises, id)) : []);
  } catch {
    return new Set();
  }
}

function persist() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    // The app still works for this visit with storage disabled.
  }
}

function currentWorkout() {
  return buildWorkout(state.ids, state.duration, state.effort, selectedEquipment(state), state.type, state.moveSettings);
}

function announce(message) {
  $('#status').textContent = message;
}

function art(move, { decorative = false, large = false } = {}) {
  const image = move.image ? `${move.image}?v=15` : `${move.art.join('-')}.jpg`;
  return `<img class="art${large ? ' detail-art' : ''}" src="./assets/${image}" alt="${decorative ? '' : move.alt}" decoding="async">`;
}

function moveLabel(move) {
  return `<span class="move-copy"><strong class="move-title">${move.name}</strong><span class="move-meta">${move.equipment} · ${move.group}</span></span>`;
}

function starButton(id, detailed = false) {
  const selected = starred.has(id);
  return `<button class="star-button${detailed ? ' detail-star' : ''}" type="button" data-star="${id}"
    aria-pressed="${selected}" aria-label="Star ${exercises[id].name}"><span aria-hidden="true">${selected ? '★' : '☆'}</span>
    ${detailed ? `<span>${selected ? 'Starred' : 'Star exercise'}</span>` : ''}</button>`;
}

function blockLabel(item) {
  return `${item.equipment} · ${item.minutes} min · ${item.prescription}`;
}

function renderWorkout() {
  const workout = currentWorkout();
  const phases = new Map(workout.map(item => [item.phase, item.phaseLabel]));
  const sessionType = sessionTypes[state.type];
  typeSelect.value = state.type;
  typeSelect.disabled = Boolean(state.session);
  $('#session-kind').textContent = sessionType.label;
  $('#type-hint').textContent = sessionType.hint;
  $('#plan-length').textContent = `${state.duration} min total`;
  $('#phase-summary').innerHTML = [...phases].map(([id, name]) => {
    const minutes = workout.filter(item => item.phase === id).reduce((total, item) => total + item.minutes, 0);
    return `<div class="phase-chip"><strong>${minutes} min</strong><span>${name}</span></div>`;
  }).join('');

  $('#plan').innerHTML = [...phases].map(([id, name]) => {
    const rows = workout.map((item, index) => {
      if (item.phase !== id) return '';
      const { move } = item;
      return `<div class="move-row">
        <button class="move-open" type="button" data-exercise="${item.id}" data-step="${index}" aria-label="View guide for ${move.name}">
          ${art(move, { decorative: true })}
          <span class="move-copy"><strong class="move-title">${move.name}</strong><span class="move-meta">${blockLabel(item)}</span></span>
        </button>
        <button class="swap-button" type="button" data-swap="${index}" aria-label="Swap ${move.name}" ${state.session || !canSwap(item.id, item.slot, selectedEquipment(state), state.type) ? 'disabled' : ''}><span aria-hidden="true">↻</span> Swap</button>
      </div>`;
    }).join('');
    return `<section class="phase-group" aria-label="${name}"><div class="phase-heading"><h3>${name}</h3></div>${rows}</section>`;
  }).join('');
  $('#effort-hint').textContent = state.session
    ? 'Finish or end the current workout to edit its setup.'
    : state.effort === 'easy'
      ? 'Start with one light set. Take the rest of the block as needed.'
      : 'Use manageable weights and rest between sets.';
  document.querySelectorAll('input[name="duration"], input[name="effort"]').forEach(input => {
    input.checked = input.value === String(state[input.name]);
    input.disabled = Boolean(state.session);
  });
  $('#resume-workout').hidden = !state.session;
  $('#active-workout-note').hidden = !state.session;
  $('#edit-equipment').disabled = Boolean(state.session);
  const count = selectedEquipment(state).length;
  $('#equipment-count').textContent = state.type === 'home'
    ? (count ? `${count} selected` : 'No gear needed')
    : `${count} of ${allEquipment.length} free`;
  $('#start-workout-text').textContent = state.session ? 'Resume workout' : 'Start workout';
}

function updateWorkout(message) {
  persist();
  renderWorkout();
  $('#plan-note').hidden = true;
  if (message) announce(message);
}

function exerciseTargets(move, id, item, step) {
  const settings = state.moveSettings[id] || {};
  const options = Object.entries(intensityOptions).map(([value, label]) =>
    `<option value="${value}" ${settings.intensity === value ? 'selected' : ''}>${label}</option>`).join('');
  const load = canSetLoad(move, item ? selectedEquipment(state) : undefined)
    ? `<label><span>Weight (kg) <small>${move.load}</small></span>
        <input data-weight type="number" inputmode="decimal" min="0" step="any" value="${settings.weight || ''}" placeholder="Optional">
       </label>`
    : '';
  const prescription = item?.prescription || describeBlock(move, 'library', state.effort, settings);
  return `<fieldset class="exercise-targets" data-targets="${id}" ${item ? `data-target-step="${step}"` : ''}>
    <legend>Exercise targets</legend>
    <div class="target-fields">
      <label><span>Intensity</span><select data-intensity><option value="">Use session effort</option>${options}</select></label>
      ${load}
    </div>
    <p class="target-prescription" data-target-prescription aria-live="polite">${prescription}</p>
  </fieldset>`;
}

function detail(move, { item, id, step, titleId = 'exercise-name', session = false } = {}) {
  const equipment = item
    ? `${item.equipment} · ${item.minutes} min`
    : `${move.equipment} · ${move.group}`;
  const techniqueSource = move.link
    ? `<a class="technique-link" href="${move.link}" target="_blank" rel="noopener noreferrer">Concept2 technique guide (online)</a>`
    : '';
  let tip = '';
  if (item?.section === 'strength') tip = 'Use the block for setup, sets and rest. Finish each set with a few reps left.';
  if (item?.section === 'warmup') tip = 'Start gently and let your breathing rise gradually.';
  if (item?.section === 'cooldown') tip = 'Ease the pace down until your breathing settles.';
  if (item?.section === 'circuit') tip = 'Use a comfortable pace. Rest for the remainder of the block as needed.';
  const adjustable = !['warmup', 'cooldown'].includes(item?.section);
  return `<h2 id="${titleId}" tabindex="-1">${move.name}</h2>
    <p class="detail-meta">${equipment}</p>
    ${move.aliases ? `<p class="exercise-alias">${move.aliases[0]}</p>` : ''}
    ${session ? '' : starButton(id, true)}
    ${adjustable ? exerciseTargets(move, id, item, step) : `<p class="block-tip">${item.prescription}</p>`}
    ${art(move, { large: true })}
    <ol class="form-cues">${move.cues.map(cue => `<li>${cue}</li>`).join('')}</ol>
    ${tip ? `<p class="block-tip">${tip}</p>` : ''}
    ${session ? '' : techniqueSource}`;
}

function searchable(value) {
  return value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/[’']/g, '');
}

function renderLibrary() {
  const term = searchable($('#exercise-search').value.trim());
  const matches = Object.entries(exercises).filter(([id, move]) => {
    const category = move.group === 'Cardio' ? 'Cardio' : 'Strength';
    const matchesFilter = libraryFilter === 'All' || libraryFilter === category || (libraryFilter === 'Starred' && starred.has(id));
    return matchesFilter
      && searchable([move.name, move.group, move.equipment, ...(move.aliases || [])].join(' ')).includes(term);
  });
  $('#exercise-library').innerHTML = matches.map(([id, move]) => `
    <div class="library-tile">
      <button class="library-card" type="button" data-exercise="${id}" aria-label="View guide for ${move.name}">
        ${art(move, { decorative: true })}
        ${moveLabel(move)}
      </button>
      ${starButton(id)}
    </div>`).join('');
  $('#empty-library').hidden = matches.length > 0;
  $('#empty-library').textContent = libraryFilter === 'Starred' && !term
    ? 'Star an exercise to save it here for later.'
    : 'No matching exercises. Try another name or equipment.';
}

function toggleStar(id, inDialog) {
  if (starred.has(id)) starred.delete(id);
  else starred.add(id);
  try {
    localStorage.setItem(starsKey, JSON.stringify([...starred]));
    announce(`${exercises[id].name} ${starred.has(id) ? 'starred' : 'removed from starred exercises'}.`);
  } catch {
    announce('Could not save stars on this device.');
  }
  renderLibrary();
  if (inDialog) {
    const previous = exerciseDialog.querySelector('[data-star]');
    previous.outerHTML = starButton(id, true);
    exerciseDialog.querySelector('[data-star]').focus({ preventScroll: true });
  } else {
    const updated = $('#exercise-library').querySelector(`[data-star="${id}"]`);
    (updated || $('#library-filters').querySelector('[aria-pressed="true"]')).focus({ preventScroll: true });
  }
}

function historyCard(workout) {
  const type = Object.hasOwn(sessionTypes, workout.type) ? sessionTypes[workout.type].label : 'Workout';
  const completed = new Date(workout.completedAt);
  const day = dateLabel.format(new Date(workout.startedAt || workout.completedAt));
  const elapsed = workout.startedAt ? Math.floor((completed - new Date(workout.startedAt)) / 60_000) : null;
  const elapsedLabel = elapsed >= 1 && elapsed <= 240 ? ` · ${elapsed} min elapsed` : '';
  const moves = new Map();
  for (const id of workout.exerciseIds) {
    if (Object.hasOwn(exercises, id)) moves.set(id, (moves.get(id) || 0) + 1);
  }
  const status = guest ? 'Saved on this device' : workout.synced ? 'Synced' : 'Waiting to sync';
  return `<details class="history-card">
    <summary><span><strong>${type}</strong><span class="move-meta">${day} · ${workout.plannedMinutes} min planned${elapsedLabel}</span></span>
      <span class="history-badge${guest || workout.synced ? '' : ' pending'}">${status}</span>
    </summary>
    <ul>${[...moves].map(([id, count]) => `<li><button class="text-button" type="button" data-exercise="${id}">${exercises[id].name}</button>${count > 1 ? ` ×${count}` : ''}</li>`).join('')}</ul>
  </details>`;
}

async function renderHistory(syncFailed = false) {
  const workouts = await readWorkouts({ guest });
  workouts.sort((left, right) => right.completedAt.localeCompare(left.completedAt));
  $('#history-list').innerHTML = workouts.map(historyCard).join('');
  const pending = guest ? 0 : workouts.filter(workout => !workout.synced).length;
  $('#empty-history').hidden = workouts.length > 0 || syncFailed;
  $('#history-status').textContent = pending
    ? `${pending} ${pending === 1 ? 'workout waiting' : 'workouts waiting'} to sync. Open Gym Shuffle online to retry.`
    : syncFailed ? 'Online history is unavailable. Showing workouts saved on this device.' : '';
}

function refreshHistory() {
  if (!historyRefresh) {
    historyRefresh = (async () => {
      let syncFailed = !guest && !navigator.onLine;
      if (!guest && !syncFailed) {
        try {
          const viewer = await syncWorkouts({ pull: true });
          $('#manage-access').hidden = !viewer?.canManageSharing;
          $('#direct-google').hidden = !viewer?.canManageSharing || viewer?.googleSession;
          $('#google-sign-out').hidden = !viewer?.googleSession;
        }
        catch { syncFailed = true; }
      }
      await renderHistory(syncFailed);
    })().catch(() => {
      $('#history-status').textContent = 'Could not open workout history on this device.';
    }).finally(() => { historyRefresh = null; });
  }
  return historyRefresh;
}

async function scheduleHistorySync() {
  const registration = await navigator.serviceWorker?.getRegistration();
  if (registration?.sync) await registration.sync.register(historySyncTag);
}

function route(focusHeading = false) {
  const tab = ['#library', '#history'].includes(location.hash) ? location.hash.slice(1) : 'workout';
  for (const view of ['workout', 'library', 'history']) {
    $(`#${view}-view`).hidden = tab !== view;
  }
  tabLinks.forEach(link => {
    if (link.dataset.tab === tab) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (focusHeading) {
    $(tab === 'workout' ? '#plan-title' : `#${tab}-title`).focus({ preventScroll: true });
    scrollTo(0, 0);
  }
  if (tab === 'history') refreshHistory();
}

function initializeSession(index) {
  const details = state.session || { workoutId: crypto.randomUUID(), startedAt: new Date().toISOString(), completedSteps: [] };
  state.session = { ...details, index, remaining: currentWorkout()[index].minutes * 60_000, deadline: null };
  persist();
}

function timeRemaining() {
  const { remaining, deadline } = state.session;
  return deadline === null ? remaining : Math.max(0, deadline - Date.now());
}

function renderTime() {
  if (!state.session) return;
  const remaining = timeRemaining();
  if (!remaining && state.session.deadline !== null) {
    state.session.remaining = 0;
    state.session.deadline = null;
    persist();
    announce('Time is up for this block.');
  }
  const seconds = Math.ceil(remaining / 1000);
  $('#timer-value').textContent = `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`;
  $('#timer-toggle').textContent = state.session.deadline !== null ? 'Pause timer' : remaining ? 'Start timer' : 'Restart timer';
  $('#timer-label').textContent = remaining ? 'Time left in this block' : 'Block complete';
}

function updateTimerInterval() {
  clearInterval(timerInterval);
  if (workoutDialog.open && state.session && state.sessionMode === 'timer') {
    timerInterval = setInterval(renderTime, 250);
  }
}

function renderProgress(label, value, total) {
  $('#session-progress-label').textContent = label;
  const progress = $('#session-progress-bar');
  progress.max = total;
  progress.value = value;
}

function renderChecklistProgress(total) {
  const count = state.session.completedSteps.length;
  renderProgress(`${count} of ${total} done`, count, total);
  finishChecklist.disabled = count === 0 || finishingWorkout;
}

function renderChecklist(workout) {
  const phases = new Map();
  for (const [index, item] of workout.entries()) {
    const { move, phase, phaseLabel } = item;
    if (!phases.has(phase)) phases.set(phase, { label: phaseLabel, rows: [] });
    const checked = state.session.completedSteps.includes(index);
    phases.get(phase).rows.push(`<li class="checklist-row">
      <button class="checklist-guide" type="button" data-exercise="${item.id}" data-step="${index}" aria-label="View guide for ${move.name}, ${phaseLabel}">
        <strong>${move.name}</strong><small>${item.prescription}</small>
      </button>
      <button class="outline-button exercise-check" type="button" data-check-step="${index}" aria-pressed="${checked}" aria-label="Mark ${move.name} done, ${phaseLabel}"><span aria-hidden="true">✓</span></button>
    </li>`);
  }
  checklistItems.innerHTML = [...phases.values()].map(({ label, rows }) =>
    `<section class="checklist-phase" aria-label="${label}"><h3>${label}</h3><ul>${rows.join('')}</ul></section>`).join('');
  renderChecklistProgress(workout.length);
}

function nextUnfinishedStep(workout) {
  const { index, completedSteps } = state.session;
  return workout.findIndex((_, step) => step !== index && !completedSteps.includes(step));
}

function renderSession() {
  const checklist = state.sessionMode === 'checklist';
  sessionModes.hidden = !state.session;
  $('#session-progress').hidden = !state.session;
  $('#session-nav').hidden = !state.session;
  $('#timer-controls').hidden = !state.session || checklist;
  $('#session-checklist').hidden = !state.session || !checklist;
  $('#session-done').hidden = !!state.session;
  if (!state.session) {
    $('#session-move').innerHTML = '<h2 id="session-title" tabindex="-1">Workout saved</h2><p class="block-tip">You can find it in your workout history.</p>';
    return;
  }
  for (const button of sessionModes.querySelectorAll('[data-session-mode]')) {
    button.setAttribute('aria-pressed', String(button.dataset.sessionMode === state.sessionMode));
  }
  $('#previous-step').hidden = checklist;
  const workout = currentWorkout();
  if (checklist) {
    $('#session-move').innerHTML = '<h2 id="session-title" tabindex="-1">Workout checklist</h2>';
    renderChecklist(workout);
    return;
  }
  const { index } = state.session;
  const item = workout[index];
  renderProgress(`${item.phaseLabel} · Block ${index + 1} of ${workout.length}`, index + 1, workout.length);
  $('#session-move').innerHTML = detail(item.move, { id: item.id, item, step: index, titleId: 'session-title', session: true });
  $('#previous-step').disabled = index === 0;
  $('#next-step').textContent = nextUnfinishedStep(workout) === -1 ? 'Finish workout' : 'Next move';
  renderTime();
}

async function finishWorkout() {
  if (finishingWorkout || !state.session?.completedSteps.length) return;
  const { workoutId, startedAt, completedSteps } = state.session;
  const exerciseIds = currentWorkout().filter((_, index) => completedSteps.includes(index)).map(item => item.id);
  finishingWorkout = true;
  const controls = [$('#next-step'), $('#end-session'), finishChecklist];
  controls.forEach(button => { button.disabled = true; });
  $('#session-error').hidden = true;
  try {
    await saveWorkout({
      id: workoutId,
      startedAt,
      completedAt: new Date().toISOString(),
      type: state.type,
      effort: state.effort,
      plannedMinutes: state.duration,
      exerciseIds,
    }, { guest });
    state.session = null;
    updateWorkout('Workout saved to this device.');
    if (!guest) scheduleHistorySync().catch(() => {});
    refreshHistory();
  } catch {
    $('#session-error').textContent = 'Could not save this workout. Try again before closing it.';
    $('#session-error').hidden = false;
    return;
  } finally {
    finishingWorkout = false;
    controls.forEach(button => { button.disabled = false; });
  }
  renderSession();
  updateTimerInterval();
  $('#session-title').focus({ preventScroll: true });
  workoutDialog.scrollTop = 0;
}

function showSessionStep(index) {
  initializeSession(index);
  renderSession();
  $('#session-title').focus({ preventScroll: true });
  workoutDialog.scrollTop = 0;
}

function revealWorkoutPlan() {
  if (matchMedia('(max-width: 680px)').matches) $('#plan-title').focus();
}

function applyShuffle(picks) {
  state.ids = picks;
  updateWorkout(`A new ${state.duration}-minute workout is ready.`);
  revealWorkoutPlan();
}

function requestEndWorkout(picks = null) {
  if (!state.session || finishingWorkout) return;
  pendingShuffle = picks;
  $('#end-title').textContent = picks ? 'Shuffle a new workout?' : 'End this workout?';
  $('#end-description').textContent = picks
    ? 'This replaces your in-progress workout and clears its timer and unfinished progress.'
    : 'This clears the current timer and progress through the workout.';
  $('#confirm-end').textContent = picks ? 'Shuffle new workout' : 'End workout';
  endDialog.showModal();
}

$('#shuffle').addEventListener('click', () => {
  const picks = shuffleMoves(state.ids, selectedEquipment(state), state.type);
  if (picks.every((id, index) => id === state.ids[index])) {
    const message = 'This equipment selection has one workout combination.';
    $('#plan-note').textContent = message;
    $('#plan-note').hidden = false;
    announce(message);
    revealWorkoutPlan();
    return;
  }
  if (state.session) requestEndWorkout(picks);
  else applyShuffle(picks);
});

typeSelect.innerHTML = Object.entries(sessionTypes).map(([id, type]) => `<option value="${id}">${type.label}</option>`).join('');
typeSelect.addEventListener('change', () => {
  state.type = typeSelect.value;
  state.ids = shuffleMoves([], selectedEquipment(state), state.type);
  updateWorkout(`${sessionTypes[state.type].label} workout ready. ${state.duration} minutes.`);
});

document.querySelectorAll('input[name="duration"], input[name="effort"]').forEach(input => {
  input.addEventListener('change', () => {
    state[input.name] = input.name === 'duration' ? Number(input.value) : input.value;
    updateWorkout(`Workout updated for ${state.duration} minutes at ${state.effort} effort.`);
  });
});

$('#plan').addEventListener('click', event => {
  const button = event.target.closest('[data-swap]');
  if (!button || state.session) return;
  const index = Number(button.dataset.swap);
  const { slot } = currentWorkout()[index];
  state.ids = swapMove(state.ids, slot, selectedEquipment(state), state.type);
  updateWorkout(`Swapped to ${exercises[state.ids[slot]].name}.`);
  const swap = document.querySelector(`[data-swap="${index}"]`);
  (swap.disabled ? document.querySelector(`[data-step="${index}"]`) : swap).focus({ preventScroll: true });
});

const equipmentOptions = $('#equipment-options');
const equipmentInputs = () => [...equipmentOptions.querySelectorAll('input')];

$('#edit-equipment').addEventListener('click', () => {
  const home = state.type === 'home';
  $('#equipment-title').textContent = home ? 'Home equipment' : 'What’s free?';
  $('#equipment-help').textContent = home
    ? 'Equipment is optional. Select the gear you want to use, or leave everything unchecked for a bodyweight workout.'
    : 'Check what you can use today. For band runs, check that a partner and a clear lane are available, too.';
  equipmentOptions.innerHTML = (home ? homeEquipment : allEquipment).map(id => `
    <label class="equipment-choice"><input type="checkbox" value="${id}"> <span>${gymEquipment[id]}</span></label>`).join('');
  equipmentInputs().forEach(input => { input.checked = selectedEquipment(state).includes(input.value); });
  equipmentDialog.showModal();
  $('#equipment-title').focus({ preventScroll: true });
});

$('#select-all-equipment').addEventListener('click', () => equipmentInputs().forEach(input => {
  if (input.value !== bandRunLane) input.checked = true;
}));
$('#clear-equipment').addEventListener('click', () => equipmentInputs().forEach(input => { input.checked = false; }));
$('#save-equipment').addEventListener('click', () => {
  const equipment = equipmentInputs().filter(input => input.checked).map(input => input.value);
  state[state.type === 'home' ? 'homeEquipment' : 'equipment'] = equipment;
  state.ids = fitMovesToEquipment(state.ids, equipment, state.type);
  updateWorkout(`Used ${equipment.length} available equipment choices to update your workout.`);
  equipmentDialog.close();
});

document.addEventListener('click', event => {
  const button = event.target.closest('[data-exercise]');
  if (button) {
    const step = 'step' in button.dataset ? Number(button.dataset.step) : undefined;
    const item = currentWorkout()[step];
    const id = button.dataset.exercise;
    $('#exercise-detail').innerHTML = detail(exercises[id], { item, id, step });
    exerciseDialog.showModal();
    $('#exercise-name').focus({ preventScroll: true });
  }
  const star = event.target.closest('[data-star]');
  if (star) toggleStar(star.dataset.star, exerciseDialog.open);
  const close = event.target.closest('[data-close]');
  if (close) close.closest('dialog').close();
});

document.addEventListener('input', event => {
  const input = event.target.closest('[data-intensity], [data-weight]');
  if (!input || !input.validity.valid) return;
  const targets = input.closest('[data-targets]');
  const id = targets.dataset.targets;
  const settings = state.moveSettings[id] ??= { intensity: '', weight: null };
  if (input.hasAttribute('data-intensity')) {
    settings.intensity = input.value;
  } else {
    settings.weight = input.valueAsNumber > 0 ? input.valueAsNumber : null;
  }
  persist();
  const workout = currentWorkout();
  const prescription = workout[Number(targets.dataset.targetStep)]?.prescription
    || describeBlock(exercises[id], 'library', state.effort, settings);
  targets.querySelector('[data-target-prescription]').textContent = prescription;
  for (const row of $('#plan').querySelectorAll(`[data-exercise="${id}"]`)) {
    row.querySelector('.move-meta').textContent = blockLabel(workout[Number(row.dataset.step)]);
  }
  if (workoutDialog.open && state.session && state.sessionMode === 'checklist') {
    for (const row of checklistItems.querySelectorAll(`[data-exercise="${id}"]`)) {
      row.querySelector('small').textContent = workout[Number(row.dataset.step)].prescription;
    }
  }
});

sessionModes.addEventListener('click', event => {
  const mode = event.target.closest('[data-session-mode]')?.dataset.sessionMode;
  const session = state.session;
  if (!session || finishingWorkout || !mode || mode === state.sessionMode) return;
  state.sessionMode = mode;
  let next = -1;
  if (mode === 'checklist') {
    session.remaining = timeRemaining();
    session.deadline = null;
  } else if (session.completedSteps.includes(session.index)) {
    next = nextUnfinishedStep(currentWorkout());
  }
  if (next === -1) persist();
  else initializeSession(next);
  renderSession();
  updateTimerInterval();
});

checklistItems.addEventListener('click', event => {
  const button = event.target.closest('[data-check-step]');
  if (!button || !state.session || finishingWorkout) return;
  const step = Number(button.dataset.checkStep);
  const checked = new Set(state.session.completedSteps);
  if (checked.has(step)) checked.delete(step);
  else checked.add(step);
  state.session.completedSteps = [...checked];
  persist();
  button.setAttribute('aria-pressed', String(checked.has(step)));
  renderChecklistProgress(currentWorkout().length);
});

function openWorkout() {
  if (!state.session) initializeSession(0);
  renderWorkout();
  renderSession();
  workoutDialog.showModal();
  $('#session-title').focus({ preventScroll: true });
  updateTimerInterval();
}

$('#start-workout').addEventListener('click', openWorkout);
$('#resume-workout').addEventListener('click', openWorkout);

workoutDialog.addEventListener('close', () => {
  clearInterval(timerInterval);
  if (document.activeElement === document.body) $('#start-workout').focus({ preventScroll: true });
});

$('#timer-toggle').addEventListener('click', () => {
  if (!state.session || finishingWorkout) return;
  const { index, deadline, remaining } = state.session;
  if (deadline !== null) {
    state.session.remaining = timeRemaining();
    state.session.deadline = null;
  } else {
    state.session.deadline = Date.now() + (remaining || currentWorkout()[index].minutes * 60_000);
  }
  persist();
  renderTime();
});

$('#next-step').addEventListener('click', () => {
  if (!state.session || finishingWorkout) return;
  const { index, completedSteps } = state.session;
  if (!completedSteps.includes(index)) completedSteps.push(index);
  const next = nextUnfinishedStep(currentWorkout());
  if (next === -1) {
    persist();
    finishWorkout();
  } else {
    showSessionStep(next);
  }
});
$('#previous-step').addEventListener('click', () => {
  if (state.session?.index > 0 && !finishingWorkout) showSessionStep(state.session.index - 1);
});
finishChecklist.addEventListener('click', finishWorkout);
$('#finish').addEventListener('click', () => workoutDialog.close());
$('#view-completed-history').addEventListener('click', () => workoutDialog.close());
$('#end-session').addEventListener('click', () => requestEndWorkout());
$('#confirm-end').addEventListener('click', () => {
  const picks = pendingShuffle;
  pendingShuffle = null;
  state.session = null;
  endDialog.close();
  if (workoutDialog.open) workoutDialog.close();
  if (picks) applyShuffle(picks);
  else updateWorkout('Workout ended.');
});

$('#library-filters').innerHTML = ['All', 'Strength', 'Cardio', 'Starred'].map(label => `
  <button type="button" aria-pressed="${label === 'All'}" data-filter="${label}">${label}</button>`).join('');
$('#library-filters').addEventListener('click', event => {
  const button = event.target.closest('[data-filter]');
  if (!button) return;
  libraryFilter = button.dataset.filter;
  $('#library-filters').querySelectorAll('button').forEach(filter => {
    filter.setAttribute('aria-pressed', String(filter === button));
  });
  renderLibrary();
});
$('#exercise-search').addEventListener('input', renderLibrary);
window.addEventListener('hashchange', () => route(location.hash !== '#main'));
window.addEventListener('online', refreshHistory);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) refreshHistory();
});

const standalone = matchMedia('(display-mode: standalone)');
function updateInstallButton() {
  $('#install').hidden = standalone.matches || navigator.standalone === true;
}
standalone.addEventListener('change', updateInstallButton);
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installPrompt = event;
});
window.addEventListener('appinstalled', () => {
  installPrompt = null;
  $('#install').hidden = true;
  announce('Gym Shuffle is installed.');
});
$('#install').addEventListener('click', async () => {
  if (installPrompt) {
    const prompt = installPrompt;
    installPrompt = null;
    try {
      await prompt.prompt();
      return;
    } catch {
      // Use the browser-menu instructions if the prompt expired.
    }
  }
  $('#install-instructions').textContent = /iPad|iPhone|iPod/.test(navigator.userAgent)
    ? 'In Safari, tap Share, then Add to Home Screen.'
    : 'Open your browser menu and choose Install app or Add to Home screen. In Chrome on a computer, you can also use the install icon in the address bar.';
  $('#install-dialog').showModal();
});

if (guest) {
  $('link[rel="manifest"]').href = './guest.webmanifest';
  $('#direct-google').hidden = false;
  $('#guest-google').hidden = false;
  $('#history-description').textContent = 'Guest workouts are saved in this browser. Sign in before starting a workout to sync it to your account.';
}

renderWorkout();
renderLibrary();
route();
updateInstallButton();
refreshHistory();

if ('serviceWorker' in navigator) {
  async function showOfflineReady() {
    const appModule = await caches.match(new URL(import.meta.url), { cacheName: 'gym-shuffle-v15' });
    if (!appModule || !navigator.serviceWorker.controller) return;
    $('#offline-status').hidden = false;
    $('#footer-offline').textContent = 'Available offline';
  }
  navigator.serviceWorker.addEventListener('controllerchange', showOfflineReady);
  navigator.serviceWorker.register('./sw.js', { type: 'module' }).then(() => navigator.serviceWorker.ready).then(showOfflineReady).catch(() => {
    $('#footer-offline').textContent = 'Offline setup unavailable';
  });
}
