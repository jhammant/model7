// A decorative notebook drawing. The two ribbons are inked along their
// normals, then interleaved half a turn at a time. No sequence data.
const pitch = 166;
const k = Math.PI / pitch;
const ink = ['#383a35', '#bc5139'];
const paper = '#fbfaf5';
const round = (n) => +n.toFixed(2);

function point(x, strand, edge) {
  const sign = strand ? 1 : -1;
  const wave = Math.sin(k * x);
  const slope = sign * k * 69 * Math.cos(k * x);
  const radius = 13 - 7 * wave ** 2;
  const offset = (edge * radius) / Math.hypot(1, slope);
  return [round(x - slope * offset), round(sign * wave * 69 + offset)];
}

function ribbon(start, strand) {
  const pen = ink[strand];
  const track = (edge) => Array.from({ length: 85 }, (_, i) => point(start + (i * pitch) / 84, strand, edge));
  const side = strand ? 1 : -1;
  const strokes = [];
  const outline = [...track(-1), ...track(1).reverse()];
  strokes.push(`<path d="M${outline.join(' ')}Z" stroke-width="1.4" fill="${paper}"/>`);
  // Fine contour lines, with a strip of bare paper left as a highlight.
  for (let i = 0; i <= 17; i++) {
    const edge = i / 9 - 1;
    const width = edge > -0.5 && edge < -0.15 ? 0.25 : 0.85 + edge * 0.52;
    strokes.push(`<path d="M${track(edge * side).join(' ')}" stroke-width="${round(width)}"/>`);
  }
  const hatching = [];
  for (let i = 2; i < pitch - 2; i += 1.85) {
    const x = start + i;
    const y = 0.24 + Math.sin(i * 2.7) * 0.12 - 1.14 * Math.cos(k * x) ** 6;
    hatching.push(`M${point(x - 2, strand, side * y)} L${point(x + 1, strand, side)}`);
  }
  strokes.push(`<path d="${hatching.join('')}" stroke-width=".8"/>`);
  return `<g stroke="${pen}">${strokes.join('')}</g>`;
}

export function helix() {
  const layers = [];
  for (let turn = -1; turn <= 1; turn++) {
    const start = (turn - 0.5) * pitch;
    for (let i = 0; i < 14; i++) {
      const x = start + ((i + 0.5) * pitch) / 14;
      const y = 69 * Math.sin(k * x);
      if (Math.abs(y) < 12) continue;
      for (const strand of [0, 1]) {
        const end = strand ? y : -y;
        const gap = Math.sign(end) * 2;
        layers.push(`<g stroke="${ink[strand]}">
          <path d="M${round(x)},${gap}V${round(end)}" stroke-width="4" stroke-linecap="round"/>
          <path d="M${round(x - 0.6)},${gap}V${round(end)}" stroke="${paper}" stroke-width="1.25"/>
        </g>`);
      }
    }
    const front = turn === 0 ? 1 : 0;
    layers.push(ribbon(start, 1 - front), ribbon(start, front));
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 442" aria-hidden="true" fill="none">
    <defs>
      <pattern id="squares" width="22" height="22" patternUnits="userSpaceOnUse">
        <path d="M0 22V0H22" stroke="#a19b82" stroke-width="0.85"/>
      </pattern>
      <radialGradient id="fade"><stop offset="25%" stop-color="white"/><stop offset="100%" stop-color="white" stop-opacity="0"/></radialGradient>
      <mask id="edge"><ellipse cx="280" cy="221" rx="306" ry="242" fill="url(#fade)"/></mask>
    </defs>
    <path fill="url(#squares)" mask="url(#edge)" opacity=".67" d="M0 0H560V442H0Z"/>
    <g stroke="#898675" stroke-width=".85">
      <path d="M83 88h10m-5 -5v10 M457 352h10m-5 -5v10 M193 44h10m-5 -5v10 M369 396h10m-5 -5v10"/>
      <path stroke-dasharray="4 5" d="M31 376L529 66 M81 290L450 59 M110 383L479 152"/>
    </g>
    <g transform="translate(280 221) rotate(-32)" stroke-linejoin="round">${layers.join('')}</g>
  </svg>`;
}
