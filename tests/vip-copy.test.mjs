import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { test } from 'node:test';
const source = readFileSync(new URL('../zoom_meeting_overlay_v2.html', import.meta.url), 'utf8');
const copyHelper = source.slice(source.indexOf('function setVipInstrumentText('), source.indexOf('function applyConfig('));
const doseHelper = source.slice(source.indexOf('function formatDoseLabel('), source.indexOf('function getDoseData('));
test('upper-left text is literal, hides when blank, fits long wording and restores normal spacing', () => {
  const scope = vm.createContext({}); vm.runInContext(copyHelper, scope);
  const attrs = {};
  const el = { textContent:'', width:100, setAttribute(key, value) { attrs[key] = value; }, removeAttribute(key) { delete attrs[key]; }, getComputedTextLength() { return this.width; } };
  scope.setVipInstrumentText(el, 'A room <for everyone> 🖤', 200);
  assert.equal(el.textContent, 'A room <for everyone> 🖤'); assert.equal(attrs.hidden, undefined);
  el.width = 450; scope.setVipInstrumentText(el, 'A much longer room title', 200);
  assert.equal(attrs.textLength, '200'); assert.equal(attrs.lengthAdjust, 'spacingAndGlyphs');
  scope.setVipInstrumentText(el, '', 200); assert.equal(attrs.hidden, '');
  el.width = 70; scope.setVipInstrumentText(el, 'VIP', 200);
  assert.equal(attrs.hidden, undefined); assert.equal(attrs.textLength, undefined); assert.equal(attrs.lengthAdjust, undefined);
});
test('VIP timer prefix is editable or hidden while other themes keep their labels', () => {
  let theme = 'vip-room';
  const document = { body:{ dataset:{ vipDoseLabel:'NEXT SET' }, classList:{ contains:value => value === theme } } };
  const scope = vm.createContext({ document }); vm.runInContext(doseHelper, scope);
  assert.equal(scope.formatDoseLabel('00:15:00'), 'NEXT SET: 00:15:00');
  document.body.dataset.vipDoseLabel = ''; assert.equal(scope.formatDoseLabel('00:15:00'), '00:15:00');
  theme = 'acid'; assert.equal(scope.formatDoseLabel('00:15:00'), 'DOSE: 00:15:00');
  theme = 'sticker'; assert.equal(scope.formatDoseLabel('00:15:00'), 'DOSE // 00:15:00');
});
