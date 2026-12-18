import {
  CONJECTURES_BY_WEEK,
  FUNNEL,
  GRADE_SHARE,
  HIGHLIGHTS,
  RUBRIC,
  SWITCH_WEEK,
  WEEKLY_YIELD,
} from './data.js';
import { interpolate, shareAfter } from './calc.js';
import {
  axes,
  byId,
  circle,
  figure,
  fmt,
  key,
  line,
  models,
  path,
  rect,
  scale,
  scrub,
  text,
  esc,
} from './plot.js';

export function rubric() {
  figure('rubric', {
    title: 'How significant is the lead?',
    source: 'Fig. 2b',
    headers: ['Grade', 'Significance'],
    rows: RUBRIC.map((r) => [r.grade, r.text]),
    draw(width) {
      const step = width < 310 ? 54 : 43;
      let body = text(9, 15, 'Grade') + text(70, 15, 'Significance');
      RUBRIC.forEach(({ grade, text: meaning }, i) => {
        const y = 26 + i * step;
        const high = i < 2;
        body += rect(0, y, width, step - 2, high ? '#f6e2d9' : '#f1f1ea');
        body += circle(26, y + step / 2, 13, high ? '#a64431' : '#dadbd3', 'none');
        body += text(26, y + step / 2 + 4, grade, 'middle', high ? 'class="on-dark"' : 'class="value"');
        const lines = wrap(meaning, width - 62);
        lines.forEach((s, j) => {
          body += text(52, y + step / 2 + 4 + (j - (lines.length - 1) / 2) * 15, s);
        });
      });
      return { body, height: 26 + step * RUBRIC.length, description: 'Grades 4 and 5 are top-rated.' };
    },
  });
}

// Text on small plots can take more than one row.
function wrap(string, pixels) {
  const lines = [''];
  for (const word of string.split(' ')) {
    const combined = (lines.at(-1) + ' ' + word).trim();
    if (combined.length * 6.6 > pixels) lines.push(word);
    else lines[lines.length - 1] = combined;
  }
  return lines;
}

const total = FUNNEL.at(-2).n;
const dated = CONJECTURES_BY_WEEK.at(-1)[1];
const maxWeek = CONJECTURES_BY_WEEK.at(-1)[0];
const minWeek = CONJECTURES_BY_WEEK[0][0];
const million = new Intl.NumberFormat('en-GB', {
  notation: 'compact',
  compactDisplay: 'long',
  maximumFractionDigits: 1,
});

function funnel() {
  byId('funnel-title').textContent =
    `From ${million.format(FUNNEL[0].n)} leads to ${FUNNEL.at(-1).n} lab results`;
  byId('bench').textContent = `${total} conjectures, ${FUNNEL.at(-1).n} with early lab evidence`;
  figure('funnel-plot', {
    title: 'From search to experiment',
    source: 'the paper’s results',
    stated: true,
    headers: ['Stage', 'Count'],
    rows: FUNNEL.map((item) => [item.label, fmt(item.n)]),
    draw(width) {
      const x = scale(1, FUNNEL[0].n, 0, width, true);
      let body = text(0, 14, 'Stage') + text(width, 14, 'Count (log scale)', 'end');
      let y = 45;
      FUNNEL.forEach(({ n, label }, i) => {
        const lines = wrap(label, width - 86);
        body += text(width, y, fmt(n), 'end', 'class="value"');
        lines.forEach((s, j) => {
          body += text(0, y + j * 16, s);
        });
        y += 12 + (lines.length - 1) * 16;
        body += rect(0, y, width, 17, '#ebece6');
        body += rect(0, y, x(n), 17, i < FUNNEL.length - 2 ? '#777970' : '#bf5840');
        y += 49;
      });
      return {
        body,
        height: y - 24,
        description: 'Logarithmic bar lengths. Each stage counts a smaller subset.',
      };
    },
  });
}

function gradeShare() {
  const shades = ['#d8d9d2', '#a8aaa3', '#5c5f59', '#b3432e'];
  const labels = ['1', '2', '3', '4 or 5'];
  const periods = Object.entries(GRADE_SHARE);
  figure('grades', {
    title: 'Share of leads by grade',
    source: 'Fig. 2d',
    stated: true,
    headers: ['Period', ...labels.map((g) => 'Grade ' + g)],
    rows: periods.map(([id, shares]) => [models[id].label, ...Object.values(shares).map((n) => n + '%')]),
    keys: labels
      .map((g, i) => `<span><i class="swatch" style="background:${shades[i]}"></i>Grade ${g}</span>`)
      .join(''),
    draw(width) {
      let body = text(0, 14, 'Period') + text(width, 14, 'Share (%)', 'end');
      periods.forEach(([id, shares], i) => {
        const y = 41 + i * 61;
        body += text(0, y, models[id].label);
        body += text(width, y, shares.g45 + '% top-rated', 'end', 'class="value"');
        let left = 0;
        Object.values(shares).forEach((share, j) => {
          const size = (width * share) / 100;
          body += rect(left, y + 9, size, 25, shades[j]);
          if (size >= 30)
            body += text(
              left + size / 2,
              y + 26,
              share + '%',
              'middle',
              j === 2 ? 'class="on-dark"' : 'class="value"'
            );
          left += size;
        });
      });
      return { body, height: 142 };
    },
  });
}

function weeklyYield() {
  figure('weekly', {
    title: 'Weekly yield, excluding genome gazing',
    source: 'Fig. 2e',
    headers: ['Week', 'Top-rated leads per billion output tokens'],
    rows: WEEKLY_YIELD,
    draw(width) {
      const plot = axes(width, {
        xTicks: [2, 4, 6, 8, WEEKLY_YIELD.at(-1)[0]],
        yTicks: [0, 10, 20, 30],
        xLabel: 'Campaign week',
        yLabel: 'Top-rated leads per billion tokens',
        height: 213,
      });
      const { x, y } = plot;
      plot.body += path(WEEKLY_YIELD, x, y, '#53544f');
      for (const [week, value] of WEEKLY_YIELD) plot.body += circle(x(week), y(value), 4, '#53544f');
      return plot;
    },
  });
}

// Keep the example dots in their own lane. Their dates are known, their
// exact sequence within a week is not. Stack nearby dots to avoid overlap.
function examples(x) {
  const lanes = [];
  return HIGHLIGHTS.map(({ name, week, status }) => {
    let lane = lanes.findIndex((previous) => x(week) - previous > 11);
    if (lane === -1) lane = lanes.length;
    lanes[lane] = x(week);
    const fill = status === 'validated' ? '#375c50' : '#fff';
    const mark = circle(x(week), 69 - 12 * lane, 4, fill, '#375c50', 1.5);
    return `<g><title>${esc(name)}, week ${week}, ${status}</title>${mark}</g>`;
  }).join('');
}

function timelinePlot(width, week) {
  const plot = axes(width, {
    xTicks: [minWeek, 3, 6, 9, maxWeek],
    yTicks: [0, 100, 200, dated],
    xLabel: 'Campaign week',
    yLabel: 'Cumulative conjectures by date first found',
    height: 362,
    top: 95,
  });
  const { x, y, left, right, top, bottom } = plot;
  const boundary = x(SWITCH_WEEK);
  let body = rect(left, top, boundary - left, bottom - top, models.model4.colour, 0.23);
  body += rect(boundary, top, right - boundary, bottom - top, models.model7.colour, 0.23);
  body += plot.body + line(boundary, top, boundary, bottom, '#b5644e', '3 3');
  body += path(CONJECTURES_BY_WEEK, x, y, '#413e38');
  body += line(x(week), top - 12, x(week), bottom, '#983f2c', '', 2);
  body += circle(x(week), y(interpolate(CONJECTURES_BY_WEEK, week)), 7, '#ae4933', 'white', 2);
  body += examples(x);
  const description = `${Math.round(100 * shareAfter(week))}% of dated conjectures found after week ${fmt(week)}. Dots above the curve mark highlighted examples.`;
  return { body, height: plot.height, description };
}

function timeline() {
  const slider = byId('week');
  slider.min = minWeek;
  slider.max = maxWeek;
  slider.value = SWITCH_WEEK;
  const portion = Math.round(100 * shareAfter(SWITCH_WEEK));
  byId('timing-title').textContent = `The ${portion}% claim`;
  byId('dated').textContent =
    `We have dates for ${dated} of the ${total} conjectures. About ${portion}% first appeared after the switch around week ${SWITCH_WEEK}. That tells us when the work happened.`;
  byId('highlights').innerHTML = HIGHLIGHTS.map(
    ({ name, week, status }) =>
      `<li>Week ${week}, ${esc(name)} (${status === 'validated' ? 'preliminary lab evidence' : status})</li>`
  ).join('');
  const redraw = figure('weeks', {
    title: 'When conjectures first appeared',
    source: 'Fig. 2i',
    headers: ['Week', 'Cumulative conjectures'],
    rows: CONJECTURES_BY_WEEK,
    keys: `${key('model4')}${key('model7')}<span><i class="example solid"></i>Early lab evidence</span><span><i class="example"></i>Awaiting tests</span>`,
    draw: (width) => timelinePlot(width, +slider.value),
  });
  function update() {
    const week = +slider.value;
    byId('share').innerHTML =
      `<strong>${Math.round(100 * shareAfter(week))}%</strong> of dated conjectures were first found after week <b>${fmt(week)}</b>.`;
    slider.setAttribute('aria-valuetext', 'Week ' + fmt(week));
    redraw();
  }
  slider.oninput = update;
  byId('reset').onclick = () => {
    slider.value = SWITCH_WEEK;
    update();
  };
  scrub('weeks', slider, (px, width) => scale(37, width - 19, minWeek, maxWeek)(px));
  update();
}

export function campaigns() {
  funnel();
  gradeShare();
  timeline();
  weeklyYield();
}
