// Small SVG primitives shared by the figures. All labels come from local data.
import { MODELS, SOURCES } from './data.js';

const styles = {
  model7: ['#cd6e59', 'circle'],
  model4: ['#ebb39c', 'square'],
  mythos52: ['#555555', 'diamond'],
  opus55: ['#b0b2b0', 'triangle'],
  mythos51: ['#c7c9c6', 'diamond'],
  opus5: ['#d3d4d0', 'square'],
};
export const models = Object.fromEntries(
  MODELS.map(({ id, name }) => {
    const [colour, shape] = styles[id];
    return [id, { label: name, colour, shape }];
  })
);
export const olderIds = ['opus5', 'opus55', 'mythos51'];
models.olderMax = {
  label: olderIds.map((id) => models[id].label).join(', '),
  colour: '#c6c8c4',
  shape: 'band',
};

export const byId = (id) => document.getElementById(id);
export const fmt = (value) => value.toLocaleString('en-GB', { maximumFractionDigits: 1 });
export const dot = (id) => `<i class="key ${models[id].shape}" style="--series:${models[id].colour}"></i>`;
export const key = (id) => `<span>${dot(id)}${models[id].label}</span>`;
export const legend = (ids) => ids.map(key).join('');
export const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const pos = (x) => +x.toFixed(2);
export const text = (x, y, s, anchor = 'start', style = '') =>
  `<text x="${pos(x)}" y="${pos(y)}" text-anchor="${anchor}" ${style}>${esc(s)}</text>`;
export const line = (x, y, u, v, colour = '#deded5', dash = '', weight = 1) =>
  `<path d="M${pos(x)} ${pos(y)}L${pos(u)} ${pos(v)}" stroke="${colour}" stroke-width="${weight}" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`;
export const rect = (x, y, w, h, colour, opacity = 1) =>
  `<rect x="${pos(x)}" y="${pos(y)}" width="${pos(w)}" height="${pos(h)}" fill="${colour}" opacity="${opacity}"/>`;
export const circle = (x, y, r, colour, stroke = 'white', weight = 1.5) =>
  `<circle cx="${pos(x)}" cy="${pos(y)}" r="${r}" fill="${colour}" stroke="${stroke}" stroke-width="${weight}"/>`;

export function point(x, y, id, r = 5) {
  const { colour, shape } = models[id];
  const border = olderIds.includes(id) || id === 'model4' ? '#746f65' : '#fff';
  const size = r * 1.18;
  if (shape === 'circle') return circle(x, y, r, colour, border);
  const path = {
    square: `M${-r} ${-r}h${2 * r}v${2 * r}h${-2 * r}Z`,
    diamond: `M0 ${-size}L${size} 0 0 ${size} ${-size} 0Z`,
    triangle: `M0 ${-size}L${size} ${r} ${-size} ${r}Z`,
  }[shape];
  return `<path transform="translate(${pos(x)} ${pos(y)})" d="${path}" fill="${colour}" stroke="${border}"/>`;
}

export function path(pairs, x, y, colour, dash = '', width = 2.7) {
  const d = pairs.map(([a, b]) => `${pos(x(a))} ${pos(y(b))}`).join(' ');
  return `<path d="M${d}" stroke="${colour}" stroke-width="${width}" stroke-dasharray="${dash || 'none'}" stroke-linejoin="round" stroke-linecap="round" fill="none"/>`;
}

export function scale(start, end, a, b, log = false) {
  const project = log ? Math.log10 : (n) => n;
  const slope = (b - a) / (project(end) - project(start));
  return (n) => a + (project(n) - project(start)) * slope;
}

// Keep axis text at a readable size. The plotting area changes on resize.
export function axes(
  width,
  {
    xTicks,
    yTicks,
    xLabel,
    yLabel,
    logX = false,
    logY = false,
    height = 320,
    xDomain = [xTicks[0], xTicks.at(-1)],
    yDomain = [yTicks[0], yTicks.at(-1)],
    top = 34,
    left = 37,
    right = width - 19,
  }
) {
  const bottom = height - 52;
  const x = scale(...xDomain, left, right, logX);
  const y = scale(...yDomain, bottom, top, logY);
  let body = text(0, 14, yLabel, 'start', 'class="axis"');
  for (const tick of yTicks) {
    body += line(left, y(tick), right, y(tick), tick === yTicks[0] ? '#928f84' : '#dddcd3');
    body += text(left - 9, y(tick) + 4, fmt(tick), 'end');
  }
  for (const tick of xTicks) {
    body += line(x(tick), bottom, x(tick), bottom + 5, '#928f84');
    body += text(x(tick), bottom + 20, fmt(tick), 'middle');
  }
  body += text((left + right) / 2, height - 5, xLabel, 'middle', 'class="axis"');
  return { x, y, left, right, bottom, top, body, height };
}

export function table(title, headers, rows) {
  const head = headers.map((h) => `<th scope="col">${esc(h)}</th>`).join('');
  const body = rows
    .map(
      ([first, ...cells]) =>
        `<tr><th scope="row">${esc(first)}</th>${cells.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`
    )
    .join('');
  return `<table><caption>${esc(title)}</caption><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
}

export function figure(id, { title, source, headers, rows, keys = '', draw, stated = false }) {
  const root = byId(id);
  root.innerHTML = `
    <figcaption>${esc(title)}</figcaption>
    <div class="legend">${keys}</div>
    <svg xmlns="http://www.w3.org/2000/svg" role="img"></svg>
    <div class="credit"><a href="${SOURCES.paper.url}">${stated ? 'Stated in' : 'Redrawn from'} ${esc(source)}</a>
      <button class="text" type="button" aria-expanded="false" aria-controls="${id}-data">Show data</button>
    </div>
    <div class="sr data" id="${id}-data">${table(title, headers, rows)}</div>`;
  const button = root.querySelector('button');
  const data = byId(id + '-data');
  button.onclick = () => {
    const hidden = data.classList.toggle('sr');
    button.setAttribute('aria-expanded', String(!hidden));
    button.textContent = hidden ? 'Show data' : 'Hide data';
  };
  const svg = root.querySelector('svg');
  let width;
  function render() {
    width = Math.max(200, svg.clientWidth);
    const { body, height, description } = draw(width);
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    svg.setAttribute('aria-label', [title, description].filter(Boolean).join('. '));
    svg.innerHTML = body;
  }
  render();
  new ResizeObserver(() => {
    if (width !== svg.clientWidth) render();
  }).observe(root);
  return render;
}

// Dragging the plot and using the native range both go through one input path.
export function scrub(id, input, valueAt) {
  const svg = byId(id).querySelector('svg');
  svg.classList.add('scrub');
  function move(event) {
    const box = svg.getBoundingClientRect();
    const value = valueAt(event.clientX - box.left, box.width);
    input.value = (Math.round(value / input.step) * input.step).toFixed(1);
    input.dispatchEvent(new Event('input'));
  }
  svg.onpointerdown = (event) => {
    if (event.button !== 0 || !event.isPrimary) return;
    svg.setPointerCapture(event.pointerId);
    move(event);
  };
  svg.onpointermove = (event) => {
    if (svg.hasPointerCapture(event.pointerId)) move(event);
  };
}

// Horizontal bars use the row labels and printed end values as their scales.
export function bars(width, rows, { label, unit, max }) {
  const step = 34;
  const left = 95;
  const right = width - 72;
  const x = scale(0, max, left, right);
  let body = text(0, 14, label, 'start', 'class="axis"') + text(width, 14, unit, 'end', 'class="axis"');
  rows.forEach(([name, value, display, colour], i) => {
    const y = 38 + step * i;
    body += text(0, y + 4, name);
    body += text(width, y + 4, display, 'end', 'class="value"');
    body += rect(left, y - 6, right - left, 12, '#eeeee8');
    body += rect(left, y - 6, x(value) - left, 12, colour);
  });
  return { height: 26 + rows.length * step, body };
}
