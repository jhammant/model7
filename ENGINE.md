# Calculation notes

[`data.js`](public/data.js) is the source for the figures. The brief supplies
the experiment design and context. [`calc.js`](public/calc.js) performs the
numerical work without a browser. The figures in [`plot.js`](public/plot.js),
[`teams.js`](public/teams.js), [`benchmarks.js`](public/benchmarks.js) and
[`campaigns.js`](public/campaigns.js) are redrawn as SVG. Each figure also
has an HTML table. The helix is decorative and encodes no DNA sequence.

## Precision and populations

We keep the precision of the supplied readings for calculation. The plots
use their source ticks to convert pixels into values. Approximate reading
errors of ±1 lead or ±2% on percentages say nothing about variation from
run to run. A value printed by the authors can itself be an estimate.

| Data | Origin |
| --- | --- |
| Team yields and the grouped ceiling | Supplementary Fig. 7b, read off |
| Race | Fig. 4c, traced independently |
| Capability and yield | Fig. 4g, read off. Overall multiplier stated |
| Grader comparisons | Supplementary Fig. 7i, read off across team sizes |
| Catch-up times | Fig. 4h, stated midpoints of projections by the authors |
| Rubric and distribution of grades | Fig. 2b and Fig. 2d, stated |
| Funnel and reconstruction | Paper text and Fig. 4j,k, stated |
| Dates and yield | Fig. 2i,e, traced. Status taken from the figure |
| DNA benchmarks | Fig. 2f,g, mixed. The tables identify printed scores |
| Release status, risk and grants | Risk update and announcement, stated |

The controlled experiment sums mean scores across datasets. Each top-rated
lead contributes the authors’ uncalibrated estimate of its probability of
being true. Fractional totals therefore have a meaning. They cannot tell us
how many leads will survive experiments.

The long campaigns had different prompts, data and numbers of agents. Their
period averages and weekly yields answer a different question. Weekly yield
excludes genome gazing.

## Matching teams

`leadsAt(id, n)` locates the two adjacent measured sizes that bracket the
requested size. It draws the straight segment that a reader sees on the
logarithmic horizontal axis. At measured sizes it returns the original reading.

```text
t = (log10(n) - log10(left)) / (log10(right) - log10(left))
score = leftScore + t * (rightScore - leftScore)
```

`equivalentTeam(from, n, to)` finds the target segment containing that score,
interpolates its log size and raises ten to the result. The display rounds to
whole agents. The function retains fractional agents. No extrapolation is
performed. A source size outside the observed interval returns `null`.

| Bound | Meaning of the returned agent count |
| --- | --- |
| `null` | An in-range match, or a minimum for older targets |
| `more-than-100` | Upper endpoint. The largest team fell short |
| `fewer-than-1` | Lower endpoint. One already exceeds the score |

Ten Model 7 agents give a slightly higher reading than a hundred Mythos 5.2
agents. The inverse therefore returns the upper endpoint with
`more-than-100`. The page calls this a near tie because the difference is
smaller than the reading precision. It makes no prediction beyond the plot.

Opus 5, Opus 5.5 and Mythos 5.1 all use `olderMax`. When one is the target,
round its in-range match up to the next whole agent to get a minimum.
Below the first ceiling value the minimum is unknown. When one is selected
as the source, the comparison uses its ceiling. Its true yield may be lower.

## Time and capability

- The race starts paused at the finish so the whole trace is available
  immediately. Replay starts at zero. Manual scrubbing pauses playback.
  Interpolate linearly in time between adjacent points for each model.
  Small differences from the calculator come from tracing separate figures.
- `shareAfter(week)` subtracts the interpolated cumulative count from the
  final dated count and divides by that same dated count. Undated entries
  are excluded. The background marks the original switch even as the marker
  moves. Example dots use separate vertical lanes to avoid assigning an
  invented count to an example.
- `expFit(points)` accepts pairs of AECI and positive yield. It fits
  `ln(y) = a + b*x` by ordinary least squares with equal weight per model.
  The predictor is `exp(a + b*x)`. The display toggle changes the axis only.
  The fitted endpoint ratio need not equal the ratio of the observed
  endpoints or the paper’s rounded figure. The fit illustrates this sample
  and is drawn only over the observed index range.
- Funnel bar lengths use a base-ten log scale from a count of one. The
  printed counts give the actual totals. Other horizontal bars use a linear
  scale. The reconstruction bars show two overlapping measurements for each
  model, so their percentages should never be added.
