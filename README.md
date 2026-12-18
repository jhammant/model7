# Is one Model 7 worth 30 Mythos agents?

[Model 7](https://model7.hammantlabs.com/) is an interactive guide to Anthropic’s
Claude Conjectures paper. Compare teams, replay a day of research, move the
dividing week on the timeline and check the claims circulating online.

## The short answer

The gap is striking. In the controlled experiment, a single Model 7 agent
matched roughly twenty Mythos 5.2 agents. It fell short of thirty, but beat
even the upper limit for a hundred Opus 5.5 agents. Ten Model 7 agents and a
hundred Mythos 5.2 agents were very close. These scores count ideas graded
by AI. Only four conjectures had early lab evidence at publication.
Anthropic has kept Model 7 internal.

## What it means

The page's "What this means for the world" section sets out our reading, each
point tied to the sources: good ideas in biology are getting cheap, the lab
bench becomes the bottleneck, possible new medical tools still need years of
testing, the same speed-up is reaching AI research itself, and Anthropic is
holding Model 7 back while it works on safeguards.

## Run locally

Use Python 3 to serve the static files from the repository root.

```bash
python3 -m http.server -d public 8000
```

Open <http://localhost:8000/>. Serve over HTTP so the browser can load ES
modules. The site uses system fonts, hand-written SVG and local files. It
needs no install, build, CDN, analytics script or internet connection.

## Test

Use a recent Node.js with the built-in test runner.

```bash
npm test
```

The suite covers the calculations, source data, plot scales, local links and
module loading without a browser. For a manual check, compare the solo result
with the ten-agent result, scrub the race, switch the token chart to log,
move and reset the week marker, and open a chart’s data table.

## Where the numbers come from

[`public/data.js`](public/data.js) holds the source values. Some are printed in
the paper or its figures. Others were read by pixel against each chart’s own
ticks. Allow about ±1 lead and ±2% on read-off percentages. The calculator
interpolates between tested team sizes. The older models share an upper
bound because the lines are too close to separate.

[`ENGINE.md`](ENGINE.md) explains how the calculations work and which
comparisons the data support. Serve the contents of [`public/`](public/) at
the site root. [`hl.json`](hl.json) identifies the static directory and host.
The social metadata points to a separately supplied `og.png`.

## Sources

- Yoon, Kallenbach, Peng, Molina et al.,
  [Scaling agentic discovery reveals anomalous biological phenomena](https://www.anthropic.com/document/scaling-agentic-discovery-reveals-anomalous-biological-phenomena).
  Anthropic technical paper, 17 December 2026. It has not been peer reviewed.
- [Introducing Claude Conjectures](https://www.anthropic.com/conjectures)
  and the [conjecture catalogue](https://conjectures.claude.com/).
- [December 2026 AI R&D Risk Update](https://assets.claude.com/5138206ba4bff1f425c849a6198b806a4d962ad5.pdf).
- The [X post](https://x.com/Dr_Singularity/status/2133660252059148447)
  and two r/accelerate threads, [first](https://www.reddit.com/r/accelerate/s/fRcGGpKBZn)
  and [second](https://www.reddit.com/r/accelerate/s/gKWBG2KAam). The threads
  did not load for us. We used the claims supplied to us and the X post.

## Licence

[MIT](LICENSE), copyright 2026 Jon Hammant.

An independent explainer. Not affiliated with or endorsed by Anthropic.
