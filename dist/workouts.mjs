export const exercises = {
  'goblet-squat': {
    name: 'Goblet squat', group: 'Squat', equipment: 'Dumbbell', art: ['strength', 0, 0],
    alt: 'The lifter holds a dumbbell at the chest with hips lowered and both feet flat.',
    dose: '8–10 reps',
    cues: [
      'Hold one light dumbbell against your chest. Stand with feet about shoulder-width apart.',
      'Lower between your hips. Let your knees track in the same direction as your toes.',
      'Keep your whole foot on the floor and stand up smoothly.',
    ],
  },
  'box-squat': {
    name: 'Box squat', group: 'Squat', equipment: 'Stable bench', art: ['strength', 2, 1],
    alt: 'The lifter lightly touches a bench behind them while keeping both feet on the floor.',
    dose: '8–10 reps',
    cues: [
      'Stand in front of a stable bench. Start at a height you can comfortably stand from.',
      'Reach your hips back and lightly touch the bench. Keep your feet planted.',
      'Stand tall and repeat without dropping onto the seat.',
    ],
  },
  'kettlebell-deadlift': {
    name: 'Kettlebell deadlift', group: 'Hinge', equipment: 'Kettlebell', art: ['strength', 1, 0],
    alt: 'The lifter hinges at the hips to grip a kettlebell between their feet.',
    dose: '8–10 reps',
    cues: [
      'Start with a light kettlebell between your feet. Soften your knees and reach your hips back.',
      'Grip the handle with both hands. Keep your back comfortably neutral.',
      'Stand by pushing into the floor. Hinge again to set the bell down gently.',
    ],
  },
  'glute-bridge': {
    name: 'Glute bridge', group: 'Hinge', equipment: 'Mat', art: ['bodyweight', 1, 0],
    alt: 'The lifter lies with shoulders on the floor, knees bent and hips raised.',
    dose: '8–10 reps',
    cues: [
      'Lie on your back with knees bent, feet flat and arms at your sides.',
      'Press through your feet and lift your hips until your torso and thighs roughly line up.',
      'Lower slowly. Keep your ribs relaxed and stop the lift before your lower back arches.',
    ],
  },
  'trx-row': {
    name: 'TRX row', group: 'Pull', equipment: 'Suspension straps', art: ['strength', 0, 1],
    alt: 'The lifter leans back in a straight line with elbows bending to row on suspension straps.',
    dose: '8–10 reps',
    cues: [
      'Check that the straps are securely anchored. Start with a small backward lean.',
      'Keep your body in a straight line. Pull your elbows toward your ribs.',
      'Return slowly to straight arms. Stand more upright for an easier set.',
    ],
  },
  'dumbbell-row': {
    name: 'Supported dumbbell row', group: 'Pull', equipment: 'Dumbbell + stable bench', art: ['strength', 1, 1],
    alt: 'The lifter braces one hand on a bench and draws a dumbbell toward the opposite hip.',
    dose: '6–8 reps per side',
    cues: [
      'Brace one hand on a stable bench and leave both feet on the floor.',
      'Hinge forward with a quiet torso. Draw the dumbbell toward your hip.',
      'Lower slowly and repeat on the other side.',
    ],
  },
  'floor-press': {
    name: 'Dumbbell floor press', group: 'Push', equipment: 'Dumbbells + mat', art: ['strength', 2, 0],
    alt: 'The lifter lies on their back with bent knees and presses two dumbbells above the chest.',
    dose: '8–10 reps',
    cues: [
      'Lie on your back, knees bent and feet flat. Set light dumbbells over your chest.',
      'Lower until your upper arms gently touch the floor. Keep elbows slightly in from your sides.',
      'Press up slowly and keep your wrists stacked over your elbows.',
    ],
  },
  'incline-pushup': {
    name: 'Incline push-up', group: 'Push', equipment: 'Stable bench', art: ['bodyweight', 0, 0],
    alt: 'The lifter keeps a straight line from shoulders to heels with both palms on a stable bench.',
    dose: '6–10 reps',
    cues: [
      'Put both hands on a stable raised surface and walk your feet back.',
      'Keep your body long. Bend your elbows to lower your chest toward the surface.',
      'Press away smoothly. Choose a higher surface to make it easier.',
    ],
  },
  'suitcase-carry': {
    name: 'Suitcase carry', group: 'Core', equipment: 'Dumbbell or kettlebell', art: ['bodyweight', 0, 1],
    alt: 'The lifter stands tall and holds a single dumbbell down by one side.',
    dose: '20–30 sec per side',
    cues: [
      'Pick up a light weight in one hand. Clear a short walking lane.',
      'Walk with small, steady steps. Keep your shoulders level and your trunk upright.',
      'Set the weight down with control, switch hands and repeat.',
    ],
  },
  'dead-bug': {
    name: 'Dead bug', group: 'Core', equipment: 'Mat', art: ['bodyweight', 1, 1],
    alt: 'From a back-lying position, the lifter reaches one arm and the opposite leg away.',
    dose: '5–8 reps per side',
    cues: [
      'Lie on your back, arms above shoulders and knees over hips.',
      'Slowly reach one arm and the opposite leg away. Keep your torso still.',
      'Return and swap sides. Shorten the reach or tap your heel down if your back arches.',
    ],
  },
  bike: {
    name: 'Stationary bike', group: 'Cardio', equipment: 'Trainer bike', art: ['cardio', 0, 0],
    alt: 'The rider sits on an upright bike with one knee slightly bent at the bottom of the pedal stroke.',
    cues: [
      'Adjust the saddle so your knee is slightly bent at the bottom of the pedal stroke.',
      'Set low resistance. Keep your shoulders relaxed and pedal smoothly.',
      'Choose a pace at which you can speak in full sentences.',
    ],
  },
  treadmill: {
    name: 'Treadmill walk', group: 'Cardio', equipment: 'Treadmill', art: ['cardio', 1, 0],
    alt: 'The walker stands tall on a flat treadmill and faces the console.',
    cues: [
      'Attach the safety clip if available and start the belt at a gentle pace.',
      'Start flat. Stand naturally with short, comfortable steps.',
      'Slow down before getting off. Stay at a pace that lets you talk.',
    ],
  },
  rower: {
    name: 'Indoor rower', group: 'Cardio', equipment: 'Rowing machine', art: ['cardio', 0, 1],
    alt: 'The rower has extended legs and brings the handle in toward the lower ribs.',
    link: 'https://www.concept2.com/training/rowing-technique',
    cues: [
      'Secure your feet and choose a light setting. Begin with relaxed, straight arms.',
      'Drive with the legs, hinge slightly back, then draw the handle to your lower ribs.',
      'Send hands away, hinge forward, then bend your knees. Take your time returning.',
    ],
  },
  skierg: {
    name: 'SkiErg', group: 'Cardio', equipment: 'SkiErg', art: ['cardio', 1, 1],
    alt: 'The lifter guides the SkiErg handles down to their thighs with a small hip hinge.',
    link: 'https://www.concept2.com/training/skierg-technique',
    cues: [
      'Stand upright with feet about shoulder-width apart and handles just above eye level.',
      'Pull the handles toward your thighs while softly bending your knees and hinging at your hips.',
      'Stand and return your arms smoothly. Keep the pace easy while learning the motion.',
    ],
  },
};

export const phases = [
  { name: 'Warm-up', id: 'warmup' },
  { name: 'Strength', id: 'strength' },
  { name: 'Cardio', id: 'cardio' },
  { name: 'Cool-down', id: 'cooldown' },
];

const slots = [
  { phase: 'warmup', moves: ['bike', 'treadmill', 'rower'] },
  { phase: 'strength', moves: ['goblet-squat', 'box-squat'] },
  { phase: 'strength', moves: ['kettlebell-deadlift', 'glute-bridge'] },
  { phase: 'strength', moves: ['trx-row', 'dumbbell-row'] },
  { phase: 'strength', moves: ['floor-press', 'incline-pushup'] },
  { phase: 'strength', moves: ['suitcase-carry', 'dead-bug'] },
  { phase: 'cardio', moves: ['treadmill', 'bike', 'rower', 'skierg'] },
  { phase: 'cooldown', moves: ['bike', 'treadmill'] },
];

const blockTimes = {
  40: { warmup: 6, strength: 4, cardio: 10, cooldown: 4 },
  50: { warmup: 7, strength: 5, cardio: 13, cooldown: 5 },
  60: { warmup: 8, strength: 6, cardio: 17, cooldown: 5 },
};

function pick(items, random) {
  return items[Math.floor(random() * items.length)];
}

export function initialMoves() {
  return slots.map(slot => slot.moves[0]);
}

export function validMoves(ids) {
  return Array.isArray(ids) && ids.length === slots.length
    && slots.every((slot, index) => slot.moves.includes(ids[index]));
}

export function shuffleMoves(previous, random = Math.random) {
  const ids = slots.map(slot => pick(slot.moves, random));
  if (ids.every((id, index) => id === previous[index])) {
    const index = Math.floor(random() * slots.length);
    ids[index] = swapMove(ids, index, random)[index];
  }
  return ids;
}

export function swapMove(ids, index, random = Math.random) {
  const choices = slots[index].moves.filter(id => id !== ids[index]);
  return ids.map((id, slot) => slot === index ? pick(choices, random) : id);
}

export function buildWorkout(ids, duration, effort) {
  const minutes = blockTimes[duration];
  return ids.map((id, index) => {
    const move = exercises[id];
    const { phase } = slots[index];
    const prescription = phase === 'strength'
      ? `${effort === 'easy' ? '1–2' : '2–3'} sets · ${move.dose}`
      : phase === 'cardio' && effort === 'steady' ? 'Comfortable, steady pace' : 'Easy pace';
    return { id, move, phase, minutes: minutes[phase], prescription };
  });
}
