import assert from 'node:assert/strict';
import { test } from 'node:test';
import { allEquipment, buildWorkout, canSwap, describeBlock, exercises, fitMovesToEquipment, homeEquipment, initialMoves, sessionTypes, shuffleMoves, swapMove, validMoves } from '../dist/workouts.mjs';

const bodyweight = new Set(['bodyweight-squat', 'glute-bridge', 'prone-w', 'wall-pushup', 'dead-bug', 'plank', 'crunch', 'plank-sequence', 'floor-pushup', 'easy-march']);
const optionalGear = new Set(['goblet-squat', 'kettlebell-deadlift', 'floor-press', 'suitcase-carry', 'farmers-carry', 'ab-wheel-rollout', 'jump-rope', 'bike', 'rower', 'trx-row', 'trx-curl', 'kb-swing', 'kb-goblet-squat', 'kb-row', 'kb-floor-press']);

test('Home works without gear and can reach every core variation in order', () => {
  assert.equal(sessionTypes.home.label, 'Home');
  const initial = initialMoves('home');
  const core = initial.indexOf('dead-bug');
  assert.equal(canSwap('dead-bug', core, [], 'home'), true);
  const swapped = swapMove(initial, core, [], 'home', () => 0);
  assert.equal(swapped[core], 'plank');
  assert.deepEqual(initial.filter((_, index) => index !== core), swapped.filter((_, index) => index !== core));
  const crunch = swapMove(swapped, core, [], 'home');
  const sequence = swapMove(crunch, core, [], 'home');
  assert.equal(crunch[core], 'crunch');
  assert.equal(sequence[core], 'plank-sequence');
  assert.deepEqual(swapMove(sequence, core, [], 'home'), initial);
  const push = initial.indexOf('wall-pushup');
  assert.equal(swapMove(initial, push, [], 'home')[push], 'floor-pushup');
});

test('every combination of Home gear keeps shuffles and swaps home-friendly', () => {
  const seen = new Set();
  const combinations = Array.from({ length: 2 ** homeEquipment.length }, (_, mask) =>
    homeEquipment.filter((_, i) => mask & (1 << i)));
  for (const available of [...combinations, allEquipment]) {
    let previous = initialMoves('home');
    function check(ids) {
      assert.ok(validMoves(ids, 'home'));
      for (const id of ids) {
        assert.ok(bodyweight.has(id) || optionalGear.has(id), id);
        assert.ok(!exercises[id].requires || exercises[id].requires.some(group => group.every(gear => available.includes(gear))), id);
        seen.add(id);
      }
    }
    for (const value of [0, 0.16, 0.28, 0.43, 0.56, 0.69, 0.81, 0.99]) {
      const ids = shuffleMoves(previous, available, 'home', () => value);
      check(ids);
      for (let index = 0; index < ids.length; index++) {
        check(swapMove(ids, index, available, 'home', () => value));
      }
      previous = ids;
    }
  }
  assert.deepEqual(seen, new Set([...bodyweight, ...optionalGear]));
});

test('each selected Home machine is individually swappable into all three cardio phases', () => {
  const initial = initialMoves('home');
  const blocks = buildWorkout(initial, 40, 'easy', [], 'home');
  for (const phase of ['warmup', 'cardio', 'cooldown']) {
    const { slot } = blocks.find(block => block.section === phase);
    for (const gear of ['bike', 'rower']) {
      assert.equal(canSwap(initial[slot], slot, [gear], 'home'), true);
      const withGear = swapMove(initial, slot, [gear], 'home', () => 0);
      assert.equal(withGear[slot], gear);
      assert.equal(swapMove(withGear, slot, [gear], 'home', () => 0)[slot], 'easy-march');
      assert.equal(fitMovesToEquipment(withGear, [], 'home')[slot], 'easy-march');
    }
  }
});

test('removing gear restores bodyweight choices and all session totals stay correct', () => {
  const weighted = shuffleMoves([], allEquipment, 'home', () => 0.99);
  const restored = fitMovesToEquipment(weighted, [], 'home');
  assert.ok(restored.every(id => bodyweight.has(id)));
  for (const type of Object.keys(sessionTypes)) {
    const ids = shuffleMoves([], allEquipment, type, () => 0.8);
    for (const duration of [40, 50, 60]) {
      const blocks = buildWorkout(ids, duration, 'easy', allEquipment, type);
      assert.equal(blocks.reduce((sum, block) => sum + block.minutes, 0), duration, type);
      assert.ok(blocks.every(block => block.minutes > 0), type);
      assert.equal(blocks[0].section, 'warmup', type);
      assert.equal(blocks.at(-1).section, 'cooldown', type);
      if (type === 'home') assert.equal(blocks.length, 8);
    }
  }
});


test('TRX exercises cycle with straps selected and reset when straps are removed', () => {
  const initial = initialMoves('home');
  const pull = initial.indexOf('prone-w');
  const row = swapMove(initial, pull, ['trx'], 'home');
  const curl = swapMove(row, pull, ['trx'], 'home');
  assert.equal(row[pull], 'trx-row');
  assert.equal(curl[pull], 'trx-curl');
  assert.deepEqual(fitMovesToEquipment(curl, [], 'home'), initial);
});

test('the three-way plank prescribes equal holds on right, left and front', () => {
  const plank = exercises['plank-sequence'];
  const order = 'right side → left side → front';
  assert.equal(describeBlock(plank, 'strength', 'easy'), '1–2 sets · 10 sec each: ' + order);
  assert.equal(describeBlock(plank, 'strength', 'steady'), '2–3 sets · 15 sec each: ' + order);
  assert.equal(describeBlock(plank, 'strength', 'easy', { intensity: 'challenging' }), '1–2 sets · 20 sec each: ' + order);
});

test('pre-update Home plans still validate and keep their moves and gear', () => {
  const legacy = ['bike', 'goblet-squat', 'kettlebell-deadlift', 'prone-w', 'floor-press', 'plank', 'rower', 'easy-march'];
  assert.ok(validMoves(legacy, 'home'));
  assert.deepEqual(fitMovesToEquipment(legacy, ['dumbbells', 'kettlebells', 'bike', 'rower'], 'home'), legacy);
});
