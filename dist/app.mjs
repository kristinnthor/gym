import {
  allEquipment, buildWorkout, canSwap, exercises, fitMovesToEquipment, gymEquipment,
  initialMoves, sessionTypes, shuffleMoves, swapMove, validMoves,
} from './workouts.mjs?v=3';

const $ = selector => document.querySelector(selector);
const key = 'gym-shuffle-workout-v1';
const durationOptions = [40, 50, 60];
const effortOptions = ['easy', 'steady'];
const workoutDialog = $('#session-dialog');
const exerciseDialog = $('#exercise-dialog');
const equipmentDialog = $('#equipment-dialog');
const typeSelect = $('#session-type');
const tabLinks = document.querySelectorAll('[data-tab]');
let timerInterval;
let installPrompt;
let libraryFilter = 'All';

const defaultState = { duration: 40, effort: 'easy', type: 'balanced', ids: initialMoves(), equipment: allEquipment, session: null };
const state = restore();

function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (!saved || !durationOptions.includes(saved.duration) || !effortOptions.includes(saved.effort)) return defaultState;
    saved.type = Object.hasOwn(sessionTypes, saved.type) ? saved.type : 'balanced';
    if (!validMoves(saved.ids, saved.type)) return defaultState;
    saved.equipment = Array.isArray(saved.equipment)
      ? allEquipment.filter(id => saved.equipment.includes(id))
      : allEquipment;
    saved.ids = fitMovesToEquipment(saved.ids, saved.equipment, saved.type);
    const session = saved.session;
    const workout = buildWorkout(saved.ids, saved.duration, saved.effort, saved.equipment, saved.type);
    if (!session || !Number.isInteger(session.index) || session.index < 0 || session.index >= workout.length
      || !Number.isFinite(session.remaining) || session.remaining < 0
      || session.remaining > workout[session.index].minutes * 60_000
      || (session.deadline !== null && !Number.isFinite(session.deadline))) {
      saved.session = null;
    }
    return saved;
  } catch {
    return defaultState;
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
  return buildWorkout(state.ids, state.duration, state.effort, state.equipment, state.type);
}

function announce(message) {
  $('#status').textContent = message;
}

function art(move, { decorative = false, large = false } = {}) {
  const [sheet, x, y] = move.art;
  return `<img class="art${large ? ' detail-art' : ''}" src="./assets/${sheet}-${x}-${y}.jpg" alt="${decorative ? '' : move.alt}" decoding="async">`;
}

function moveLabel(move) {
  return `<span class="move-copy"><strong class="move-title">${move.name}</strong><span class="move-meta">${move.equipment} · ${move.group}</span></span>`;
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
          <span class="move-copy"><strong class="move-title">${move.name}</strong><span class="move-meta">${item.equipment} · ${item.minutes} min · ${item.prescription}</span></span>
        </button>
        <button class="swap-button" type="button" data-swap="${index}" aria-label="Swap ${move.name}" ${state.session || !canSwap(item.id, item.slot, state.equipment, state.type) ? 'disabled' : ''}><span aria-hidden="true">↻</span> Swap</button>
      </div>`;
    }).join('');
    return `<section class="phase-group" aria-label="${name}"><div class="phase-heading"><h3>${name}</h3></div>${rows}</section>`;
  }).join('');
  $('#effort-hint').textContent = state.session
    ? 'Resume or end the current workout to change its setup.'
    : state.effort === 'easy'
      ? 'Start with one light set. Take the rest of the block as needed.'
      : 'Use manageable weights and rest between sets.';
  document.querySelectorAll('input[name="duration"], input[name="effort"]').forEach(input => {
    input.checked = input.value === String(state[input.name]);
    input.disabled = Boolean(state.session);
  });
  $('#shuffle').disabled = Boolean(state.session);
  $('#edit-equipment').disabled = Boolean(state.session);
  $('#equipment-count').textContent = `${state.equipment.length} of ${allEquipment.length} free`;
  $('#start-workout-text').textContent = state.session ? 'Resume workout' : 'Start workout';
}

function updateWorkout(message) {
  persist();
  renderWorkout();
  $('#plan-note').hidden = true;
  if (message) announce(message);
}

function detail(move, { item, titleId = 'exercise-name', session = false } = {}) {
  const equipment = item
    ? `${item.equipment} · ${item.minutes} min · ${item.prescription}`
    : `${move.equipment} · ${move.group}`;
  const techniqueSource = move.link
    ? `<a class="technique-link" href="${move.link}" target="_blank" rel="noopener noreferrer">Concept2 technique guide (online)</a>`
    : '';
  let tip = '';
  if (item?.section === 'strength') tip = 'Use the block for setup, sets and rest. Finish each set with a few reps left.';
  if (item?.section === 'warmup') tip = 'Start gently and let your breathing rise gradually.';
  if (item?.section === 'cooldown') tip = 'Ease the pace down until your breathing settles.';
  if (item?.section === 'circuit') tip = 'Use a comfortable pace. Rest for the remainder of the block as needed.';
  return `<h2 id="${titleId}" tabindex="-1">${move.name}</h2>
    <p class="detail-meta">${equipment}</p>
    ${art(move, { large: true })}
    <ol class="form-cues">${move.cues.map(cue => `<li>${cue}</li>`).join('')}</ol>
    ${tip ? `<p class="block-tip">${tip}</p>` : ''}
    ${session ? '' : techniqueSource}`;
}

function renderLibrary() {
  const term = $('#exercise-search').value.trim().toLowerCase();
  const matches = Object.entries(exercises).filter(([, move]) => {
    const category = move.group === 'Cardio' ? 'Cardio' : 'Strength';
    return (libraryFilter === 'All' || libraryFilter === category)
      && `${move.name} ${move.group} ${move.equipment}`.toLowerCase().includes(term);
  });
  $('#exercise-library').innerHTML = matches.map(([id, move]) => `
    <button class="library-card" type="button" data-exercise="${id}" aria-label="View guide for ${move.name}">
      ${art(move, { decorative: true })}
      ${moveLabel(move)}
    </button>`).join('');
  $('#empty-library').hidden = matches.length > 0;
}

function route(focusHeading = false) {
  const inLibrary = location.hash === '#library';
  $('#workout-view').hidden = inLibrary;
  $('#library-view').hidden = !inLibrary;
  tabLinks.forEach(link => {
    if (link.dataset.tab === (inLibrary ? 'library' : 'workout')) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (focusHeading) {
    (inLibrary ? $('#library-title') : $('#plan-title')).focus({ preventScroll: true });
    scrollTo(0, 0);
  }
}

function initializeSession(index) {
  state.session = { index, remaining: currentWorkout()[index].minutes * 60_000, deadline: null };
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

function renderSession() {
  const workout = currentWorkout();
  $('#timer-controls').hidden = !state.session;
  $('#session-done').hidden = Boolean(state.session);
  if (!state.session) {
    $('#session-progress').innerHTML = '';
    $('#session-move').innerHTML = '<h2 id="session-title" tabindex="-1">Workout complete</h2><p class="block-tip">Nice work getting your session in.</p>';
    return;
  }
  const { index } = state.session;
  const item = workout[index];
  $('#session-progress').innerHTML = `
    <p class="session-progress-label">${item.phaseLabel} · Block ${index + 1} of ${workout.length}</p>
    <progress max="${workout.length}" value="${index + 1}" aria-label="Workout progress"></progress>`;
  $('#session-move').innerHTML = detail(item.move, { item, titleId: 'session-title', session: true });
  $('#previous-step').disabled = index === 0;
  $('#next-step').textContent = index + 1 === workout.length ? 'Finish workout' : 'Next move';
  renderTime();
}

function changeStep(index) {
  if (index === currentWorkout().length) {
    state.session = null;
    updateWorkout('Workout complete.');
  } else {
    initializeSession(index);
  }
  renderSession();
  $('#session-title').focus({ preventScroll: true });
  workoutDialog.scrollTop = 0;
}

$('#shuffle').addEventListener('click', () => {
  const picks = shuffleMoves(state.ids, state.equipment, state.type);
  const changed = picks.some((id, index) => id !== state.ids[index]);
  state.ids = picks;
  updateWorkout(changed ? `A new ${state.duration}-minute workout is ready.` : 'This equipment selection has one workout combination.');
  if (!changed) {
    $('#plan-note').textContent = 'This equipment selection has one workout combination.';
    $('#plan-note').hidden = false;
  }
  if (matchMedia('(max-width: 680px)').matches) $('#plan-title').focus();
});

typeSelect.innerHTML = Object.entries(sessionTypes).map(([id, type]) => `<option value="${id}">${type.label}</option>`).join('');
typeSelect.addEventListener('change', () => {
  state.type = typeSelect.value;
  state.ids = shuffleMoves([], state.equipment, state.type);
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
  state.ids = swapMove(state.ids, slot, state.equipment, state.type);
  updateWorkout(`Swapped to ${exercises[state.ids[slot]].name}.`);
  const swap = document.querySelector(`[data-swap="${index}"]`);
  (swap.disabled ? document.querySelector(`[data-step="${index}"]`) : swap).focus({ preventScroll: true });
});

$('#equipment-options').innerHTML = allEquipment.map(id => `
  <label class="equipment-choice"><input type="checkbox" value="${id}"> <span>${gymEquipment[id]}</span></label>`).join('');
const equipmentInputs = $('#equipment-options').querySelectorAll('input');

$('#edit-equipment').addEventListener('click', () => {
  equipmentInputs.forEach(input => { input.checked = state.equipment.includes(input.value); });
  equipmentDialog.showModal();
  $('#equipment-title').focus({ preventScroll: true });
});

$('#select-all-equipment').addEventListener('click', () => equipmentInputs.forEach(input => { input.checked = true; }));
$('#clear-equipment').addEventListener('click', () => equipmentInputs.forEach(input => { input.checked = false; }));
$('#save-equipment').addEventListener('click', () => {
  state.equipment = [...equipmentInputs].filter(input => input.checked).map(input => input.value);
  state.ids = fitMovesToEquipment(state.ids, state.equipment, state.type);
  updateWorkout(`Used ${state.equipment.length} available equipment choices to update your workout.`);
  equipmentDialog.close();
});

document.addEventListener('click', event => {
  const button = event.target.closest('[data-exercise]');
  if (button) {
    const item = 'step' in button.dataset ? currentWorkout()[Number(button.dataset.step)] : null;
    $('#exercise-detail').innerHTML = detail(exercises[button.dataset.exercise], { item });
    exerciseDialog.showModal();
    $('#exercise-name').focus({ preventScroll: true });
  }
  const close = event.target.closest('[data-close]');
  if (close) close.closest('dialog').close();
});

$('#start-workout').addEventListener('click', () => {
  if (!state.session) initializeSession(0);
  renderWorkout();
  renderSession();
  workoutDialog.showModal();
  $('#session-title').focus({ preventScroll: true });
  timerInterval = setInterval(renderTime, 250);
});

workoutDialog.addEventListener('close', () => {
  clearInterval(timerInterval);
  $('#start-workout').focus({ preventScroll: true });
});

$('#timer-toggle').addEventListener('click', () => {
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

$('#next-step').addEventListener('click', () => changeStep(state.session.index + 1));
$('#previous-step').addEventListener('click', () => changeStep(state.session.index - 1));
$('#finish').addEventListener('click', () => workoutDialog.close());
$('#end-session').addEventListener('click', () => $('#end-dialog').showModal());
$('#confirm-end').addEventListener('click', () => {
  state.session = null;
  updateWorkout('Workout ended.');
  $('#end-dialog').close();
  workoutDialog.close();
});

$('#library-filters').innerHTML = ['All', 'Strength', 'Cardio'].map(label => `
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

renderWorkout();
renderLibrary();
route();
updateInstallButton();

if ('serviceWorker' in navigator) {
  async function showOfflineReady() {
    const appModule = await caches.match(new URL(import.meta.url), { cacheName: 'gym-shuffle-v3' });
    if (!appModule || !navigator.serviceWorker.controller) return;
    $('#offline-status').hidden = false;
    $('#footer-offline').textContent = 'Available offline';
  }
  navigator.serviceWorker.addEventListener('controllerchange', showOfflineReady);
  navigator.serviceWorker.register('./sw.js').then(() => navigator.serviceWorker.ready).then(showOfflineReady).catch(() => {
    $('#footer-offline').textContent = 'Offline setup unavailable';
  });
}
