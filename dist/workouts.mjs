export const bandRunLane = 'band-run-lane';

export const gymEquipment = {
  dumbbells: 'Dumbbells',
  kettlebells: 'Kettlebells',
  trx: 'TRX straps',
  bench: 'Stable bench',
  mat: 'Exercise mat',
  bike: 'Trainer bike',
  treadmill: 'Treadmill',
  rower: 'Rowing machine',
  skierg: 'SkiErg',
  box: 'Sturdy plyo box',
  'bench-rack': 'Barbell bench station',
  'ab-wheel': 'Ab wheel',
  rope: 'Jump rope',
  'band-run-kit': 'Running belt and resistance band',
  [bandRunLane]: 'Partner and clear 30 m lane',
};

export const defaultEquipment = ['dumbbells', 'kettlebells', 'trx', 'bench', 'mat', 'bike', 'treadmill', 'rower', 'skierg'];
export const allEquipment = Object.keys(gymEquipment);
export const homeEquipment = ['dumbbells', 'kettlebells', 'trx', 'mat', 'ab-wheel', 'rope', 'bike', 'rower'];
export const intensityOptions = { easy: 'Easy', moderate: 'Moderate', challenging: 'Challenging' };

export const exercises = {
  'goblet-squat': {
    name: 'Goblet squat', group: 'Squat', equipment: 'Dumbbell', art: ['strength', 0, 0],
    requires: [['dumbbells']],
    alt: 'The lifter holds a dumbbell at the chest with hips lowered and both feet flat.',
    dose: '8–10 reps', reps: [6, 8, 10], load: 'total dumbbell weight',
    cues: [
      'Hold one light dumbbell against your chest. Stand with feet about shoulder-width apart.',
      'Lower between your hips. Let your knees track in the same direction as your toes.',
      'Keep your whole foot on the floor and stand up smoothly.',
    ],
  },
  'box-squat': {
    name: 'Box squat', group: 'Squat', equipment: 'Stable bench', art: ['strength', 2, 1],
    requires: [['bench']],
    alt: 'The lifter lightly touches a bench behind them while keeping both feet on the floor.',
    dose: '8–10 reps', reps: [6, 8, 10],
    cues: [
      'Stand in front of a stable bench. Start at a height you can comfortably stand from.',
      'Reach your hips back and lightly touch the bench. Keep your feet planted.',
      'Stand tall and repeat without dropping onto the seat.',
    ],
  },
  'kettlebell-deadlift': {
    name: 'Kettlebell deadlift', aliases: ['Réttstöðulyfta með ketilbjöllu'], group: 'Hinge', equipment: 'Kettlebell', art: ['strength', 1, 0],
    requires: [['kettlebells']],
    alt: 'The lifter hinges at the hips to grip a kettlebell between their feet.',
    dose: '8–10 reps', reps: [6, 8, 10], load: 'total kettlebell weight',
    cues: [
      'Start with a light kettlebell between your feet. Soften your knees and reach your hips back.',
      'Grip the handle with both hands. Keep your back comfortably neutral.',
      'Stand by pushing into the floor. Hinge again to set the bell down gently.',
    ],
  },
  'glute-bridge': {
    name: 'Glute bridge', aliases: ['Brú'], group: 'Hinge', equipment: 'Floor space', art: ['bodyweight', 1, 0],
    optionalMat: true,
    alt: 'The lifter lies with shoulders on the floor, knees bent and hips raised.',
    dose: '8–10 reps', reps: [6, 8, 10],
    cues: [
      'Lie on your back with knees bent, feet flat and arms at your sides.',
      'Press through your feet and lift your hips until your torso and thighs roughly line up.',
      'Lower slowly. Keep your ribs relaxed and stop the lift before your lower back arches.',
    ],
  },
  'trx-row': {
    name: 'TRX row', aliases: ['TRX róður'], group: 'Pull', equipment: 'Suspension straps', art: ['strength', 0, 1],
    requires: [['trx']],
    alt: 'The lifter leans back in a straight line with elbows bending to row on suspension straps.',
    dose: '8–10 reps', reps: [6, 8, 10],
    cues: [
      'Check that the straps are securely anchored. Start with a small backward lean.',
      'Keep your body in a straight line. Pull your elbows toward your ribs.',
      'Return slowly to straight arms. Stand more upright for an easier set.',
    ],
  },
  'dumbbell-row': {
    name: 'Supported dumbbell row', group: 'Pull', equipment: 'Dumbbell + stable bench', art: ['strength', 1, 1],
    requires: [['dumbbells', 'bench']],
    alt: 'The lifter braces one hand on a bench and draws a dumbbell toward the opposite hip.',
    dose: '6–8 reps per side', reps: [5, 6, 8], perSide: true, load: 'per dumbbell',
    cues: [
      'Brace one hand on a stable bench and leave both feet on the floor.',
      'Hinge forward with a quiet torso. Draw the dumbbell toward your hip.',
      'Lower slowly and repeat on the other side.',
    ],
  },
  'floor-press': {
    name: 'Dumbbell floor press', group: 'Push', equipment: 'Dumbbells', art: ['strength', 2, 0],
    requires: [['dumbbells']],
    alt: 'The lifter lies on their back with bent knees and presses two dumbbells above the chest.',
    dose: '8–10 reps', reps: [6, 8, 10], load: 'per dumbbell',
    cues: [
      'Lie on your back, knees bent and feet flat. Set light dumbbells over your chest.',
      'Lower until your upper arms gently touch the floor. Keep elbows slightly in from your sides.',
      'Press up slowly and keep your wrists stacked over your elbows.',
    ],
  },
  'incline-pushup': {
    name: 'Incline push-up', group: 'Push', equipment: 'Stable bench', art: ['bodyweight', 0, 0],
    requires: [['bench']],
    alt: 'The lifter keeps a straight line from shoulders to heels with both palms on a stable bench.',
    dose: '6–10 reps', reps: [5, 7, 10],
    cues: [
      'Put both hands on a stable raised surface and walk your feet back.',
      'Keep your body long. Bend your elbows to lower your chest toward the surface.',
      'Press away smoothly. Choose a higher surface to make it easier.',
    ],
  },
  'suitcase-carry': {
    name: 'Suitcase carry', aliases: ['Burður í annarri hendi'], group: 'Core', equipment: 'Dumbbell or kettlebell', art: ['bodyweight', 0, 1],
    requires: [['dumbbells'], ['kettlebells']],
    alt: 'The lifter stands tall and holds a single dumbbell down by one side.',
    dose: '20–30 sec per side', seconds: [15, 20, 30], perSide: true, load: 'per weight',
    cues: [
      'Pick up a light weight in one hand. Clear a short walking lane.',
      'Walk with small, steady steps. Keep your shoulders level and your trunk upright.',
      'Set the weight down with control, switch hands and repeat.',
    ],
  },
  'dead-bug': {
    name: 'Dead bug', aliases: ['Dauð bjalla', 'Magaæfing'], group: 'Core', equipment: 'Floor space', art: ['bodyweight', 1, 1],
    optionalMat: true,
    alt: 'From a back-lying position, the lifter reaches one arm and the opposite leg away.',
    dose: '5–8 reps per side', reps: [4, 6, 8], perSide: true,
    cues: [
      'Lie on your back, arms above shoulders and knees over hips.',
      'Slowly reach one arm and the opposite leg away. Keep your torso still.',
      'Return and swap sides. Shorten the reach or tap your heel down if your back arches.',
    ],
  },
  plank: {
    name: 'Forearm plank', aliases: ['Planki'], group: 'Core', equipment: 'Floor space', image: 'forearm-plank.svg',
    optionalMat: true,
    alt: 'The athlete supports themselves on their forearms and toes in a straight line from shoulders to heels.',
    dose: '10–20 sec hold', seconds: [10, 20, 30],
    cues: [
      'Set your elbows under your shoulders with both forearms on the floor. Step back onto your toes.',
      'Brace gently and keep your shoulders, hips and heels in one line. Breathe steadily through the hold.',
      'Use a shorter hold or lower your knees to the floor if your hips start to sag.',
    ],
  },
  'floor-pushup': {
    name: 'Push-up', aliases: ['Armbeygjur', 'Armbegjur'], group: 'Push', equipment: 'Floor space',
    image: 'home-pushup.svg', alt: 'A person lowers their chest toward the floor with hips and shoulders in line.',
    dose: '5–8 reps', reps: [4, 6, 8],
    cues: [
      'Put your hands slightly wider than your shoulders. Keep your body long from shoulders to heels.',
      'Lower your chest with your elbows angled slightly back, then breathe out as you press up.',
      'Use your knees or swap to wall push-ups if you cannot keep your trunk steady.',
    ],
  },
  crunch: {
    name: 'Abdominal crunch', aliases: ['Magaæfing', 'Magakreppa'], group: 'Core', equipment: 'Floor space',
    image: 'home-crunch.svg', alt: 'A person with bent knees lifts only their head and shoulders from the floor.',
    optionalMat: true, dose: '6–10 reps', reps: [6, 8, 10],
    cues: [
      'Lie on your back with knees bent and feet flat. Rest your hands on your thighs.',
      'Breathe out and lift your head and shoulder blades a little. Keep space under your chin and do not pull on your neck.',
      'Lower gently between reps. Keep the movement small rather than sitting all the way up.',
    ],
  },
  'plank-sequence': {
    name: 'Three-way plank', aliases: ['Hliðarbrú og planki', 'Hliðar brú', 'Hliðarplanki', 'Side plank'], group: 'Core',
    equipment: 'Floor space', optionalMat: true, image: 'home-planks.svg',
    alt: 'Three panels show a right side plank, a left side plank, and a front forearm plank in sequence.',
    seconds: [10, 15, 20], positions: ['right side', 'left side', 'front'],
    cues: [
      'Start on your right forearm with your elbow directly under your shoulder. Raise your hips, keeping shoulders and hips stacked.',
      'Lower to the floor, then repeat on your left. For either side, keep your knees bent and on the floor if that helps.',
      'Finish with a front plank on both forearms. Breathe steadily, reset between positions as needed, and rest after all three.',
    ],
  },
  'trx-curl': {
    name: 'TRX biceps curl', aliases: ['TRX tvíhöfðakreppa', 'TRX bicep'], group: 'Arms', equipment: 'Suspension straps',
    image: 'home-trx-curl.svg', requires: [['trx']], dose: '6–10 reps', reps: [6, 8, 10],
    alt: 'Facing the anchor, a person leans back and bends their elbows to bring the strap handles toward their temples.',
    cues: [
      'Check and test a secure anchor before leaning back. Face it with palms up and keep your body in one line.',
      'Hold your upper arms in place and bend your elbows to bring the handles toward your temples.',
      'Straighten your arms slowly. Stand more upright if you need an easier angle.',
    ],
  },
  'kb-swing': {
    name: 'Two-hand kettlebell swing', aliases: ['Ketilbjöllusveiflur', 'Ketilbjöllu sveiflur'], group: 'Hinge', equipment: 'Kettlebell',
    image: 'home-kb-swing.svg', requires: [['kettlebells']], dose: '5–8 reps', reps: [5, 6, 8], load: 'kettlebell weight',
    alt: 'A person stands tall after driving the hips forward, with the kettlebell floating below shoulder height.',
    cues: [
      'Practise the kettlebell deadlift first. Use a light bell and clear space in front of and behind you.',
      'Hinge at the hips to let the bell swing between your thighs. Drive through your feet and extend your hips to float it no higher than chest height.',
      'Keep your arms relaxed and don’t pull the bell up with your shoulders. Hinge again as it returns; park the bell before your form slips.',
    ],
  },
  'kb-goblet-squat': {
    name: 'Kettlebell goblet squat', aliases: ['Hnébeygja með ketilbjöllu'], group: 'Squat', equipment: 'Kettlebell',
    image: 'home-kb-squat.svg', requires: [['kettlebells']], dose: '6–10 reps', reps: [6, 8, 10], load: 'kettlebell weight',
    alt: 'A person squats with both feet flat while holding a kettlebell close to the chest.',
    cues: [
      'Grip one light kettlebell by the sides of the handle and hold it close to your chest.',
      'Lower between your hips as far as you can comfortably go. Keep your whole foot planted and knees tracking over your toes.',
      'Press through your feet and breathe out as you stand.',
    ],
  },
  'kb-row': {
    name: 'One-arm kettlebell row', aliases: ['Ketilbjölluróður', 'Einhendis róður með ketilbjöllu'], group: 'Pull', equipment: 'Kettlebell',
    image: 'home-kb-row.svg', requires: [['kettlebells']], dose: '6–8 reps per side', reps: [5, 6, 8], perSide: true, load: 'kettlebell weight',
    alt: 'A person hinges forward in a staggered stance, supporting one forearm on the front thigh and rowing with the other arm.',
    cues: [
      'Stagger your feet, hinge at the hips and brace your free forearm on your front thigh.',
      'Keep your torso still and draw your elbow toward your back pocket.',
      'Lower the bell slowly. Do the same number on each side.',
    ],
  },
  'kb-floor-press': {
    name: 'Kettlebell floor press', aliases: ['Gólfpressa með ketilbjöllu'], group: 'Push', equipment: 'Kettlebell',
    image: 'home-kb-press.svg', requires: [['kettlebells']], dose: '5–8 reps per side', reps: [5, 6, 8], perSide: true, load: 'kettlebell weight',
    alt: 'A person on their back presses one kettlebell above the shoulder with feet planted.',
    cues: [
      'Lie on your back with feet flat. Use both hands to guide one light bell into position beside your chest.',
      'Keep your wrist straight with the bell resting on the back of your forearm. Press with one arm, then lower until the upper arm gently touches the floor.',
      'Use both hands to set the bell down before changing sides. Swap to wall push-ups if setting up the bell is awkward.',
    ],
  },
  bike: {
    name: 'Stationary bike', group: 'Cardio', equipment: 'Trainer bike', art: ['cardio', 0, 0],
    requires: [['bike']],
    alt: 'The rider sits on an upright bike with one knee slightly bent at the bottom of the pedal stroke.',
    cues: [
      'Adjust the saddle so your knee is slightly bent at the bottom of the pedal stroke.',
      'Set low resistance. Keep your shoulders relaxed and pedal smoothly.',
      'Choose a pace at which you can speak in full sentences.',
    ],
  },
  treadmill: {
    name: 'Treadmill walk', group: 'Cardio', equipment: 'Treadmill', art: ['cardio', 1, 0],
    requires: [['treadmill']],
    alt: 'The walker stands tall on a flat treadmill and faces the console.',
    cues: [
      'Attach the safety clip if available and start the belt at a gentle pace.',
      'Start flat. Stand naturally with short, comfortable steps.',
      'Slow down before getting off. Stay at a pace that lets you talk.',
    ],
  },
  rower: {
    name: 'Indoor rower', group: 'Cardio', equipment: 'Rowing machine', art: ['cardio', 0, 1],
    requires: [['rower']],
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
    requires: [['skierg']],
    alt: 'The lifter guides the SkiErg handles down to their thighs with a small hip hinge.',
    link: 'https://www.concept2.com/training/skierg-technique',
    cues: [
      'Stand upright with feet about shoulder-width apart and handles just above eye level.',
      'Pull the handles toward your thighs while softly bending your knees and hinging at your hips.',
      'Stand and return your arms smoothly. Keep the pace easy while learning the motion.',
    ],
  },
  'bodyweight-squat': {
    name: 'Bodyweight squat', group: 'Squat', equipment: 'Floor space', art: ['fallback', 0, 0],
    alt: 'The lifter bends at the hips and knees with both feet flat and arms reaching forward for balance.',
    dose: '6–10 reps', reps: [5, 7, 10],
    cues: [
      'Stand with feet about shoulder-width apart. Reach your arms forward for balance.',
      'Bend at your hips and knees. Lower only as far as feels comfortable with your feet flat.',
      'Stand up smoothly. Keep your knees pointing in the same direction as your toes.',
    ],
  },
  'wall-pushup': {
    name: 'Wall push-up', group: 'Push', equipment: 'Wall space', art: ['fallback', 1, 0],
    alt: 'The lifter leans against a wall with palms planted and elbows bent.',
    dose: '6–10 reps', reps: [5, 7, 10],
    cues: [
      'Place both palms against a stable wall at about shoulder height.',
      'Step back a little, bend your elbows, and lower your chest toward the wall.',
      'Push away gently. Move closer to the wall for an easier set.',
    ],
  },
  'prone-w': {
    name: 'Prone W raise', group: 'Pull', equipment: 'Floor space', art: ['fallback', 0, 1],
    alt: 'From a face-down position, the lifter bends both arms into a W and raises the hands and elbows slightly.',
    optionalMat: true,
    dose: '6–8 reps', reps: [5, 6, 8],
    cues: [
      'Lie face down on a comfortable surface. Bend your elbows so your arms resemble a W.',
      'Keep your neck relaxed and gently bring your shoulder blades together. Lift your arms a little.',
      'Pause briefly and lower with control. Keep your torso and legs relaxed against the floor.',
    ],
  },
  'easy-march': {
    name: 'Easy march or walk', group: 'Cardio', equipment: 'Floor space', art: ['fallback', 1, 1],
    alt: 'The person stands upright and lifts one knee slightly while marching in place.',
    cues: [
      'Use a clear, flat area. Walk or march in place with short comfortable steps.',
      'Keep your arms relaxed and your breathing at an easy, conversational pace.',
      'Slow down or pause as needed during the block.',
    ],
  },
  'bulgarian-split-squat': {
    name: 'Bulgarian split squat', aliases: ['Bulgarian squat'], group: 'Squat', equipment: 'Stable bench', art: ['addition', 0, 0],
    requires: [['bench']], dose: '5–8 reps per side',
    reps: [5, 6, 8], perSide: true, load: 'per dumbbell', loadGear: ['dumbbells'],
    alt: 'The lifter bends the front knee with the front foot flat and the rear foot supported by a low bench.',
    cues: [
      'Set your rear foot on a low, stable bench and place your other foot well in front. Start with bodyweight and use a hand support if needed.',
      'Bend your front knee and lower only as far as you can stay balanced. Keep the front foot flat and the knee tracking with your toes.',
      'Push through the front foot to stand. Finish your reps before switching sides.',
    ],
  },
  'farmers-carry': {
    name: 'Farmer’s carry', aliases: ['Bóndaganga', 'Farmers carry'], group: 'Core', equipment: 'Two dumbbells or kettlebells', art: ['addition', 1, 0],
    requires: [['dumbbells'], ['kettlebells']], dose: '20–30 sec carrying',
    seconds: [15, 20, 30], load: 'per weight',
    alt: 'The lifter walks with a dumbbell in each hand held alongside their hips.',
    cues: [
      'Clear a short walking lane and pick up two matching weights. Start with a load you can set down under control.',
      'Walk upright with short, even steps and the weights hanging at your sides.',
      'Set both weights down gently before your grip or posture gives out.',
    ],
  },
  'barbell-bench-press': {
    name: 'Barbell bench press', aliases: ['Bekkpressa', 'Weight lifting'], group: 'Push', equipment: 'Barbell bench station', art: ['addition', 0, 1],
    requires: [['bench-rack']], dose: '6–8 reps', reps: [5, 6, 8], load: 'including bar',
    alt: 'The lifter presses a barbell above their chest with feet planted and a rack around the bench.',
    cues: [
      'Use a spotter or set rack safeties before lifting. Start with a light training bar if a standard bar feels heavy.',
      'Plant your feet and keep your upper back and hips on the bench. Grip the bar evenly with thumbs wrapped around it.',
      'Lower the bar toward your mid-to-lower chest under control. Press up smoothly and re-rack before you tire.',
    ],
  },
  'box-step-up': {
    name: 'Box step-up', aliases: ['Uppstig á kassa', 'Uppstig'], group: 'Squat', equipment: 'Sturdy plyo box', art: ['addition', 1, 1],
    requires: [['box']], dose: '5–8 reps per side', reps: [5, 6, 8], perSide: true, load: 'per dumbbell', loadGear: ['dumbbells'],
    alt: 'The lifter rests the entire lead foot on a low box with their other foot on the floor.',
    cues: [
      'Choose a low, stable box on a flat floor. Place your entire lead foot on top.',
      'Drive through the lead foot to stand on the box. Keep the knee tracking with your toes.',
      'Step back down slowly and finish your reps on each side. Start with bodyweight.',
    ],
  },
  'ab-wheel-rollout': {
    name: 'Kneeling ab-wheel rollout', aliases: ['Rollout'], group: 'Core', equipment: 'Ab wheel', art: ['conditioning', 0, 0],
    requires: [['ab-wheel']], dose: '4–6 reps', reps: [3, 5, 7],
    alt: 'The lifter kneels and rolls an ab wheel forward while keeping their torso braced.',
    cues: [
      'Kneel on a padded surface with the wheel under your shoulders and both hands on the handles.',
      'Brace your trunk and roll forward slowly. Start with a short reach and stop before your lower back arches.',
      'Pull the wheel back toward your knees under control. Shorten the reach if you lose your brace.',
    ],
  },
  'jump-rope': {
    name: 'Jump rope', aliases: ['Sippuband', 'Skipping rope'], group: 'Cardio', equipment: 'Jump rope', art: ['conditioning', 1, 0],
    requires: [['rope']], intervals: [10, 20, 30],
    alt: 'The athlete keeps their elbows close and makes a low hop while turning the rope.',
    cues: [
      'Clear space around and above you. Hold the handles near your hips and turn the rope with your wrists.',
      'Use small, soft hops and pause before your timing slips. Start by stepping over the rope if hopping feels too demanding.',
      'Rest or walk gently between bouts. Use an easy walk for time left in the block.',
    ],
  },
  'partner-band-run': {
    name: 'Partner-resisted band run', aliases: ['Teygjuhlaup', 'Tegjuhlaup'], group: 'Cardio', equipment: 'Running belt, resistance band, partner and 30 m lane', art: ['conditioning', 0, 1],
    requires: [['band-run-kit', bandRunLane]], distance: 30,
    alt: 'The runner wears a waist belt with a resistance tether. Their partner stands behind them holding the tether.',
    cues: [
      'Use a waist belt and tether designed for resisted running. Check the connection and clear a straight 30 m lane with space to slow down.',
      'The partner stays behind and moves with the runner to maintain light, even tension. Agree on a stop cue and never let go while the tether is stretched.',
      'Build speed gradually over 30 m each round. Slow down together, release the tension and walk back to recover before repeating.',
    ],
  },
};

const options = {
  warmup: { moves: ['bike', 'treadmill', 'rower'], fallback: 'easy-march' },
  squat: { moves: ['goblet-squat', 'box-squat', 'bulgarian-split-squat', 'box-step-up'], fallback: 'bodyweight-squat' },
  hinge: { moves: ['kettlebell-deadlift', 'glute-bridge'] },
  pull: { moves: ['trx-row', 'dumbbell-row'], fallback: 'prone-w' },
  push: { moves: ['floor-press', 'incline-pushup', 'barbell-bench-press'], fallback: 'wall-pushup' },
  core: { moves: ['suitcase-carry', 'dead-bug', 'farmers-carry', 'ab-wheel-rollout', 'plank'] },
  cardio: { moves: ['treadmill', 'bike', 'rower', 'skierg', 'jump-rope'], fallback: 'easy-march' },
  'circuit-cardio': { moves: ['treadmill', 'bike', 'rower', 'skierg', 'jump-rope', 'partner-band-run'], fallback: 'easy-march' },
  cooldown: { moves: ['bike', 'treadmill'], fallback: 'easy-march' },
  'home-easy': { moves: ['easy-march', 'bike', 'rower'] },
  'home-squat': { moves: ['bodyweight-squat', 'goblet-squat', 'kb-goblet-squat'] },
  'home-hinge': { moves: ['glute-bridge', 'kettlebell-deadlift', 'kb-swing'] },
  'home-pull': { moves: ['prone-w', 'trx-row', 'trx-curl', 'kb-row'] },
  'home-push': { moves: ['wall-pushup', 'floor-press', 'floor-pushup', 'kb-floor-press'] },
  'home-core': { moves: ['dead-bug', 'plank', 'crunch', 'plank-sequence', 'suitcase-carry', 'farmers-carry', 'ab-wheel-rollout'] },
  'home-cardio': { moves: ['easy-march', 'jump-rope', 'bike', 'rower'] },
};

const warmup = { id: 'warmup', name: 'Warm-up', keys: ['warmup'] };
const strength = { id: 'strength', name: 'Strength', keys: ['squat', 'hinge', 'pull', 'push', 'core'] };
const cooldown = { id: 'cooldown', name: 'Cool-down', keys: ['cooldown'] };

export const sessionTypes = {
  balanced: {
    label: 'Balanced',
    hint: 'Five strength moves and an easy cardio block.',
    sections: [warmup, strength, { id: 'cardio', name: 'Cardio', keys: ['cardio'] }, cooldown],
  },
  cardio: {
    label: 'Cardio',
    hint: 'Three blocks at a pace you can talk through. Slow down or switch machines when you need to.',
    sections: [warmup, { id: 'cardio', name: 'Cardio', keys: ['cardio', 'cardio', 'cardio'] }, cooldown],
  },
  strength: {
    label: 'Strength',
    hint: 'Full-body lifts with more time to set up, rest, and practise form.',
    sections: [warmup, strength, cooldown],
  },
  home: {
    label: 'Home',
    hint: 'Full-body strength and cardio. No gear required; select any home equipment you want to use.',
    sections: [
      { ...warmup, keys: ['home-easy'] },
      { ...strength, keys: ['home-squat', 'home-hinge', 'home-pull', 'home-push', 'home-core'] },
      { id: 'cardio', name: 'Cardio', keys: ['home-cardio'] },
      { ...cooldown, keys: ['home-easy'] },
    ],
  },
  circuit: {
    label: 'CrossFit-style circuit',
    hint: 'Two rounds of simple strength stations and conversational cardio. Take the rest you need.',
    sections: [warmup, { id: 'circuit', name: 'Circuit', keys: ['squat', 'hinge', 'pull', 'push', 'circuit-cardio'], rounds: 2 }, cooldown],
  },
};

const blockTimes = {
  40: { warmup: 6, strength: 20, cardio: 10, cooldown: 4 },
  50: { warmup: 7, strength: 25, cardio: 13, cooldown: 5 },
  60: { warmup: 8, strength: 30, cardio: 17, cooldown: 5 },
};

function slotOptions(type) {
  return sessionTypes[type].sections.flatMap(section => section.keys.map(key => options[key]));
}

function pick(items, random) {
  return items[Math.floor(random() * items.length)];
}

export function initialMoves(type = 'balanced') {
  return slotOptions(type).map(slot => slot.moves[0]);
}

export function validMoves(ids, type = 'balanced') {
  const slots = slotOptions(type);
  return Array.isArray(ids) && ids.length === slots.length
    && slots.every((slot, index) => slot.moves.includes(ids[index]) || (slot.fallback && ids[index] === slot.fallback));
}

function canUse(id, available) {
  return !exercises[id].requires || exercises[id].requires.some(group => group.every(gear => available.includes(gear)));
}

function choicesFor(slot, available) {
  const choices = slot.moves.filter(id => canUse(id, available));
  if (choices.length === 0 && slot.fallback) choices.push(slot.fallback);
  return choices;
}

export function fitMovesToEquipment(ids, available, type = 'balanced') {
  const slots = slotOptions(type);
  return ids.map((id, index) => canUse(id, available) ? id : choicesFor(slots[index], available)[0]);
}

export function shuffleMoves(previous, available = defaultEquipment, type = 'balanced', random = Math.random) {
  const slots = slotOptions(type);
  const choices = slots.map(slot => choicesFor(slot, available));
  const ids = [];
  for (const [index, choicesForStep] of choices.entries()) {
    const followsCardio = slots[index] === options.cardio && slots[index - 1] === options.cardio;
    const alternatives = followsCardio ? choicesForStep.filter(id => id !== ids[index - 1]) : choicesForStep;
    ids.push(pick(alternatives.length ? alternatives : choicesForStep, random));
  }
  if (ids.every((id, index) => id === previous[index])) {
    const changeable = choices.map((options, index) => options.length > 1 ? index : -1).filter(index => index >= 0);
    if (changeable.length) {
      const index = pick(changeable, random);
      ids[index] = pick(choices[index].filter(id => id !== ids[index]), random);
    }
  }
  return ids;
}

function alternatives(id, index, available, type) {
  const slot = slotOptions(type)[index];
  const options = choicesFor(slot, available).filter(choice => choice !== id);
  if (options.length === 0 && slot.fallback && id !== slot.fallback) return [slot.fallback];
  return options;
}

export function canSwap(id, index, available, type = 'balanced') {
  return alternatives(id, index, available, type).length > 0;
}

export function swapMove(ids, index, available = defaultEquipment, type = 'balanced', random = Math.random) {
  const choices = alternatives(ids[index], index, available, type);
  if (!choices.length) return [...ids];
  // Cycle Home swaps so someone can reach a specific exercise without repeated random picks.
  const ordered = type === 'home' ? choicesFor(slotOptions(type)[index], available) : null;
  const next = ordered ? ordered[(ordered.indexOf(ids[index]) + 1) % ordered.length] : pick(choices, random);
  return ids.map((id, slot) => slot === index ? next : id);
}

function equipmentLabel(id, available) {
  const move = exercises[id];
  if (move.optionalMat && available.includes('mat')) return 'Exercise mat';
  if (id === 'suitcase-carry') {
    if (!available.includes('kettlebells')) return 'Dumbbell';
    if (!available.includes('dumbbells')) return 'Kettlebell';
  }
  return move.equipment;
}

export function canSetLoad(move, available) {
  return Boolean(move.load && (!available || !move.loadGear || move.loadGear.every(gear => available.includes(gear))));
}

export function describeBlock(move, section, effort, settings = {}, available) {
  if (section === 'warmup' || section === 'cooldown') return 'Easy pace';
  const level = Object.keys(intensityOptions).indexOf(settings.intensity);
  const inherited = effort === 'steady' ? 1 : 0;
  const targetLevel = level < 0 ? inherited : level;

  if (move.distance) {
    const pace = ['easy build-up', 'controlled run', 'brisk, controlled run'][targetLevel];
    return `${move.distance} m per round · ${pace} · walk back to recover`;
  }
  if (move.intervals) {
    return `2 × ${move.intervals[targetLevel]} sec · rest 45–60 sec between bouts`;
  }
  if (move.positions) {
    const sets = effort === 'easy' ? '1–2 sets' : '2–3 sets';
    return `${sets} · ${move.seconds[targetLevel]} sec each: ${move.positions.join(' → ')}`;
  }
  if (move.dose) {
    const unit = move.reps ? 'reps' : 'sec';
    const target = (move.reps || move.seconds)[level];
    const dose = target !== undefined ? `${target} ${unit}${move.perSide ? ' per side' : ''}` : move.dose;
    const sets = section === 'circuit' ? '1 set' : effort === 'easy' ? '1–2 sets' : '2–3 sets';
    const load = canSetLoad(move, available) && settings.weight > 0 ? ` · ${settings.weight} kg ${move.load}` : '';
    return `${sets} · ${dose}${load}`;
  }
  return ['Easy pace', 'Comfortable, steady pace', 'Brisk, controlled pace'][targetLevel];
}

export function buildWorkout(ids, duration, effort, available = defaultEquipment, type = 'balanced', settings = {}) {
  const timing = blockTimes[duration];
  const mainMinutes = duration - timing.warmup - timing.cooldown;
  const steps = [];
  let slotStart = 0;
  for (const section of sessionTypes[type].sections) {
    const { id, name, keys, rounds = 1 } = section;
    const totalMinutes = id === 'warmup' || id === 'cooldown' || type === 'balanced' || type === 'home'
      ? timing[id]
      : mainMinutes;
    const blocks = keys.length * rounds;
    const base = Math.floor(totalMinutes / blocks);
    const extra = totalMinutes % blocks;
    for (let round = 0; round < rounds; round++) {
      for (let index = 0; index < keys.length; index++) {
        const slot = slotStart + index;
        const moveId = ids[slot];
        const move = exercises[moveId];
        steps.push({
          id: moveId, move, slot, section: id,
          phase: rounds > 1 ? `${id}-${round + 1}` : id,
          phaseLabel: rounds > 1 ? `Round ${round + 1}` : name,
          equipment: equipmentLabel(moveId, available),
          minutes: base + Number(round * keys.length + index < extra),
          prescription: describeBlock(move, id, effort, settings[moveId], available),
        });
      }
    }
    slotStart += keys.length;
  }
  return steps;
}
