(() => {
  'use strict';

  const guardedControlIds = new Set([
    'brands-link-btn',
    'logo-pick-btn',
    'settings-import-presets',
    'settings-export-presets'
  ]);

  function createMemoryStorage() {
    const values = new Map();
    return {
      get length() { return values.size; },
      key(index) { return [...values.keys()][index] ?? null; },
      getItem(key) {
        const normalizedKey = String(key);
        return values.has(normalizedKey) ? values.get(normalizedKey) : null;
      },
      setItem(key, value) { values.set(String(key), String(value)); },
      removeItem(key) { values.delete(String(key)); },
      clear() { values.clear(); }
    };
  }

  function installMemoryStorage() {
    const storage = createMemoryStorage();
    try {
      Object.defineProperty(window, 'localStorage', {
        configurable: true,
        enumerable: true,
        value: storage
      });
      if (window.localStorage === storage) return storage;
    } catch { /* try the iframe realm's Storage prototype below */ }

    try {
      const nativeStorage = window.localStorage;
      const prototype = Object.getPrototypeOf(nativeStorage);
      Object.defineProperties(prototype, {
        getItem: { configurable: true, value: (key) => storage.getItem(key) },
        setItem: { configurable: true, value: (key, value) => storage.setItem(key, value) },
        removeItem: { configurable: true, value: (key) => storage.removeItem(key) },
        clear: { configurable: true, value: () => storage.clear() },
        key: { configurable: true, value: (index) => storage.key(index) }
      });
      return storage;
    } catch {
      return null;
    }
  }

  function blockedIndexedDbFactory() {
    const blocked = () => {
      throw new DOMException('IndexedDB is disabled in the landing demo.', 'SecurityError');
    };
    return {
      open: blocked,
      deleteDatabase: blocked,
      databases: async () => [],
      cmp: (first, second) => (first === second ? 0 : (first < second ? -1 : 1))
    };
  }

  function installBlockedIndexedDb() {
    const factory = blockedIndexedDbFactory();
    try {
      Object.defineProperty(window, 'indexedDB', {
        configurable: true,
        enumerable: true,
        value: factory
      });
      if (window.indexedDB === factory) return true;
    } catch { /* try the iframe realm's IDBFactory prototype below */ }

    try {
      const nativeFactory = window.indexedDB;
      const prototype = Object.getPrototypeOf(nativeFactory);
      Object.defineProperties(prototype, {
        open: { configurable: true, value: factory.open },
        deleteDatabase: { configurable: true, value: factory.deleteDatabase },
        databases: { configurable: true, value: factory.databases }
      });
      return true;
    } catch {
      return false;
    }
  }

  function installMemoryBroadcastChannel() {
    class LandingDemoBroadcastChannel extends EventTarget {
      constructor(name) {
        super();
        this.name = String(name || '');
      }
      postMessage() {}
      close() {}
    }

    try {
      Object.defineProperty(window, 'BroadcastChannel', {
        configurable: true,
        enumerable: true,
        value: LandingDemoBroadcastChannel
      });
      return window.BroadcastChannel === LandingDemoBroadcastChannel;
    } catch {
      return false;
    }
  }

  function disableNativeCapability(name) {
    try {
      Object.defineProperty(window, name, {
        configurable: true,
        enumerable: false,
        value: undefined
      });
      return window[name] === undefined;
    } catch {
      try {
        window[name] = undefined;
        return window[name] === undefined;
      } catch {
        return false;
      }
    }
  }

  function isLocalNowPlayingRequest(input) {
    const requestUrl = typeof input === 'string' ? input : (input?.url || String(input || ''));
    try {
      const url = new URL(requestUrl, window.location.href);
      return ['localhost', '127.0.0.1'].includes(url.hostname)
        && url.pathname.replace(/\/+$/, '') === '/nowplaying';
    } catch {
      return false;
    }
  }

  function showBlockedNotice(message) {
    const pill = document.getElementById('error-pill');
    if (!pill) return;
    pill.textContent = message;
    pill.dataset.notifType = 'error';
    pill.classList.add('is-visible');
  }

  const memoryStorage = installMemoryStorage();
  const indexedDbBlocked = installBlockedIndexedDb();
  const channelIsolated = installMemoryBroadcastChannel();
  const directoryPickerBlocked = disableNativeCapability('showDirectoryPicker');
  const filePickerBlocked = disableNativeCapability('showOpenFilePicker');

  window.addEventListener('storage', (event) => {
    event.stopImmediatePropagation();
  }, true);

  const nativeFetch = typeof window.fetch === 'function' ? window.fetch.bind(window) : null;
  if (nativeFetch) {
    window.fetch = (input, init) => {
      if (isLocalNowPlayingRequest(input)) {
        return Promise.reject(new TypeError('The landing demo feed has not been initialized yet.'));
      }
      return nativeFetch(input, init);
    };
  }

  const ready = Boolean(
    memoryStorage
    && indexedDbBlocked
    && channelIsolated
    && directoryPickerBlocked
    && filePickerBlocked
  );

  window.__landingStorageSandbox = memoryStorage;
  window.__LANDING_DEMO_READY__ = ready;
  document.documentElement.dataset.landingDemoBootstrap = ready ? 'ready' : 'blocked';
  document.documentElement.dataset.landingStorageSandbox = memoryStorage ? 'memory-preboot' : 'unavailable';
  document.documentElement.dataset.landingIndexedDbSandbox = indexedDbBlocked ? 'blocked' : 'unavailable';
  document.documentElement.dataset.landingCapabilitySandbox = ready ? 'blocked' : 'unavailable';

  document.addEventListener('click', (event) => {
    const target = event.target?.closest?.('button,input');
    if (!target || !guardedControlIds.has(target.id)) return;
    if (document.documentElement.dataset.landingControlSandbox === 'ready') return;
    event.preventDefault();
    event.stopImmediatePropagation();
    showBlockedNotice(ready
      ? 'Demo controls are still starting. Please try again.'
      : 'This browser could not establish the safe landing demo sandbox.');
  }, true);

  if (!ready) {
    for (const id of guardedControlIds) {
      const control = document.getElementById(id);
      if (control) control.disabled = true;
    }
    showBlockedNotice('The landing demo stopped before loading because safe temporary storage could not be established.');
  }
})();
