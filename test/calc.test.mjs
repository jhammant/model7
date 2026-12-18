import test from 'node:test';
import assert from 'node:assert/strict';
import { leadsAt, equivalentTeam, expFit, shareAfter, interpolate } from '../public/calc.js';
import {
  TEAM_SIZES,
  TOP_RATED_24H,
  MODELS,
  PER_TOKEN,
  SWITCH_WEEK,
  CONJECTURES_BY_WEEK,
} from '../public/data.js';

test('every measured point survives log interpolation and inversion', () => {
  for (const [id, values] of Object.entries(TOP_RATED_24H)) {
    TEAM_SIZES.forEach((size, i) => {
      assert.equal(leadsAt(id, size), values[i]);
      assert.deepEqual(equivalentTeam(id, size, id), { agents: size, bound: null });
    });
  }
});

test('geometric midpoint of team sizes gives the arithmetic midpoint of their yields', () => {
  const [left, right] = TOP_RATED_24H.model7;
  const actual = leadsAt('model7', Math.sqrt(TEAM_SIZES[0] * TEAM_SIZES[1]));
  assert.ok(Math.abs(actual - (left + right) / 2) < 1e-10);
});

test('no extrapolation or silent conversion of invalid inputs', () => {
  for (const invalid of [-1, 0, 0.99, 101, Infinity, NaN, '10', null]) {
    assert.equal(leadsAt('model7', invalid), null);
    assert.equal(equivalentTeam('model7', invalid, 'model4'), null);
  }
  assert.throws(() => leadsAt('constructor', 10), RangeError);
  assert.throws(() => equivalentTeam('model7', 1, 'other'), RangeError);
});

for (const [size, target, expected] of [
  [1, 'mythos52', 21],
  [1, 'model4', 4],
]) {
  test(`${size} Model 7 matches about ${expected} of ${target}`, () => {
    const { agents, bound } = equivalentTeam('model7', size, target);
    assert.equal(bound, null);
    assert.ok(Math.abs(agents - expected) <= 1.5);
    assert.ok(Math.abs(leadsAt(target, agents) - leadsAt('model7', size)) < 1e-9);
  });
}

test('10 Model 7 and 100 Mythos 5.2 agree within figure precision at the tested limit', () => {
  const { agents, bound } = equivalentTeam('model7', 10, 'mythos52');
  assert.ok(agents >= 98 && agents <= 100);
  assert.equal(bound, 'more-than-100');
  assert.ok(Math.abs(leadsAt('model7', 10) - leadsAt('mythos52', agents)) < 1);
});

test('one Model 7 exceeds 100 Opus 5.5, even using the shared ceiling', () => {
  for (const id of ['opus55', 'mythos51', 'opus5']) {
    assert.deepEqual(equivalentTeam('model7', 1, id), { agents: 100, bound: 'more-than-100' });
    assert.equal(leadsAt(id, 30), leadsAt('olderMax', 30));
  }
});

test('a single agent can already exceed the requested yield', () => {
  assert.deepEqual(equivalentTeam('mythos52', 1, 'model7'), { agents: 1, bound: 'fewer-than-1' });
});

test('all in-range inverse estimates land back on the guide', () => {
  for (const source of MODELS) {
    for (const target of MODELS) {
      for (let size = 1; size <= 100; size++) {
        const match = equivalentTeam(source.id, size, target.id);
        const difference = leadsAt(source.id, size) - leadsAt(target.id, match.agents);
        if (!match.bound) assert.ok(Math.abs(difference) < 1e-9);
        else assert.ok(match.bound === 'more-than-100' ? difference > 0 : difference < 0);
      }
    }
  }
});

test('exponential fit across all six models is consistent with the paper', () => {
  const fit = expFit(MODELS.map(({ id, aeci }) => [aeci, PER_TOKEN[id]]));
  const ratio = fit.predict(185.9) / fit.predict(171);
  assert.ok(ratio >= 35 && ratio <= 70);
});

test('log-linear regression recovers a known curve and rejects undefined fits', () => {
  const fit = expFit([
    [0, 3],
    [1, 6],
    [2, 12],
  ]);
  assert.ok(Math.abs(fit.a - Math.log(3)) < 1e-10);
  assert.ok(Math.abs(fit.b - Math.log(2)) < 1e-10);
  for (const points of [
    [],
    [
      [0, 0],
      [1, 1],
    ],
    [
      [1, 2],
      [1, 3],
    ],
  ]) {
    assert.throws(() => expFit(points), RangeError);
  }
});

test('share uses dated conjectures only and interpolates at the switch', () => {
  const share = shareAfter(SWITCH_WEEK);
  assert.ok(share >= 0.73 && share <= 0.78);
  assert.equal(shareAfter(CONJECTURES_BY_WEEK[0][0]), 1);
  assert.equal(shareAfter(CONJECTURES_BY_WEEK.at(-1)[0]), 0);
  assert.equal(shareAfter(0), null);
  assert.equal(
    interpolate(
      [
        [1, 1],
        [2, 4],
      ],
      1.5
    ),
    2.5
  );
});
