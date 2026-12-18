import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { axes, scale } from '../public/plot.js';

const root = new URL('../public/', import.meta.url);
const files = await readdir(root, { recursive: true });

for (const file of files.filter((file) => /\.m?js$/.test(file))) {
  test(`${file} loads without a DOM`, async () => {
    assert.equal(typeof document, 'undefined');
    await import(new URL(file, root));
  });
}

test('local module and stylesheet references, canonical URL and fragment links resolve', async () => {
  const html = await readFile(new URL('index.html', root), 'utf8');
  const ids = Array.from(html.matchAll(/\bid="([^"]+)"/g), (m) => m[1]);
  assert.equal(new Set(ids).size, ids.length);
  for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(id), id);
  for (const [, file] of html.matchAll(/(?:src|href)="\.\/([^"]+)"/g)) assert.ok(files.includes(file), file);
  assert.doesNotMatch(html, /(?:src|rel="stylesheet" href)="https?:/i);
  const sitemap = await readFile(new URL('sitemap.xml', root), 'utf8');
  const urls = Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g), (m) => m[1]);
  assert.deepEqual(urls, ['https://model7.hammantlabs.com/']);
  assert.ok(html.includes(`rel="canonical" href="${urls[0]}"`));
});

test('SVG log plots place powers of ten at equal distances', () => {
  const { x, y, body } = axes(294, {
    xTicks: [1, 10, 30, 100],
    yTicks: [1, 10, 100],
    xLabel: 'Agents',
    yLabel: 'Leads',
    logX: true,
    logY: true,
  });
  assert.equal(x(10) - x(1), x(100) - x(10));
  assert.equal(y(1) - y(10), y(10) - y(100));
  assert.doesNotMatch(body, /NaN|Infinity|undefined/);
  assert.equal(scale(x(1), x(100), 0, 2)(x(10)), 1);
});
