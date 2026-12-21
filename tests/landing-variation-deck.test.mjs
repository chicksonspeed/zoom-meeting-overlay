import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const testDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(testDir, '..');
const source = await readFile(path.join(rootDir, 'landing-3d.js'), 'utf8');

const variations = source.match(/const LANDING_VARIATIONS = \[[\s\S]*?\n\];/)?.[0];
const keys = source.match(/const LANDING_VARIATION_DECK_KEY[^;]*;\nconst LANDING_VARIATION_LAST_KEY[^;]*;/)?.[0];
const helperStart = source.indexOf('function shuffleLandingVariationIndices()');
const helperEnd = source.indexOf('function configureLandingOverlayFrame(frame)');
assert.ok(variations && keys && helperStart >= 0 && helperEnd > helperStart, 'variation selector source is extractable');

const values = new Map();
const localStorage = {
  getItem(key) { return values.has(String(key)) ? values.get(String(key)) : null; },
  setItem(key, value) { values.set(String(key), String(value)); }
};
let randomState = 0x7a17c0de;
const seededMath = Object.create(Math);
seededMath.random = () => {
  randomState = (1664525 * randomState + 1013904223) >>> 0;
  return randomState / 0x100000000;
};
const window = { location: { search: '' } };
const context = vm.createContext({ localStorage, Math: seededMath, JSON, Number, Set, URLSearchParams, window });
vm.runInContext(`${variations}\n${keys}\n${source.slice(helperStart, helperEnd)}`, context);
const themeCount = vm.runInContext('LANDING_VARIATIONS.length', context);
const overlay = await readFile(path.join(rootDir, 'zoom_meeting_overlay_v2.html'), 'utf8');
const allowedThemes = [...overlay.match(/const ALLOWED_THEMES = new Set\(\[([^\]]+)\]/)[1].matchAll(/'([^']+)'/g)].map(match => match[1]);
const showcasedThemes = vm.runInContext('LANDING_VARIATIONS.map(variation => variation.theme)', context);
assert.deepEqual([...showcasedThemes].sort(), allowedThemes.sort(), 'every supported theme has exactly one showcase');
const visits = vm.runInContext(`Array.from({ length: ${themeCount * 3} }, () => chooseLandingVariation())`, context);

for (let offset = 0; offset < visits.length; offset += themeCount) {
  const deck = visits.slice(offset, offset + themeCount);
  assert.equal(new Set(deck.map((visit) => visit.index)).size, themeCount, `deck ${offset / themeCount + 1} contains every variation once`);
}
for (let index = 1; index < visits.length; index += 1) {
  assert.notEqual(visits[index].index, visits[index - 1].index, `visit ${index + 1} changes variation`);
  assert.notEqual(visits[index].theme, visits[index - 1].theme, `visit ${index + 1} changes theme family`);
}

for (const theme of allowedThemes) {
  window.location.search = `?theme=${theme}`;
  assert.equal(vm.runInContext('chooseLandingVariation().theme', context), theme, 'explicit theme selection wins');
}
window.location.search = '?theme=unsupported';
assert.ok(allowedThemes.includes(vm.runInContext('chooseLandingVariation().theme', context)), 'unknown themes fall back to a valid variation');
console.log('Landing variation deck tests passed.');
