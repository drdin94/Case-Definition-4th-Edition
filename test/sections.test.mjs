// Run: node test/sections.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { toSections } from '../src/lib/sections.ts';
import { SUMMARY } from '../src/lib/summary.ts';

const h = (n, x) => ({ t: 'h', n, x });
const p = (x) => ({ t: 'p', x });
const s = toSections([p('intro'), h('1', 'Case Definition'), p('a'), h('1.1', 'Clinical'), p('b'), h('i', 'Item'), h('1.2', 'Lab'), h('2', 'Classification')]);
assert.equal(s.length, 3);
assert.equal(s[0].head, null);
assert.deepEqual(s[1].subs.map((x) => [x.head?.n ?? '', x.blocks.map((b) => b.x)]), [['', ['a']], ['1.1', ['b', 'Item']], ['1.2', []]]);
assert.deepEqual(s[2].subs, []);

// Every block of every disease must still be shown after grouping.
const { diseases } = JSON.parse(readFileSync(new URL('../public/data/content.json', import.meta.url), 'utf8'));
for (const d of diseases) {
  const kept = toSections(d.blocks).flatMap((sec) => [sec.head, ...sec.subs.flatMap((sub) => [sub.head, ...sub.blocks])]).filter(Boolean);
  assert.deepEqual(kept, d.blocks, d.name);
}
// Summary links must point at real diseases, and notification times must match the official table (PDF 126-128).
const byId = Object.fromEntries(diseases.map((d) => [d.id, d]));
for (const p of SUMMARY.flatMap((g) => g.points)) if (p.id) assert.ok(byId[p.id], p.id);
assert.equal(diseases.length, 58);
assert.equal(byId['rubella-congenital-syndrome'].notify.within, '7 days');
assert.equal(byId['mumps'].notify.within, '24 hours (for cluster)');
assert.equal(byId['life-threatening-microorganisms'].notify.within, '24 hours');
assert.ok(!byId['influenza-like-illness-ili'].blocks.some((b) => /life.threatening microorganisms/i.test(b.x)));
assert.equal(byId['severe-acute-respiratory-syndrome-sars'].prevNotify.within, '24 hours');
// Every table image must have a place in its disease text.
for (const d of diseases) for (const f of d.figures) assert.ok(d.blocks.some((b) => b.x.includes(f.after)), f.file);
// Images carry their real size (no layout shift) and stay 64-colour (palette PNG) after a data rebuild.
const { forms } = JSON.parse(readFileSync(new URL('../public/data/content.json', import.meta.url), 'utf8'));
for (const f of [...forms, ...diseases.flatMap((d) => d.figures)]) {
  const png = readFileSync(new URL(`../public/${f.file}`, import.meta.url));
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20), png[25]], [f.width, f.height, 3], f.file);
}
// Each notification form has its own downloadable PDF.
assert.equal(forms.length, 2);
for (const f of forms) assert.equal(readFileSync(new URL(`../public/${f.pdf}`, import.meta.url)).subarray(0, 5).toString(), '%PDF-', f.pdf);
const { parseDiseaseId, titleFor } = await import('../src/lib/nav.ts');
assert.equal(titleFor('home'), 'Case Definitions, 4th Edition');
assert.equal(titleFor('disease', 'Zika'), 'Zika \u00b7 Case Definitions, 4th Edition');
assert.match(titleFor('disease'), /^Disease not found/);
assert.equal(parseDiseaseId('%E0'), '%E0');
const { nextTheme, savedTheme } = await import('../src/lib/theme.ts');
assert.deepEqual(['auto', 'light', 'dark'].map(nextTheme), ['light', 'dark', 'auto']);
assert.equal(savedTheme.get(), 'auto'); // no storage here: must not throw
savedTheme.set('dark');
const { scrollMemory } = await import('../src/lib/scroll.ts');
let n = 0;
const visit = scrollMemory('home', () => `new${++n}`);
const disease = visit(900, undefined); // scrolled down the list, then opened a disease
assert.deepEqual(disease, { id: 'new1', y: 0 });
assert.deepEqual(visit(300, 'home'), { id: 'home', y: 900 }); // Back
assert.deepEqual(visit(950, 'new1'), { id: 'new1', y: 300 }); // Forward
assert.equal(visit(0, 'from-before-reload').y, 0);
console.log('sections tests ok');
