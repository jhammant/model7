import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MODELS,
  TEAM_SIZES,
  TOP_RATED_24H,
  CONJECTURES_BY_WEEK,
  HIGHLIGHTS,
  GRADE_SHARE,
  FUNNEL,
  RACE_30,
  PER_TOKEN,
  GRADER_CHECK,
  QUESTIONS,
  RSI,
  TOOL_BUILD,
  DNA_BENCH,
  REDERIVE,
  WEEKLY_YIELD,
} from '../public/data.js';
import { models, olderIds } from '../public/plot.js';

test('every cumulative trace has increasing times and non-decreasing counts', () => {
  for (const series of [CONJECTURES_BY_WEEK, ...Object.values(RACE_30)]) {
    assert.equal(series[0][1], 0);
    series.slice(1).forEach(([time, value], i) => {
      assert.ok(time > series[i][0]);
      assert.ok(value >= series[i][1]);
    });
  }
});

test('each team series increases at every tested size, including the upper limit', () => {
  for (const series of [TEAM_SIZES, ...Object.values(TOP_RATED_24H)]) {
    assert.equal(series.length, TEAM_SIZES.length);
    assert.ok(series.slice(1).every((v, i) => v > series[i]));
  }
});

test('every model has a distinct ID, a page label and a colour', () => {
  assert.equal(new Set(MODELS.map((m) => m.id)).size, MODELS.length);
  for (const { id, name } of MODELS) {
    assert.equal(models[id].label, name);
    assert.match(models[id].colour, /^#[0-9a-f]{6}$/i);
    assert.equal(olderIds.includes(id), !Object.hasOwn(TOP_RATED_24H, id));
    assert.ok(PER_TOKEN[id] > 0);
    assert.ok(GRADER_CHECK.byGrader[id] > 0);
  }
  for (const values of [
    TOP_RATED_24H,
    RACE_30,
    GRADE_SHARE,
    REDERIVE.centralClaimStated,
    REDERIVE.conjecturesWith90pctClaims,
    GRADER_CHECK.byGrader,
    ...Object.values(DNA_BENCH),
  ]) {
    for (const id of Object.keys(values)) {
      if (['augustus', 'evo2Finder', 'specialistTools'].includes(id)) continue;
      assert.ok(models[id]?.label && models[id].colour, id);
    }
  }
});

test('each race ends at the team-size chart value within reading precision', () => {
  for (const [id, points] of Object.entries(RACE_30)) {
    const [hour, score] = points.at(-1);
    assert.equal(hour, 24);
    assert.ok(Math.abs(score - TOP_RATED_24H[id][TEAM_SIZES.indexOf(30)]) <= 1);
  }
});

test('timeline, highlights and funnel use consistent populations', () => {
  assert.ok(FUNNEL.slice(1).every(({ n }, i) => n < FUNNEL[i].n));
  const [last, dated] = CONJECTURES_BY_WEEK.at(-1);
  assert.ok(dated <= FUNNEL.at(-2).n);
  for (const { week } of HIGHLIGHTS) assert.ok(week >= CONJECTURES_BY_WEEK[0][0] && week <= last);
  assert.equal(HIGHLIGHTS.filter((h) => h.status === 'validated').length, FUNNEL.at(-1).n);
  assert.ok(WEEKLY_YIELD.slice(1).every(([w], i) => w > WEEKLY_YIELD[i][0]));
});

test('each period accounts for all grades', () => {
  for (const grades of Object.values(GRADE_SHARE)) {
    assert.equal(
      Object.values(grades).reduce((sum, n) => sum + n, 0),
      100
    );
  }
});

test('key-number questions have a recognised tone, an answer, a finding and a source', () => {
  const tones = new Set(['supported', 'partly', 'misread', 'context']);
  for (const { question, answer, tone, finding, source } of QUESTIONS) {
    assert.ok(tones.has(tone), question);
    assert.ok(question && answer && finding && source);
  }
});

test('key-number findings quote the figures in data.js', () => {
  const text = QUESTIONS.map((q) => q.finding).join(' ');
  for (const value of [TOP_RATED_24H.model7[0], TOP_RATED_24H.mythos52[1], TOP_RATED_24H.mythos52[2], TOP_RATED_24H.model7[1], TOP_RATED_24H.mythos52[3]]) {
    assert.ok(text.includes(String(value)), `${value} missing`);
  }
});

test('the RSI ladder runs from happening now to not yet, with one current step', () => {
  const statuses = RSI.ladder.map((r) => r.status);
  assert.deepEqual(statuses, ['done', 'now', 'early', 'not-yet']);
  assert.ok(RSI.verdict.startsWith('Not fully'));
  for (const { text, basis } of RSI.evidence) assert.ok(text && basis);
  assert.ok(RSI.evidence.some((e) => e.text.includes('2.17')));
});

test('Model 7 highlight inputs are present and ahead of Model 4', () => {
  assert.ok(DNA_BENCH.exonJunctions.model7 > DNA_BENCH.exonJunctions.augustus);
  assert.ok(DNA_BENCH.systemsNamed.model7 > DNA_BENCH.systemsNamed.model4);
  assert.ok(PER_TOKEN.model7 > PER_TOKEN.model4);
  assert.ok(TOOL_BUILD.fasterLow >= 2 && TOOL_BUILD.fasterHigh <= 6);
  assert.ok(REDERIVE.centralClaimStated.model7 > REDERIVE.centralClaimStated.model4);
});
