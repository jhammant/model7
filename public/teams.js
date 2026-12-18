import { TEAM_SIZES, TOP_RATED_24H, RACE_30 } from './data.js';
import { leadsAt, equivalentTeam, interpolate } from './calc.js';
import {
  byId,
  fmt,
  models,
  olderIds,
  dot,
  key,
  legend,
  figure,
  axes,
  path,
  point,
  circle,
  line,
  scale,
  scrub,
} from './plot.js';

const ids = Object.keys(RACE_30);
const first = TEAM_SIZES[0];
const last = TEAM_SIZES.at(-1);
const maximum = 'olderMax';
const isUpper = (id) => id === maximum || olderIds.includes(id);
const label = (id) => models[id].label + (isUpper(id) ? ' (at most)' : '');
const many = (n) => (n === 1 ? 'agent' : 'agents');
const withinReadingError = (goal, score) => Math.abs(goal - score) < 1;

function comparison(model, size, target) {
  const { agents, bound } = equivalentTeam(model, size, target);
  const goal = leadsAt(model, size);
  if (bound === 'more-than-100') {
    if (!isUpper(target) && withinReadingError(goal, leadsAt(target, last))) {
      return `≈ ${last} agents (within reading precision)`;
    }
    return `More than ${last} agents`;
  }
  if (bound === 'fewer-than-1') {
    return isUpper(target) ? 'Minimum unknown' : 'One already scores higher';
  }
  if (isUpper(target)) return `At least ${Math.ceil(agents)} ${many(Math.ceil(agents))}`;
  const n = Math.round(agents);
  return `≈ ${n} ${many(n)}`;
}

function teamPlot(width, model, size) {
  const goal = leadsAt(model, size);
  const plot = axes(width, {
    xTicks: TEAM_SIZES,
    yTicks: [0, 20, 40, 60, 80, 100],
    yDomain: [0, 110],
    xLabel: 'Agents per team (log scale)',
    yLabel: 'Top-rated leads',
    logX: true,
    height: width < 420 ? 315 : 395,
  });
  const { x, y, left, right, bottom } = plot;
  const band = TEAM_SIZES.map((n) => `${x(n)},${y(leadsAt(maximum, n))}`).join(' ');
  let body =
    plot.body +
    `<polygon points="${left},${bottom} ${band} ${right},${bottom}" fill="${models.olderMax.colour}" opacity=".75"/>`;
  for (const id of [...ids, maximum]) {
    const pairs = TEAM_SIZES.map((n) => [n, leadsAt(id, n)]);
    body += path(pairs, x, y, models[id].colour, '', id === maximum ? 1 : 3);
    if (id !== maximum) {
      for (const [n, score] of pairs) body += point(x(n), y(score), id, 4);
    }
  }
  body += line(left, y(goal), right, y(goal), '#372f29', '5 4', 1.6);
  body += line(x(size), y(goal), x(size), bottom, '#372f29', '3 3');
  for (const id of [...ids, maximum]) {
    const match = equivalentTeam(model, size, id);
    if (!match.bound) body += circle(x(match.agents), y(goal), 5, 'white', models[id].colour, 3);
  }
  body += circle(x(size), y(goal), 8, models[model].colour, '#302b25', 2);
  return {
    body,
    height: plot.height,
    description: `${size} ${label(model)}, ${fmt(goal)} top-rated leads. The guide marks this score across models.`,
  };
}

export function calculator() {
  const select = byId('model');
  const slider = byId('agents');
  const options = [...ids, ...olderIds];
  select.innerHTML = options.map((id) => `<option value="${id}">${label(id)}</option>`).join('');
  slider.min = first;
  slider.max = last;
  slider.value = first;
  byId('limits').innerHTML = `<span>${first}</span><span>${last}</span>`;
  const redraw = figure('teams', {
    title: 'Top-rated leads after 24 hours',
    source: 'Supplementary Fig. 7b',
    keys: legend(ids) + `<span>${dot(maximum)}${label(maximum)}</span>`,
    headers: ['Agents', ...[...ids, maximum].map(label)],
    rows: TEAM_SIZES.map((n, i) => [n, ...[...ids, maximum].map((id) => TOP_RATED_24H[id][i])]),
    draw: (width) => teamPlot(width, select.value, +slider.value),
  });
  function update() {
    const id = select.value;
    const size = +slider.value;
    const score = leadsAt(id, size);
    byId('count').value = size;
    const reference = isUpper(id) ? maximum : id;
    const targets = ['model7', 'mythos52', 'model4', maximum].filter((t) => t !== reference);
    const rows = targets
      .map((t) => `<div>${key(t)}<strong>${comparison(id, size, t)}</strong></div>`)
      .join('');
    const note = isUpper(id)
      ? 'Comparing with this model’s ceiling. Its actual score could be lower.'
      : `Beyond ${last} agents the experiment gives no team sizes to compare.`;
    byId('matches').innerHTML = `
      <p>${size} ${models[id].label} ${many(size)}<br><strong>${isUpper(id) ? 'At most' : '≈'} ${fmt(score)} top-rated leads</strong></p>
      <h3>To match ${isUpper(id) ? 'the ceiling' : 'this score'}</h3>
      <div class="results">${rows}</div><small>${note}</small>`;
    redraw();
  }
  slider.oninput = update;
  select.onchange = update;
  update();
}

const finish = RACE_30.model7.at(-1)[0];

function racePlot(width, hour) {
  const plot = axes(width, {
    xTicks: [0, 6, 12, 18, finish],
    yTicks: [0, 15, 30, 45, 60],
    xLabel: 'Hours elapsed',
    yLabel: 'Top-rated leads',
  });
  const { x, y, bottom, top } = plot;
  let body = plot.body + line(x(hour), top, x(hour), bottom, '#827e71', '4 4');
  const scores = [];
  for (const id of ids) {
    const data = RACE_30[id];
    const now = interpolate(data, hour);
    const trace = data.filter(([time]) => time < hour);
    trace.push([hour, now]);
    body += path(trace, x, y, models[id].colour) + point(x(hour), y(now), id);
    scores.push(`${label(id)} ${fmt(now)}`);
  }
  return { height: plot.height, body, description: `After ${fmt(hour)} hours, ${scores.join(', ')}` };
}

export function race() {
  const slider = byId('hour');
  const play = byId('play');
  slider.max = finish;
  slider.value = finish;
  byId('race-size').textContent = TEAM_SIZES[2];
  const redraw = figure('race-plot', {
    title: 'Leads accumulated by equal teams',
    source: 'Fig. 4c',
    headers: ['Model', 'Hours', 'Top-rated leads'],
    rows: ids.flatMap((id) => RACE_30[id].map((pair) => [label(id), ...pair])),
    keys: legend(ids),
    draw: (width) => racePlot(width, +slider.value),
  });
  let frame = null;
  function update() {
    const hour = +slider.value;
    const minutes = Math.round(hour * 60);
    byId('time').value = `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, '0')}m`;
    const scores = ids.map((id) => [id, fmt(interpolate(RACE_30[id], hour))]);
    byId('standings').innerHTML = scores
      .map(([id, score]) => `<div>${key(id)}<strong>${score}</strong></div>`)
      .join('');
    slider.setAttribute(
      'aria-valuetext',
      [byId('time').value, ...scores.map(([id, score]) => label(id) + ' ' + score)].join(', ')
    );
    redraw();
  }
  function pause() {
    cancelAnimationFrame(frame);
    frame = null;
    play.textContent = +slider.value === finish ? 'Replay' : 'Play';
  }
  play.onclick = () => {
    if (frame !== null) return pause();
    if (+slider.value === finish) slider.value = 0;
    play.textContent = 'Pause';
    const start = performance.now();
    const offset = +slider.value;
    update();
    function tick(time) {
      const previous = slider.value;
      slider.value = (offset + Math.max(0, time - start) / 500).toFixed(1);
      if (previous !== slider.value) update();
      if (+slider.value >= finish) pause();
      else frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  };
  slider.oninput = () => {
    pause();
    update();
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  });
  scrub('race-plot', slider, (px, width) => scale(37, width - 19, 0, finish)(px));
  update();
}
