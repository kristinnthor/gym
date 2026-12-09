import { buildWorkout, exercises, initialMoves, phases, shuffleMoves, swapMove, validMoves } from './workouts.mjs';

const $ = selector => document.querySelector(selector);
const key = 'gym-shuffle-workout-v1';
const durationOptions = [40, 50, 60];
const effortOptions = ['easy', 'steady'];
const workoutDialog = $('#session-dialog');
const exerciseDialog = $('#exercise-dialog');
const tabLinks = document.querySelectorAll('[data-tab]');
let timerInterval;
let installPrompt;
let libraryFilter = 'All';

const defaultState = { duration: 40, effort: 'easy', ids: initialMoves(), session: null };
const state = restore();

function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (!saved || !durationOptions.includes(saved.duration) || !effortOptions.includes(saved.effort)
      || !validMoves(saved.ids)) return defaultState;
    const session = saved.session;
    const workout = buildWorkout(saved.ids, saved.duration, saved.effort);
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
  return buildWorkout(state.ids, state.duration, state.effort);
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

function phaseName(id) {
  return phases.find(phase => phase.id === id).name;
}

function renderWorkout() {
  const workout = currentWorkout();
  $('#plan-length').textContent = `${state.duration} min total`;
  $('#phase-summary').innerHTML = phases.map(phase => {
    const minutes = workout.filter(item => item.phase === phase.id).reduce((total, item) => total + item.minutes, 0);
    return `<div class="phase-chip"><strong>${minutes} min</strong><span>${phase.name}</span></div>`;
  }).join('');

  $('#plan').innerHTML = phases.map(phase => {
    const rows = workout.map((item, index) => {
      if (item.phase !== phase.id) return '';
      const { move } = item;
      return `<div class="move-row">
        <button class="move-open" type="button" data-exercise="${item.id}" data-step="${index}" aria-label="View guide for ${move.name}">
          ${art(move, { decorative: true })}
          <span class="move-copy"><strong class="move-title">${move.name}</strong><span class="move-meta">${move.equipment} · ${item.minutes} min · ${item.prescription}</span></span>
        </button>
        <button class="swap-button" type="button" data-swap="${index}" aria-label="Swap ${move.name}" ${state.session ? 'disabled' : ''}><span aria-hidden="true">↻</span> Swap</button>
      </div>`;
    }).join('');
    return `<section class="phase-group" aria-label="${phase.name}"><div class="phase-heading"><h3>${phase.name}</h3></div>${rows}</section>`;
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
  $('#start-workout-text').textContent = state.session ? 'Resume workout' : 'Start workout';
}

function updateWorkout(message) {
  persist();
  renderWorkout();
  if (message) announce(message);
}

function detail(move, { item, titleId = 'exercise-name', session = false } = {}) {
  const equipment = item
    ? `${move.equipment} · ${item.minutes} min · ${item.prescription}`
    : `${move.equipment} · ${move.group}`;
  const techniqueSource = move.link
    ? `<a class="technique-link" href="${move.link}" target="_blank" rel="noopener noreferrer">Concept2 technique guide (online)</a>`
    : '';
  let tip = '';
  if (item?.phase === 'strength') tip = 'Rest as needed and finish each set with a few reps left.';
  if (item?.phase === 'warmup') tip = 'Start gently and let your breathing rise gradually.';
  if (item?.phase === 'cooldown') tip = 'Ease the pace down until your breathing settles.';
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
    <p class="session-progress-label">${phaseName(item.phase)} · Block ${index + 1} of ${workout.length}</p>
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
  state.ids = shuffleMoves(state.ids);
  updateWorkout(`A new ${state.duration}-minute workout is ready.`);
  if (matchMedia('(max-width: 680px)').matches) $('#plan-title').focus();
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
  state.ids = swapMove(state.ids, index);
  updateWorkout(`Swapped to ${exercises[state.ids[index]].name}.`);
  document.querySelector(`[data-swap="${index}"]`).focus({ preventScroll: true });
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
  navigator.serviceWorker.register('./sw.js').then(() => navigator.serviceWorker.ready).then(() => {
    $('#offline-status').hidden = false;
    $('#footer-offline').textContent = 'Available offline';
  }).catch(() => {
    $('#footer-offline').textContent = 'Offline setup unavailable';
  });
}
