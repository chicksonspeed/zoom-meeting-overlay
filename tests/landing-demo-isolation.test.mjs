import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const testDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(testDir, '..');
const bootstrapSource = await readFile(path.join(rootDir, 'landing-demo-bootstrap.js'), 'utf8');

function createStorage(values) {
  return {
    get length() { return values.size; },
    key(index) { return [...values.keys()][index] ?? null; },
    getItem(key) { return values.has(String(key)) ? values.get(String(key)) : null; },
    setItem(key, value) { values.set(String(key), String(value)); },
    removeItem(key) { values.delete(String(key)); },
    clear() { values.clear(); }
  };
}

function createHarness({ locked = false } = {}) {
  const sentinels = new Map([
    ['overlaySettingsV1', '{"sentinel":"settings"}'],
    ['overlayCustomPresetsV1', '[{"sentinel":"preset"}]'],
    ['overlayDoseDataV1', '{"sentinel":"dose"}']
  ]);
  const nativeStorage = createStorage(sentinels);
  const nativeIndexedDb = {
    openCalls: 0,
    open() { this.openCalls += 1; return {}; }
  };
  const listeners = new Map();
  const controls = new Map([
    ['brands-link-btn', { id: 'brands-link-btn', disabled: false }],
    ['logo-pick-btn', { id: 'logo-pick-btn', disabled: false }],
    ['settings-import-presets', { id: 'settings-import-presets', disabled: false }],
    ['settings-export-presets', { id: 'settings-export-presets', disabled: false }]
  ]);
  const document = {
    documentElement: { dataset: {} },
    addEventListener(type, handler) { listeners.set(`document:${type}`, handler); },
    getElementById(id) { return controls.get(id) || null; }
  };
  const window = {
    location: { href: 'http://localhost:8765/dist/landing-overlay-demo.html' },
    fetch: async () => ({ ok: true }),
    addEventListener(type, handler) { listeners.set(`window:${type}`, handler); },
    BroadcastChannel: class NativeBroadcastChannel extends EventTarget {},
    showDirectoryPicker: () => Promise.resolve('unsafe-directory'),
    showOpenFilePicker: () => Promise.resolve('unsafe-file')
  };

  Object.defineProperty(window, 'localStorage', {
    configurable: !locked,
    writable: !locked,
    value: nativeStorage
  });
  Object.defineProperty(window, 'indexedDB', {
    configurable: !locked,
    writable: !locked,
    value: nativeIndexedDb
  });
  if (locked) {
    const lockedStoragePrototype = {};
    for (const key of ['getItem', 'setItem', 'removeItem', 'clear', 'key']) {
      Object.defineProperty(lockedStoragePrototype, key, { configurable: false, writable: false, value: nativeStorage[key] });
      delete nativeStorage[key];
    }
    Object.setPrototypeOf(nativeStorage, lockedStoragePrototype);

    const lockedIndexedDbPrototype = {};
    Object.defineProperty(lockedIndexedDbPrototype, 'open', { configurable: false, writable: false, value: nativeIndexedDb.open });
    delete nativeIndexedDb.open;
    Object.setPrototypeOf(nativeIndexedDb, lockedIndexedDbPrototype);

    for (const key of ['BroadcastChannel', 'showDirectoryPicker', 'showOpenFilePicker']) {
      Object.defineProperty(window, key, { configurable: false, writable: false, value: window[key] });
    }
  }

  const context = vm.createContext({
    window,
    document,
    URL,
    DOMException,
    EventTarget,
    Map,
    Promise,
    TypeError,
    Object,
    String,
    Boolean,
    console
  });
  vm.runInContext(bootstrapSource, context, { filename: 'landing-demo-bootstrap.js' });
  return { window, document, controls, sentinels, nativeStorage, nativeIndexedDb };
}

{
  const harness = createHarness();
  assert.equal(harness.window.__LANDING_DEMO_READY__, true);
  assert.equal(harness.document.documentElement.dataset.landingDemoBootstrap, 'ready');
  assert.notEqual(harness.window.localStorage, harness.nativeStorage);
  assert.equal(harness.window.localStorage.length, 0);

  harness.window.localStorage.setItem('overlaySettingsV1', '{"demo":true}');
  harness.window.localStorage.setItem('overlayCustomPresetsV1', '[{"demo":true}]');
  harness.window.localStorage.removeItem('overlayDoseDataV1');

  assert.equal(harness.sentinels.get('overlaySettingsV1'), '{"sentinel":"settings"}');
  assert.equal(harness.sentinels.get('overlayCustomPresetsV1'), '[{"sentinel":"preset"}]');
  assert.equal(harness.sentinels.get('overlayDoseDataV1'), '{"sentinel":"dose"}');
  assert.equal(harness.nativeIndexedDb.openCalls, 0);
  assert.throws(() => harness.window.indexedDB.open('overlayFsHandlesV1'), { name: 'SecurityError' });
  assert.equal(harness.window.showDirectoryPicker, undefined);
  assert.equal(harness.window.showOpenFilePicker, undefined);
}

{
  const harness = createHarness({ locked: true });
  assert.equal(harness.window.__LANDING_DEMO_READY__, false);
  assert.equal(harness.document.documentElement.dataset.landingDemoBootstrap, 'blocked');
  for (const control of harness.controls.values()) assert.equal(control.disabled, true);
  assert.equal(harness.sentinels.get('overlaySettingsV1'), '{"sentinel":"settings"}');
  assert.equal(harness.sentinels.get('overlayCustomPresetsV1'), '[{"sentinel":"preset"}]');
  assert.equal(harness.sentinels.get('overlayDoseDataV1'), '{"sentinel":"dose"}');
}

console.log('Landing demo isolation tests passed.');
