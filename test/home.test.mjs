import assert from 'node:assert/strict';
import { test } from 'node:test';
import { allEquipment, buildWorkout, canSwap, exercises, fitMovesToEquipment, homeEquipment, initialMoves, sessionTypes, shuffleMoves, swapMove, validMoves } from '../dist/workouts.mjs';

const bodyweight = new Set(['bodyweight-squat', 'glute-bridge', 'prone-w', 'wall-pushup', 'dead-bug', 'plank', 'easy-march']);
const optionalGear = new Set(['goblet-squat', 'kettlebell-deadlift', 'floor-press', 'suitcase-carry', 'farmers-carry', 'ab-wheel-rollout', 'jump-rope', 'bike', 'rower']);

test('Home works without gear and can swap between dead bug and plank', () => {
  assert.equal(sessionTypes.home.label, 'Home');
  const initial = initialMoves('home');
  const core = initial.indexOf('dead-bug');
  assert.equal(canSwap('dead-bug', core, [], 'home'), true);
  const swapped = swapMove(initial, core, [], 'home', () => 0);
  assert.equal(swapped[core], 'plank');
  assert.deepEqual(initial.filter((_, index) => index !== core), swapped.filter((_, index) => index !== core));
  assert.deepEqual(new Set([...initial, ...swapped]), bodyweight);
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
    for (const value of [0, 0.21, 0.45, 0.69, 0.99]) {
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
