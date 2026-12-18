import { SOURCES, TEAM_SIZES, GRADER_CHECK, CLAIMS, RISK, WORLD, WATCH } from './data.js';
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
  const [solo, , team, largest] = TEAM_SIZES;
  const estimate = equivalentTeam('model7', solo, 'mythos52');
  const about = Math.round(estimate.agents / 10) * 10;
  byId('answer').innerHTML =
    `One Model 7 agent matches <strong>about ${about} Mythos 5.2 agents</strong>, a little short of ${team}. It beats ${largest} Opus 5.5 agents.`;
  const entries = [
    ['model7', solo],
    ['mythos52', team],
    ['opus55', largest],
  ];
  byId('scores').innerHTML = entries
    .map(
      ([id, n]) =>
        `<div><span>${dot(id)}${n} ${models[id].label}</span><strong>${id === 'opus55' ? '≤' : ''}${fmt(leadsAt(id, n))}</strong></div>`
    )
    .join('');
  const [reddit, followUp, post] = SOURCES.social;
  byId('social').innerHTML =
    `${link(post, 'X')} and Reddit (${link(reddit, 'first thread')}, ${link(followUp, 'second thread')})`;
  byId('larger').textContent = list.format(TEAM_SIZES.slice(1).map(String)) + ' agents';
  const ratios = Object.values(GRADER_CHECK.byGrader);
  byId('bias').textContent =
    `Could Model 7 favour its own work? When other models checked samples, the advantage over Mythos 5.2 held at roughly ${Math.round(Math.min(...ratios))} to ${Math.round(Math.max(...ratios))} times as many top-rated leads per token.`;
}

function claims() {
  const titles = {
    supported: 'Supported',
    roughly: 'Roughly',
    partly: 'Partly',
    misread: 'Misread',
    context: 'Context',
  };
  byId('checks').innerHTML = CLAIMS.map(({ claim, verdict, finding, source }, i) => {
    const reference = source.startsWith('Announcement') ? SOURCES.announcement : SOURCES.paper;
    // The two linked claims share a subject. Make each card stand on its own.
    if (claim.startsWith('…')) {
      claim = claim.replace('…or', 'One Model 7 agent beats');
      const largest = TEAM_SIZES.at(-1);
      finding = `One Model 7 agent scored about ${fmt(leadsAt('model7', TEAM_SIZES[0]))}. Even the upper limit for ${largest} Opus 5.5 agents was only about ${fmt(leadsAt('opus55', largest))}.`;
    }
    return `<article id="claim-${i + 1}">
      <span class="chip ${verdict}">${titles[verdict]}</span>
      <h3>${esc(claim)}</h3>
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

function risk() {
  const status = RISK.status.replace('Not released; all', 'Anthropic has not released it. All');
  const estimate = RISK.acceleration.split(': ')[1];
  byId('risk').innerHTML = `
    <p>${esc(status)} Mythos 5.2 and Opus 5.5 are public.</p>
    <p>${esc(RISK.threshold)} ${esc(RISK.riskLevel)}</p>
    <p>Using its capability index, Anthropic estimates the pace of AI capability progress at ${esc(estimate)}</p>`;
  byId('actions').innerHTML = RISK.actions.map((s) => `<li>${esc(s)}</li>`).join('');
}

function sources() {
  const { paper, announcement, catalog, riskUpdate, social } = SOURCES;
  document.querySelectorAll('[data-source]').forEach((a) => {
    a.href = SOURCES[a.dataset.source].url;
  });
  byId('references').innerHTML = `
    <li>${link(paper)}<br>${esc(paper.authors)}, ${date(paper.date)}. An Anthropic technical paper, ${paper.pages} pages. It has not been peer reviewed.</li>
    <li>${link(announcement)}, ${date(announcement.date)}</li>
    <li>${link(catalog)}</li>
    <li>${link(riskUpdate)}, ${date(riskUpdate.date)}</li>
    <li>${social.map((s) => link(s, s.label)).join(' · ')}</li>`;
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
  claims();
  world();
  risk();
  sources();
}

if (typeof document !== 'undefined') boot();
