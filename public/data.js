// Every number the page shows, with where it came from.
//
// "Read off" values were measured from the published figures (the paper embeds them as
// 2000-pixel images, so they were read by pixel against each chart's own tick marks).
// Expect about ±1 unit on the lead counts and ±2% on the read-off percentages. Values the
// paper states in its text are marked `stated` and are exact.

export const SOURCES = {
  paper: {
    title: 'Scaling agentic discovery reveals anomalous biological phenomena',
    authors: 'Yoon, Kallenbach, Peng, Molina et al. (Anthropic)',
    date: '2026-12-17',
    pages: 53,
    url: 'https://www.anthropic.com/document/scaling-agentic-discovery-reveals-anomalous-biological-phenomena',
    note: 'Anthropic technical paper posted with the Claude Conjectures launch; not peer reviewed.',
  },
  announcement: {
    title: 'Introducing Claude Conjectures',
    date: '2026-12-17',
    url: 'https://www.anthropic.com/conjectures',
  },
  catalog: {
    title: 'Claude Conjectures catalog',
    url: 'https://conjectures.claude.com/',
  },
  riskUpdate: {
    title: 'December 2026 AI R&D Risk Update',
    date: '2026-12-10',
    pages: 49,
    url: 'https://assets.claude.com/5138206ba4bff1f425c849a6198b806a4d962ad5.pdf',
  },
  // Where the viral claim circulated. We could not read the Reddit threads (they did not load
  // for us); the claim text below is as shared with us and as it appears in the X post.
  social: [
    { label: 'r/accelerate thread', url: 'https://www.reddit.com/r/accelerate/s/fRcGGpKBZn' },
    { label: 'r/accelerate thread', url: 'https://www.reddit.com/r/accelerate/s/gKWBG2KAam' },
    { label: 'X post (Dr Singularity)', url: 'https://x.com/Dr_Singularity/status/2133660252059148447' },
  ],
};

// The models, in the order the paper's capability index (AECI) puts them.
// aeci: read off Fig. 4g's x axis.
export const MODELS = [
  { id: 'opus5', name: 'Opus 5', aeci: 171.0, released: true },
  { id: 'mythos51', name: 'Mythos 5.1', aeci: 175.0, released: true },
  { id: 'opus55', name: 'Opus 5.5', aeci: 177.0, released: true },
  { id: 'mythos52', name: 'Mythos 5.2', aeci: 178.9, released: true },
  { id: 'model4', name: 'Model 4', aeci: 181.9, released: false },
  { id: 'model7', name: 'Model 7', aeci: 185.9, released: false },
];

// Supplementary Fig. 7b (PDF page 49, the "page 49" the posts cite): top-rated leads after
// 24 hours, by team size. Means over replicate runs, summed over the three datasets; leads
// weighted by their (uncalibrated) probability of being true. Read off.
// The three older models sit on top of each other at the bottom of the chart; the paper
// labels them but they cannot be told apart reliably, so only an upper bound is given.
export const TEAM_SIZES = [1, 10, 30, 100];
export const TOP_RATED_24H = {
  model7: [9.6, 27.7, 57.2, 103.9],
  model4: [2.8, 14.0, 23.2, 49.4],
  mythos52: [0.3, 7.4, 10.7, 27.6],
  // Opus 5, Opus 5.5 and Mythos 5.1: each at most this many at each team size.
  olderMax: [0.5, 2.0, 5.5, 7.2],
};

// Fig. 4c: top-rated leads of 30-agent teams over 24 hours. [hours, leads], traced.
export const RACE_30 = {
  model7: [[0, 0], [1.4, 2.3], [2.6, 6.3], [3.8, 9.9], [4.9, 13.5], [6.1, 16.9], [7.3, 20.7], [8.5, 24.1], [9.7, 27.8], [10.9, 31.3], [12.1, 35.3], [13.2, 38.5], [14.4, 41.6], [15.6, 43.9], [16.8, 45.8], [18.0, 47.5], [19.2, 49.4], [20.3, 51.3], [21.5, 53.1], [22.7, 55.0], [24, 56.8]],
  model4: [[0, 0], [1.5, 0], [3.8, 2.6], [6.1, 6.2], [8.5, 9.2], [10.9, 12.6], [12.0, 14.3], [13.2, 15.8], [15.6, 18.4], [16.8, 18.9], [18.0, 19.5], [19.2, 20.2], [20.3, 21.0], [22.7, 22.1], [24, 23.0]],
  mythos52: [[0, 0], [2.6, 0], [3.8, 1.6], [4.9, 2.6], [6.1, 3.3], [7.3, 4.0], [8.5, 5.2], [9.7, 6.0], [10.9, 6.9], [12.1, 7.9], [14.4, 8.2], [16.8, 8.8], [19.2, 9.4], [21.5, 9.8], [24, 10.3]],
};

// Fig. 4g: top-rated leads per billion output tokens (30-agent teams) against AECI. Read off.
// The paper fits an exponential and states "about 50-fold across six models".
export const PER_TOKEN = {
  opus5: 6, mythos51: 15.5, opus55: 22.6, mythos52: 40, model4: 135, model7: 303,
  statedFoldAcrossSix: 50,
};

// Supplementary Fig. 7i: how many times more top-rated leads per token Model 7 found than
// Mythos 5.2 (pooled over team sizes), depending on which model did the grading. Read off.
// This is the paper's check that Model 7 grading its own work did not create the gap.
export const GRADER_CHECK = {
  original: 6.5,
  byGrader: { model7: 6.2, model4: 6.4, mythos52: 6.0, opus55: 6.3, mythos51: 8.1, opus5: 7.0 },
};

// Fig. 4h: time a smaller Model 7 team would need to match 24 hours of 100 Model 7 agents
// (extrapolated from longer runs of 54 to 124 hours). Stated on the figure as midpoints.
export const CATCH_UP = [
  { agents: 30, label: '6 days', days: 6 },
  { agents: 10, label: '2 weeks', days: 14 },
  { agents: 1, label: '2 months', days: 60 },
];

// The discovery funnel across all campaigns (stated in the paper's text).
export const FUNNEL = [
  { n: 2_300_000, label: 'unique leads recorded by agents' },
  { n: 331_000, label: 'flagged as promising and extended by other agents' },
  { n: 60_000, label: 'posted to a forum for Anthropic scientists' },
  { n: 2_000, label: 'that scientists engaged with' },
  { n: 270, label: 'curated as conjectures' },
  { n: 4, label: 'with preliminary lab evidence so far' },
];

// Fig. 2i: cumulative conjectures by the week each was first found (267 of the 270 dated).
// Model 4 in use from week 1, Model 7 from about week 7.6 (the methods say "from week 8").
// [week, cumulative conjectures], traced.
export const SWITCH_WEEK = 7.6;
export const CONJECTURES_BY_WEEK = [[1, 0], [2, 3], [3, 8], [3.5, 25], [4, 31], [4.5, 38], [5, 47], [5.5, 51], [6, 52], [6.5, 58], [7, 62], [7.5, 66], [8, 71], [8.5, 85], [9, 104], [9.5, 125], [10, 138], [10.5, 152], [11, 200], [11.5, 249], [12, 267]];
// The paper's highlighted examples on that timeline (week read off; status from the figure).
export const HIGHLIGHTS = [
  { name: 'FRIDGE (RNA-guided DNA cutters)', week: 1.9, status: 'validated' },
  { name: 'Ebg enzyme substrate', week: 3.1, status: 'validated' },
  { name: 'Coral nucleases', week: 7.1, status: 'validated' },
  { name: 'Animal inteins (self-splicing proteins)', week: 8.8, status: 'validated' },
  { name: 'Shark smell receptors', week: 8.85, status: 'awaiting tests' },
  { name: '1- and 2-letter exons', week: 8.85, status: 'awaiting tests' },
  { name: 'Wolbachia repeats', week: 9.0, status: 'awaiting tests' },
  { name: 'Ring swarms', week: 10.1, status: 'awaiting tests' },
  { name: 'Guide-built mRNAs', week: 10.85, status: 'awaiting tests' },
  { name: 'A 23rd amino acid', week: 11.4, status: 'awaiting tests' },
];

// Fig. 2e: top-rated leads per billion output tokens, per week of the main campaigns (all
// models in use that week; excludes genome gazing). [week, yield], traced.
export const WEEKLY_YIELD = [[2, 0.4], [3, 0.8], [4, 0.8], [5, 0.7], [6, 0.5], [7, 2.1], [8, 2.9], [9, 7.7], [10, 13.3], [10.7, 28.0]];

// Fig. 2d: share of leads at each rubric grade while each model was in use (stated on the figure).
export const GRADE_SHARE = {
  model4: { g1: 44, g2: 41, g3: 14, g45: 1 },
  model7: { g1: 14, g2: 56, g3: 28, g45: 2 },
};

// The five-point significance rubric (Fig. 2b). 4 and 5 are "top-rated".
export const RUBRIC = [
  { grade: 5, text: 'broad impact across biology' },
  { grade: 4, text: 'revises a domain of life or a core process' },
  { grade: 3, text: 'new mechanism or redefined field' },
  { grade: 2, text: 'new insight into one family or pathway' },
  { grade: 1, text: 'minor detail' },
];

// Fig. 2f-g: reading raw DNA without tools. Percent, by model. Opus 5 and Model 7 values and
// Model 4's 47% are printed on the figure; the rest are read off.
export const DNA_BENCH = {
  exonJunctions: { opus5: 25, opus55: 35, mythos52: 85, model4: 95, model7: 96, augustus: 73, evo2Finder: 97 },
  systemsNamed: { opus5: 26, opus55: 35, mythos52: 37, model4: 47, model7: 66, specialistTools: 3 },
};

// Fig. 4j-k rederivation test: given anonymised data and no literature, did the model reach
// the conjecture? (stated in the text)
export const REDERIVE = {
  centralClaimStated: { model7: 99.7, model4: 97, mythos52: 91 },
  conjecturesWith90pctClaims: { model7: 89, model4: 79, mythos52: 53 },
  withoutData: 'Model 7 stated the central claim of only one conjecture when the data were withheld.',
};

// What the December risk update says about Model 7 (stated).
export const RISK = {
  status: 'Internal only. Not released; all Model 7 internal deployments run in restricted computing clusters.',
  threshold: 'Anthropic says Model 7 crosses its Responsible Scaling Policy threshold for "Automated R&D in key domains".',
  acceleration: 'Central estimate of AI capability progress speed-up from its capability index: 2.17x the historical rate, with a confidence interval that extends below 2x.',
  riskLevel: 'Catastrophic risk from this threat model moved from "low" (August 2026) to "uncertain".',
  actions: [
    'Delayed its next major pretraining run by at least six weeks (to January 2027).',
    'Adopted an experimental 14-day wait before using new frontier models for capabilities research.',
    'Strengthened monitoring of internal agents, while saying important gaps remain.',
  ],
};

// What this means for the world. Our interpretation, each point tied to what the sources say.
// `source` is a key of SOURCES; `basis` names the part of it the point rests on.
export const WORLD = [
  {
    area: 'Science',
    title: 'Good ideas stop being the scarce part',
    text: 'In a few months, teams of agents working with a small group of scientists produced hundreds of conjectures. Anthropic says its scientists would normally be lucky to have a handful of ideas this strong in a year. Per token, the yield of top-rated leads rose about fiftyfold across six models. If that continues, the hard part of discovery moves from having the idea to checking it.',
    source: 'paper',
    basis: 'Fig. 4g; announcement',
  },
  {
    area: 'The lab bench',
    title: 'Experiments do not speed up like tokens',
    text: 'Of 270 conjectures, 4 have early lab evidence. Pipettes, cell cultures and peer review run at human speed. Anthropic is offering up to $100 million in grants to buy that bench time, and asks labs to publish results within six months, including the ones that fail. Expect more of the world\'s lab capacity to go on testing machine-made ideas.',
    source: 'announcement',
    basis: '"How to apply"; paper, Discussion',
  },
  {
    area: 'Medicine',
    title: 'New tools, if they hold up',
    text: 'The catalog lists about 60 candidate natural gene editors, one new family of DNA-cutting enzymes (FRIDGE) with early lab support, and a more speculative link between how cells reuse cut RNA and autoimmune disease after infections. Any route to patients still runs through years of experiments and trials.',
    source: 'announcement',
    basis: '"Conjectures across the tree of life"',
  },
  {
    area: 'AI itself',
    title: 'The same curve is pointing at AI research',
    text: 'Anthropic says Model 7 crosses its "Automated R&D in key domains" threshold (it stresses that AI research is not fully automated) and estimates AI capability is now improving at about 2.17 times its historical pace, partly because AI is helping. The biology result is one visible example of a wider speed-up.',
    source: 'riskUpdate',
    basis: 'Sections 1 and 2',
  },
  {
    area: 'Safety',
    title: 'Capability is arriving faster than certainty',
    text: 'Anthropic has kept Model 7 internal, delayed its next major training run by at least six weeks, and now calls the catastrophic risk from this speed-up "uncertain" rather than low. Biology is dual use: researchers get these models through a verification programme with safeguards built for biological work.',
    source: 'riskUpdate',
    basis: 'Sections 1 and 3; announcement, "How to apply"',
  },
  {
    area: 'Work',
    title: 'Scientists become editors and testers',
    text: 'In the paper, people chose questions, challenged the agents\' reasoning in a shared forum and decided what was worth testing. The agents organised themselves into coordinators, tool builders, red teams and auditors. The human job shifts towards judgement, taste and the experiment.',
    source: 'paper',
    basis: 'Results; Supplementary Fig. 7j',
  },
];

// What would show whether this holds up (dates stated in the announcement).
export const WATCH = [
  'Grant reviews start in the first week of January 2027. Lab results, including failures, are due within six months of each award.',
  'Outside scientists checking the catalog: how many conjectures turn out to be known already, or wrong.',
  'Whether Model 7, or a model like it, is released, and with what safeguards.',
  'Peer review of the paper, and whether other labs see the same scaling with their own models.',
];

// Grants (stated in the announcement).
export const GRANTS = {
  total: 'up to $100 million',
  perProject: '$120,000 cash (including up to $20,000 indirect costs) plus $100,000 in Claude credits',
};

// The viral claims, checked against the paper. `verdict` is one of: supported, roughly,
// partly, misread, context.
export const CLAIMS = [
  {
    claim: 'One Model 7 agent beats 30 Mythos 5.2 agents working together.',
    verdict: 'roughly',
    finding: 'Close, but not ahead: one Model 7 agent found about 9.6 top-rated leads in 24 hours; 30 Mythos 5.2 agents found about 10.7. Between the team sizes that were tested, one Model 7 agent matches roughly 20 Mythos 5.2 agents.',
    source: 'Supplementary Fig. 7b (PDF page 49)',
  },
  {
    claim: '…or 100 Opus 5.5 agents working together.',
    verdict: 'supported',
    finding: 'Yes: about 9.6 for one Model 7 agent against about 7 for 100 Opus 5.5 agents.',
    source: 'Supplementary Fig. 7b',
  },
  {
    claim: '10 Model 7 agents roughly match 100 Mythos 5.2 agents.',
    verdict: 'supported',
    finding: 'Yes: about 27.7 against 27.6 top-rated leads in 24 hours.',
    source: 'Supplementary Fig. 7b',
  },
  {
    claim: 'About 75% of the 270 conjectures were generated by Model 7.',
    verdict: 'partly',
    finding: 'The paper says about 75% were first found after the switch to Model 7. That is a date split: every model in use counted, and the two periods also differed in data, prompts and number of agents.',
    source: 'Results, "Three months of agentic discovery"; Fig. 2i; Methods',
  },
  {
    claim: 'Discoveries rose 10-50x per token going from Model 4 to Model 7.',
    verdict: 'misread',
    finding: 'Two different numbers. About 10x per token was seen between the Model 4 and Model 7 periods of the big campaigns (other things changed too). About 50x is across six models, Opus 5 to Model 7, in controlled runs. In those controlled runs Model 7 beat Model 4 by about 2.2x per token.',
    source: 'Fig. 2e; Fig. 4g',
  },
  {
    claim: 'Anthropic is putting $100 million behind testing them.',
    verdict: 'supported',
    finding: 'Up to $100 million in grants: $120,000 cash plus $100,000 in Claude credits per accepted project.',
    source: 'Announcement, "How to apply"',
  },
  {
    claim: '"Discoveries"',
    verdict: 'context',
    finding: 'The counts are leads that Claude graded 4 or 5 on a five-point significance scale, not confirmed findings. Four conjectures have preliminary lab evidence so far, and three of those four came from older models.',
    source: 'Methods, "Rubric rating of leads"; Discussion',
  },
];
