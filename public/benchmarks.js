import { MODELS, PER_TOKEN, GRADER_CHECK, CATCH_UP, DNA_BENCH, REDERIVE, TEAM_SIZES } from './data.js';
import { expFit } from './calc.js';
import { byId, models, key, axes, figure, path, point, line, rect, bars, text } from './plot.js';

const first = MODELS[0].aeci;
const last = MODELS.at(-1).aeci;
const capability = {
  xTicks: [first, 175, 180, last],
  xLabel: 'Capability index (AECI)',
  xDomain: [first - 0.4, last + 0.4],
};
const benchmarkNames = {
  augustus: 'AUGUSTUS',
  evo2Finder: 'Evo2 Finder',
  specialistTools: 'Specialist tools',
};
const plotted = (values) => MODELS.filter((m) => Object.hasOwn(values, m.id));
const seriesKey = (values, suffix = '') =>
  plotted(values)
    .map(({ id }) => `<span>${key(id)} ${values[id]}${suffix}</span>`)
    .join('');

function tokenChart() {
  const points = MODELS.map((m) => [m.aeci, PER_TOKEN[m.id]]);
  const fit = expFit(points);
  const curve = Array.from({ length: 101 }, (_, i) => {
    const x = first + ((last - first) * i) / 100;
    return [x, fit.predict(x)];
  });
  let logY = false;
  const redraw = figure('token-plot', {
    title: `Yield for teams of ${TEAM_SIZES[2]}`,
    source: 'Fig. 4g',
    headers: ['Model', 'AECI', 'Leads per billion output tokens'],
    rows: MODELS.map((m) => [m.name, m.aeci, PER_TOKEN[m.id]]),
    keys: seriesKey(PER_TOKEN) + '<span class="dashed">Exponential fit</span>',
    draw(width) {
      const plot = axes(width, {
        ...capability,
        logY,
        yLabel: 'Top-rated leads per billion tokens' + (logY ? ' (log)' : ''),
        yTicks: logY ? [5, 10, 30, 100, 300] : [0, 100, 200, 300],
        yDomain: [logY ? 4 : 0, 350],
      });
      const { x, y } = plot;
      plot.body += path(curve, x, y, '#934332', '5 4', 1.8);
      for (const m of MODELS) plot.body += point(x(m.aeci), y(PER_TOKEN[m.id]), m.id, 5.5);
      plot.description = `Top-rated leads rise with capability. ${logY ? 'Logarithmic' : 'Linear'} vertical scale.`;
      return plot;
    },
  });
  for (const id of ['linear', 'log']) {
    byId(id).onclick = () => {
      logY = id === 'log';
      byId('linear').setAttribute('aria-pressed', String(!logY));
      byId('log').setAttribute('aria-pressed', String(logY));
      redraw();
    };
  }
}

function graderChart() {
  const { original, byGrader } = GRADER_CHECK;
  const rows = [
    ['Original', original, original + '×', '#983f2c'],
    ...Object.entries(byGrader).map(([id, value]) => [
      models[id].label,
      value,
      value + '×',
      models[id].colour,
    ]),
  ];
  figure('graders', {
    title: 'Model 7 yield relative to Mythos 5.2',
    source: 'Supplementary Fig. 7i',
    headers: ['Grader', 'Ratio per token'],
    rows: rows.map(([name, , ratio]) => [name, ratio]),
    draw: (width) =>
      bars(width, rows, {
        label: 'Grader',
        unit: 'Yield ratio',
        max: Math.max(...Object.values(byGrader)),
      }),
  });
}

function catchChart() {
  byId('catch-explanation').textContent =
    `How long would it take to match one day of ${TEAM_SIZES.at(-1)} Model 7 agents? The authors projected these times from longer runs. They did not watch the smaller teams for months.`;
  const rows = CATCH_UP.map(({ agents, label, days }) => [
    agents + (agents === 1 ? ' agent' : ' agents'),
    days,
    label,
    models.model7.colour,
  ]);
  figure('catch', {
    title: 'Estimated time for smaller Model 7 teams',
    source: 'Fig. 4h',
    stated: true,
    headers: ['Agents', 'Time', 'Approximate days'],
    rows: CATCH_UP.map(({ agents, label, days }) => [agents, label, days]),
    draw: (width) =>
      bars(width, rows, {
        label: 'Team size',
        unit: 'Time to match',
        max: Math.max(...CATCH_UP.map((d) => d.days)),
      }),
  });
}

export function efficiency() {
  const ratio = (PER_TOKEN.model7 / PER_TOKEN.model4).toFixed(1);
  byId('token-story').innerHTML = `
    <h3>Which comparison?</h3>
    <p>In the full search, the yield of top-rated leads rose about <strong>tenfold</strong> between the Model 4 and Model 7 periods. Several things changed at once.</p>
    <p>In the controlled runs, the gain from Model 4 to Model 7 was about <strong>${ratio}×</strong>. The paper’s <strong>${PER_TOKEN.statedFoldAcrossSix}×</strong> spans all six models, from Opus 5 to Model 7.</p>
    <p>AECI is Anthropic’s version of the Epoch Capabilities Index. It puts models on a common scale of capability.</p>
    <p class="note">Try the log scale. Equal steps upwards now mean equal multiples. An exponential rise looks like a straight line.</p>`;
  tokenChart();
  graderChart();
  catchChart();
}

function dnaChart(id, values, title, source) {
  const tools = Object.keys(values).filter((k) => Object.hasOwn(benchmarkNames, k));
  const entries = plotted(values);
  const rows = entries.map((m) => {
    const printed = m.id === 'model7' || m.id === 'opus5' || (id === 'systems' && m.id === 'model4');
    return [m.name, m.aeci, values[m.id] + '%', printed ? 'Printed' : 'Read off'];
  });
  const baselines = ['#637769', '#904331'];
  figure(id, {
    title,
    source,
    headers: ['Model or tool', 'AECI', 'Score', 'Source'],
    rows: [...rows, ...tools.map((k) => [benchmarkNames[k], 'n/a', values[k] + '%', 'Read off'])],
    keys:
      seriesKey(values, '%') +
      tools
        .map(
          (k, i) =>
            `<span class="dashed" style="--line:${baselines[i]}">${benchmarkNames[k]} ${values[k]}%</span>`
        )
        .join(''),
    draw(width) {
      const plot = axes(width, {
        ...capability,
        yLabel: 'Correct (%)',
        yTicks: [0, 25, 50, 75, 100],
        height: 255,
      });
      const { x, y, left, right } = plot;
      tools.forEach((k, i) => {
        plot.body += line(left, y(values[k]), right, y(values[k]), baselines[i], '5 4', 1.8);
      });
      for (const model of entries) plot.body += point(x(model.aeci), y(values[model.id]), model.id);
      plot.description =
        'Percentage correct against capability, with dashed reference lines for specialist tools.';
      return plot;
    },
  });
}

function recoveryChart() {
  const { centralClaimStated: central, conjecturesWith90pctClaims: recovered } = REDERIVE;
  const ids = Object.keys(central);
  const measures = ['Central claim stated', 'At least 90% of claims recovered'];
  const rows = ids.map((id) => [models[id].label, central[id] + '%', recovered[id] + '%']);
  figure('rederive', {
    title: 'Reconstructing conjectures',
    source: 'Fig. 4j,k and accompanying text',
    stated: true,
    headers: ['Model', ...measures],
    rows,
    keys: `<span><i class="swatch pale"></i>${measures[0]}</span><span><i class="swatch dark"></i>${measures[1]}</span>`,
    draw(width) {
      let body = text(0, 14, 'Model') + text(width, 14, 'Share of conjectures (%)', 'end');
      ids.forEach((id, i) => {
        const y = 40 + i * 56;
        const colour = models[id].colour;
        body += text(0, y, models[id].label);
        body += text(width, y, `${central[id]}% / ${recovered[id]}%`, 'end', 'class="value"');
        body += rect(0, y + 9, width, 15, '#ecece6');
        body += rect(0, y + 9, (width * central[id]) / 100, 15, colour, 0.35);
        body += rect(0, y + 9, (width * recovered[id]) / 100, 15, colour);
      });
      return { body, height: 190 };
    },
  });
  byId('withheld').textContent = REDERIVE.withoutData;
}

export function dna() {
  dnaChart('junctions', DNA_BENCH.exonJunctions, 'Finding exon junctions', 'Fig. 2f');
  dnaChart('systems', DNA_BENCH.systemsNamed, 'Naming systems', 'Fig. 2g');
  recoveryChart();
}
