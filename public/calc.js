import { MODELS, TEAM_SIZES, TOP_RATED_24H, CONJECTURES_BY_WEEK } from './data.js';

const teamLogs = TEAM_SIZES.map(Math.log10);
const older = new Set(MODELS.filter((m) => !Object.hasOwn(TOP_RATED_24H, m.id)).map((m) => m.id));

function teamSeries(id) {
  if (older.has(id)) return TOP_RATED_24H.olderMax;
  if (!Object.hasOwn(TOP_RATED_24H, id)) throw new RangeError(`Unknown model: ${id}`);
  return TOP_RATED_24H[id];
}

// Input pairs must be sorted, with strictly increasing x.
export function interpolate(points, x) {
  if (!Number.isFinite(x) || x < points[0][0] || x > points.at(-1)[0]) return null;
  const i = points.findIndex(([at]) => at >= x);
  const [right, end] = points[i];
  if (right === x) return end;
  const [left, start] = points[i - 1];
  return start + ((end - start) * (x - left)) / (right - left);
}

export function leadsAt(modelId, agents) {
  if (!Number.isFinite(agents) || agents < TEAM_SIZES[0] || agents > TEAM_SIZES.at(-1)) return null;
  const values = teamSeries(modelId);
  return interpolate(
    teamLogs.map((x, i) => [x, values[i]]),
    Math.log10(agents)
  );
}

// At a boundary, agents is the tested limit. For older targets an in-range
// result is a minimum, since the curve describes their shared upper bound.
export function equivalentTeam(fromModel, fromAgents, toModel) {
  const goal = leadsAt(fromModel, fromAgents);
  if (goal === null) return null;
  const target = teamSeries(toModel);
  if (goal > target.at(-1)) return { agents: TEAM_SIZES.at(-1), bound: 'more-than-100' };
  if (goal < target[0]) return { agents: TEAM_SIZES[0], bound: 'fewer-than-1' };
  const index = target.indexOf(goal);
  if (index !== -1) return { agents: TEAM_SIZES[index], bound: null };
  const logSize = interpolate(
    target.map((y, i) => [y, teamLogs[i]]),
    goal
  );
  return { agents: 10 ** logSize, bound: null };
}

// ln(y) = a + b*x, fitted to [capability index, leads per billion tokens].
export function expFit(points) {
  if (points.length < 2 || points.some(([x, y]) => !Number.isFinite(x) || !Number.isFinite(y) || y <= 0)) {
    throw new RangeError('Expected at least two finite observations with positive yields');
  }
  const meanX = points.reduce((sum, [x]) => sum + x, 0) / points.length;
  const meanLog = points.reduce((sum, [, y]) => sum + Math.log(y), 0) / points.length;
  let covariance = 0;
  let variance = 0;
  for (const [x, y] of points) {
    covariance += (x - meanX) * (Math.log(y) - meanLog);
    variance += (x - meanX) ** 2;
  }
  if (!variance) throw new RangeError('Capability indices must differ');
  const b = covariance / variance;
  const a = meanLog - b * meanX;
  return { a, b, predict: (x) => Math.exp(a + b * x) };
}

export function shareAfter(week) {
  const count = interpolate(CONJECTURES_BY_WEEK, week);
  return count === null ? null : 1 - count / CONJECTURES_BY_WEEK.at(-1)[1];
}
