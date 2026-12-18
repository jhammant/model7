import { SOURCES, TEAM_SIZES, GRADER_CHECK, QUESTIONS, RISK, WORLD, WATCH, PER_TOKEN, DNA_BENCH, REDERIVE, TOOL_BUILD, RSI } from './data.js';
import { leadsAt, equivalentTeam } from './calc.js';
import { byId, models, dot, fmt, esc } from './plot.js';
import { helix } from './helix.js';
import { calculator, race } from './teams.js';
import { campaigns, rubric } from './campaigns.js';
import { efficiency, dna } from './benchmarks.js';

const date = (iso) =>
  new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
const link = (source, name) => `<a href="${esc(source.url)}">${esc(name ?? source.title)}</a>`;
const list = new Intl.ListFormat('en-GB');

function navigation() {
  const menu = byId('menu');
  const nav = byId('nav');
  const toggle = (open) => {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  };
  menu.onclick = () => toggle(!nav.classList.contains('open'));
  document.addEventListener('click', (event) => {
    if (!menu.contains(event.target)) toggle(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      toggle(false);
      menu.focus();
    }
  });
}

function overview() {
  document.querySelector('.illustration').innerHTML = helix();
  byId('date').dateTime = SOURCES.paper.date;
  byId('date').textContent = date(SOURCES.paper.date);
  const [solo, ten, , largest] = TEAM_SIZES;
  const estimate = equivalentTeam('model7', solo, 'mythos52');
  const about = Math.round(estimate.agents / 10) * 10;
  byId('answer').innerHTML =
    `One Model 7 agent matches <strong>about ${about} Mythos 5.2 agents</strong>, and ${ten} Model 7 agents match ${largest} of them. Even ${largest} Opus 5.5 agents find fewer top-rated leads than a single Model 7 agent.`;
  const entries = [
    ['model7', ten],
    ['mythos52', largest],
    ['opus55', largest],
  ];
  byId('scores').innerHTML = entries
    .map(
      ([id, n]) =>
        `<div><span>${dot(id)}${n} ${models[id].label}</span><strong>${id === 'opus55' ? '≤' : ''}${fmt(leadsAt(id, n))}</strong></div>`
    )
    .join('');
  byId('larger').textContent = list.format(TEAM_SIZES.slice(1).map(String)) + ' agents';
  const ratios = Object.values(GRADER_CHECK.byGrader);
  byId('bias').textContent =
    `Could Model 7 favour its own work? When other models checked samples, the advantage over Mythos 5.2 held at roughly ${Math.round(Math.min(...ratios))} to ${Math.round(Math.max(...ratios))} times as many top-rated leads per token.`;
}

function questions() {
  byId('checks').innerHTML = QUESTIONS.map(({ question, answer, tone, finding, source }, i) => {
    const reference = source.startsWith('Announcement') ? SOURCES.announcement : SOURCES.paper;
    return `<article id="number-${i + 1}">
      <span class="chip ${tone}">${esc(answer)}</span>
      <h3>${esc(question)}</h3>
      <p>${esc(finding)}</p>
      ${link(reference, source)}
    </article>`;
  }).join('');
}

function world() {
  byId('world-cards').innerHTML = WORLD.map(({ area, title, text, source, basis }) => `<article>
      <span class="chip context">${esc(area)}</span>
      <h3>${esc(title)}</h3>
      <p>${esc(text)}</p>
      ${link(SOURCES[source], `Based on: ${SOURCES[source].title}, ${basis}`)}
    </article>`).join('');
  byId('watch').innerHTML = WATCH.map((s) => `<li>${esc(s)}</li>`).join('');
}

function modelSeven() {
  byId('model7-intro').textContent =
    'Model 7 is Anthropic’s newest model. It has not been released: Anthropic runs it only internally, in restricted computing clusters. In the paper’s controlled tests it came out ahead of the Claude models before it on every measure below.';
  const team = Math.round(equivalentTeam('model7', TEAM_SIZES[0], 'mythos52').agents / 10) * 10;
  const { exonJunctions: exon, systemsNamed: systems } = DNA_BENCH;
  const tiles = [
    [`≈${team}`, 'Mythos 5.2 agents matched by one Model 7 agent', `Counting top-rated leads found in 24 hours. One Model 7 agent also beat a team of ${TEAM_SIZES.at(-1)} Opus 5.5 agents.`, 'Supplementary Fig. 7b'],
    [`${fmt(PER_TOKEN.model7 / PER_TOKEN.mythos52)}×`, 'the top-rated leads per token of Mythos 5.2', `About ${fmt(PER_TOKEN.model7 / PER_TOKEN.model4)}× Model 4, the model before it, and about ${PER_TOKEN.statedFoldAcrossSix}× Opus 5.`, 'Fig. 4g'],
    [`${exon.model7}%`, 'of exon junctions found by reading raw DNA', `With no tools. Model 4 found ${exon.model4}% and Mythos 5.2 ${exon.mythos52}%. AUGUSTUS, a standard gene-finding program, found ${exon.augustus}%.`, 'Fig. 2f'],
    [`${systems.model7}%`, 'of recently published genetic systems named from the sequence', `Model 4 named ${systems.model4}% and Mythos 5.2 ${systems.mythos52}%. Specialist tools managed ${systems.specialistTools}%.`, 'Fig. 2g'],
    [`${TOOL_BUILD.fasterLow}–${TOOL_BUILD.fasterHigh}×`, 'faster tools than Model 4 built for the same job', 'Teams of 10 agents built structural alignment pipelines. Model 7’s was also more sensitive.', TOOL_BUILD.source],
    [`${REDERIVE.centralClaimStated.model7}%`, 'of conjectures whose main idea it rebuilt from anonymised data', `With no scientific literature to lean on. It recovered nearly every claim for ${REDERIVE.conjecturesWith90pctClaims.model7}% of them; Model 4 managed ${REDERIVE.conjecturesWith90pctClaims.model4}%.`, 'Fig. 4j,k'],
  ];
  byId('m7-tiles').innerHTML = tiles
    .map(([value, label, detail, source]) => `<div class="tile">
      <strong>${esc(value)}</strong>
      <span>${esc(label)}</span>
      <p>${esc(detail)}</p>
      <small>${link(SOURCES.paper, source)}</small>
    </div>`)
    .join('');
  byId('model7-note').textContent =
    'All of these come from Anthropic’s own tests. Model 7 is internal, so nobody outside Anthropic can check them yet.';
}

function rsi() {
  byId('rsi-verdict').textContent = RSI.verdict;
  byId('rsi-summary').textContent = RSI.summary;
  byId('ladder').innerHTML = RSI.ladder
    .map(({ rung, status, label, note }) => `<li class="${status}">
      <span class="chip">${esc(label)}</span>
      <h3>${esc(rung)}</h3>
      <p>${esc(note)}</p>
    </li>`)
    .join('');
  byId('rsi-evidence').innerHTML = RSI.evidence
    .map(({ text, basis }) => `<li>${esc(text)} <small>${link(SOURCES.riskUpdate, basis)}</small></li>`)
    .join('');
}

function risk() {
  byId('risk').innerHTML = `<p>${esc(RISK.riskLevel)} Anthropic is slowing itself down on purpose:</p>`;
  byId('actions').innerHTML = RISK.actions.map((s) => `<li>${esc(s)}</li>`).join('');
}

function sources() {
  const { paper, announcement, catalog, riskUpdate } = SOURCES;
  document.querySelectorAll('[data-source]').forEach((a) => {
    a.href = SOURCES[a.dataset.source].url;
  });
  byId('references').innerHTML = `
    <li>${link(paper)}<br>${esc(paper.authors)}, ${date(paper.date)}. An Anthropic technical paper, ${paper.pages} pages. It has not been peer reviewed.</li>
    <li>${link(announcement)}, ${date(announcement.date)}</li>
    <li>${link(catalog)}</li>
    <li>${link(riskUpdate)}, ${date(riskUpdate.date)}</li>`;
}

export function boot() {
  navigation();
  overview();
  rubric();
  calculator();
  race();
  efficiency();
  campaigns();
  dna();
  questions();
  modelSeven();
  rsi();
  world();
  risk();
  sources();
}

if (typeof document !== 'undefined') boot();
