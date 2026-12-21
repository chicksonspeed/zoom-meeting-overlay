const OVERLAY_WIDTH = 1280;
const OVERLAY_HEIGHT = 720;
const ROOM_DEPTH = 2700;
const CAMERA_FOV = 42;
const SUBTLE_PUSH_IN = 180;
const DEFAULT_ROOM_PALETTE = ['#ff3155', '#ff6a82', '#b31338', '#ffd1d9'];

const LANDING_VARIATIONS = [
  { name: 'Ballroom / live timer', preset: 'ballroom', theme: 'acid', mode: 'meeting-timer' },
  { name: 'PЯIMΞ / live clock', preset: 'prime', theme: 'corporate', mode: 'clock' },
  { name: 'VIP Signal / music-reactive frame', preset: 'vip', theme: 'vip-room', mode: 'passcode' },
  { name: 'Karen / meeting ID', preset: 'karen', theme: 'neon-raver', mode: 'meeting-id' },
  { name: 'hauzbeats / custom status', preset: 'custom_1776844733964', theme: 'custom', mode: 'custom-text' },
  { name: 'getlitter / custom status', preset: 'custom_1777603298835', theme: 'magenta', mode: 'custom-text' },
  { name: 'Ballroom / sticker dose timer', preset: 'custom_1778514021380', theme: 'sticker', mode: 'dose' },
  { name: 'Halloween / molten orange + violet', preset: 'spooktober', theme: 'halloween', mode: 'clock' },
  { name: 'Spooktober / Trick N Tweak', preset: 'spooktober', theme: 'spooktober', mode: 'dose' },
  { name: 'Winter / icy blue + lilac', preset: 'ballroom', theme: 'winter', mode: 'meeting-timer' },
  { name: 'VIP Frostline / icy signal frame', preset: 'vip', theme: 'vip-winter', mode: 'passcode' },
  { name: 'Sticker Season / winter die-cut', preset: 'custom_1778514021380', theme: 'sticker-winter', mode: 'dose' },
  { name: 'Northstar / Nordic evergreen', preset: 'prime', theme: 'northstar', mode: 'clock' },
  { name: 'Spring / green + blossom pink', preset: 'karen', theme: 'spring', mode: 'meeting-id' },
  { name: 'Methmas / frosted neon Art Deco', preset: 'methmas', theme: 'methmas', mode: 'dose' },
  { name: 'Blackout / minimal frame', preset: 'prime', theme: 'blackout', mode: 'custom-text' },
  { name: 'Solid / single-hue colour', preset: 'ballroom', theme: 'solid', mode: 'clock' }
];
const LANDING_VARIATION_DECK_KEY = 'zmo-landing-variation-deck-v2';
const LANDING_VARIATION_LAST_KEY = 'zmo-last-landing-variation';

const LANDING_SOUNDCLOUD_PROFILE_URL = 'https://soundcloud.com/djkarenfromfinance';
const LANDING_SOUNDCLOUD_WIDGET_API_URL = 'https://w.soundcloud.com/player/api.js';
const LANDING_SOUNDCLOUD_SETS = [
  { id: '2323942856', title: 'Notyourbro // Sthlm [Test mix #X001]', artist: 'DJ Karen from finance', url: 'https://soundcloud.com/djkarenfromfinance/notyourbro-sthlm-test-mix-x001' },
  { id: '2334735890', title: 'The Financial Report #TFR004', artist: 'DJ Karen from finance', url: 'https://soundcloud.com/djkarenfromfinance/the-financial-report-tfr004' },
  { id: '2319049085', title: 'The Financial Report #TFR006', artist: 'DJ Karen from finance', url: 'https://soundcloud.com/djkarenfromfinance/the-financial-report-tfr006' },
  { id: '2288920853', title: 'The Financial Report #TFR003', artist: 'DJ Karen from finance', url: 'https://soundcloud.com/djkarenfromfinance/the-financial-report-tfr003' },
  { id: '2239781891', title: "HOOKED ON A FEELING (That's not the original mix)", artist: 'DJ Karen from finance', url: 'https://soundcloud.com/djkarenfromfinance/hooked-on-a-feeling-thats-not-the-original-mix' }
];

const LANDING_CURATED_LOGOS = Object.freeze(
  (window.LANDING_PUBLIC_ASSETS?.logos || []).map((logo) => ({
    name: logo.name,
    path: logo.publicPath,
    thumbnailPath: logo.thumbnailPath
  }))
);
if (LANDING_CURATED_LOGOS.length !== 12) {
  throw new Error('Landing public asset manifest must contain exactly 12 approved logos.');
}

function installLandingStorageSandbox(frameWindow) {
  if (!frameWindow) return null;
  const storage = frameWindow.__landingStorageSandbox || null;
  if (storage && frameWindow.__LANDING_DEMO_READY__ === true) return storage;
  frameWindow.document?.documentElement?.setAttribute('data-landing-storage-sandbox', 'unavailable');
  return null;
}

function showLandingDemoNotice(frameDocument, message) {
  const pill = frameDocument?.getElementById('error-pill');
  if (!pill) return;
  pill.textContent = message;
  pill.dataset.notifType = 'success';
  pill.classList.add('is-visible');
}

function openLandingExportPreview(frameDocument, storage) {
  const modal = frameDocument?.getElementById('text-modal');
  const title = frameDocument?.getElementById('text-modal-title');
  const textarea = frameDocument?.getElementById('text-modal-textarea');
  const primary = frameDocument?.getElementById('text-modal-primary');
  const secondary = frameDocument?.getElementById('text-modal-secondary');
  const copy = frameDocument?.getElementById('text-modal-copy');
  if (!modal || !title || !textarea || !primary || !secondary || !copy) return;

  let presets = [];
  try {
    const parsed = JSON.parse(storage?.getItem('overlayCustomPresetsV1') || '[]');
    if (Array.isArray(parsed)) presets = parsed;
  } catch { /* show a valid empty export */ }

  title.textContent = `Demo export preview · ${presets.length} preset${presets.length === 1 ? '' : 's'}`;
  textarea.value = JSON.stringify(presets, null, 2);
  textarea.readOnly = true;
  primary.textContent = 'Close';
  secondary.hidden = true;
  copy.hidden = false;
  modal.classList.remove('text-modal--compact');
  modal.removeAttribute('hidden');
  window.setTimeout(() => {
    textarea.focus();
    textarea.select();
  }, 0);
}

function simulateLandingPresetImport(frameDocument) {
  const frameWindow = frameDocument?.defaultView;
  const importInput = [...(frameDocument?.querySelectorAll('input[type="file"]') || [])]
    .find((input) => String(input.accept || '').includes('json'));
  if (!frameWindow || !importInput) return false;

  const importedPreset = [{
    id: `landing_demo_${Date.now()}`,
    label: 'Imported demo',
    config: {
      theme: 'neon-raver',
      website: 'demo.overlay.live',
      websiteIcon: 'globe',
      title: 'Imported Night Shift',
      subtitle: 'A temporary landing-page preset',
      logo: LANDING_CURATED_LOGOS.find((logo) => logo.name === 'PЯIMΞ')?.path || '',
      logoStrokeEnabled: true,
      topRightMode: 'clock',
      meetingId: '4839201746',
      passcode: 'BACKSTAGE',
      customText: 'DEMO MODE',
      customTextEmojiGradient: false,
      hue1: 318,
      hue2: 45,
      hue3: 192,
      hue4: 276,
      hueSolid: 318,
      doseTimerMode: 'up',
      nowPlayingEnabled: false,
      nowPlayingUrl: 'http://localhost:8766/nowplaying',
      nowPlayingTitleTemplate: '#title — #artist',
      nowPlayingSubtitleTemplate: 'PLAYING NOW:'
    }
  }];
  const file = new frameWindow.File([JSON.stringify(importedPreset, null, 2)], 'landing-demo-preset.json', { type: 'application/json' });
  try {
    const transfer = new frameWindow.DataTransfer();
    transfer.items.add(file);
    importInput.files = transfer.files;
  } catch {
    try {
      Object.defineProperty(importInput, 'files', { configurable: true, value: [file] });
    } catch {
      return false;
    }
  }
  importInput.dispatchEvent(new frameWindow.Event('change', { bubbles: true }));
  return true;
}

function installLandingControlSandbox(frameDocument) {
  const frameWindow = frameDocument?.defaultView;
  if (!frameWindow || frameWindow.__landingControlSandboxInstalled) return;
  const storage = installLandingStorageSandbox(frameWindow);
  if (!storage || frameWindow.__LANDING_DEMO_READY__ !== true) {
    frameDocument.documentElement.dataset.landingControlSandbox = 'blocked';
    return;
  }
  frameWindow.__landingControlSandboxInstalled = true;
  frameDocument.documentElement.dataset.landingControlSandbox = 'ready';

  const status = frameDocument.getElementById('brands-status');
  const logoGrid = frameDocument.getElementById('logo-grid');
  const curatedPaths = new Set(LANDING_CURATED_LOGOS.map((logo) => logo.path));
  const setLibraryStatus = (text = `${LANDING_CURATED_LOGOS.length} curated demo logos · no folder access`) => {
    if (status) status.textContent = text;
  };
  const enforceCuratedLibrary = () => {
    logoGrid?.querySelectorAll('.logo-thumb[data-logo-key]').forEach((card) => {
      if (!curatedPaths.has(card.dataset.logoKey || '')) card.remove();
    });
    setLibraryStatus();
  };
  const galleryObserver = logoGrid ? new frameWindow.MutationObserver(enforceCuratedLibrary) : null;
  galleryObserver?.observe(logoGrid, { childList: true });
  enforceCuratedLibrary();

  // Own this one interaction in the landing adapter. CSS3DControls can replay
  // a pointer activation into the iframe, which makes the protected overlay's
  // toggle handler open and immediately close the panel. Stopping the original
  // handler here keeps the demo deterministic without changing its source.
  const settingsToggle = frameDocument.getElementById('settings-toggle');
  const settingsWrap = frameDocument.getElementById('settings-wrap');
  let suppressSettingsClick = false;
  const isSettingsToggleEvent = (event) => event.target === settingsToggle
    || event.target?.closest?.('#settings-toggle') === settingsToggle;
  const toggleLandingSettings = () => {
    if (!settingsWrap || !settingsToggle) return;
    const nextOpen = !settingsWrap.classList.contains('is-open');
    settingsWrap.classList.toggle('is-open', nextOpen);
    settingsToggle.setAttribute('aria-expanded', String(nextOpen));
    settingsToggle.setAttribute('aria-label', nextOpen ? 'Close settings' : 'Open settings');
    settingsToggle.title = nextOpen ? 'Close settings' : 'Settings';
  };
  frameDocument.addEventListener('pointerdown', (event) => {
    if (!isSettingsToggleEvent(event) || event.button !== 0 || event.isPrimary === false) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    suppressSettingsClick = true;
    toggleLandingSettings();
    frameWindow.setTimeout(() => { suppressSettingsClick = false; }, 500);
  }, true);
  frameDocument.addEventListener('click', (event) => {
    if (!isSettingsToggleEvent(event)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (suppressSettingsClick) {
      suppressSettingsClick = false;
      return;
    }
    toggleLandingSettings();
  }, true);

  const interceptClick = (id, action) => {
    frameDocument.getElementById(id)?.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
      action();
    }, true);
  };

  interceptClick('brands-link-btn', () => {
    const button = frameDocument.getElementById('brands-link-btn');
    if (button) {
      button.textContent = 'Demo library linked';
      button.setAttribute('aria-pressed', 'true');
    }
    enforceCuratedLibrary();
    setLibraryStatus(`${LANDING_CURATED_LOGOS.length} curated demo logos connected`);
    showLandingDemoNotice(frameDocument, 'Demo logo library connected. No folder permission requested.');
  });

  let nextLogoIndex = 0;
  interceptClick('logo-pick-btn', () => {
    const currentPath = frameDocument.getElementById('set-logo')?.value || '';
    const alternatives = LANDING_CURATED_LOGOS.filter((logo) => logo.path !== currentPath);
    const selected = alternatives[nextLogoIndex % alternatives.length] || LANDING_CURATED_LOGOS[0];
    nextLogoIndex += 1;
    const cardButton = logoGrid?.querySelector(`.logo-thumb[data-logo-key="${CSS.escape(selected.path)}"] .logo-thumb-main`);
    if (cardButton) {
      cardButton.click();
    } else {
      const input = frameDocument.getElementById('set-logo');
      if (input) {
        input.value = selected.path;
        input.dispatchEvent(new frameWindow.Event('input', { bubbles: true }));
      }
    }
    setLibraryStatus(`Demo selection · ${selected.name}`);
    showLandingDemoNotice(frameDocument, `${selected.name} selected from the demo library.`);
  });

  interceptClick('settings-import-presets', () => {
    if (!simulateLandingPresetImport(frameDocument)) {
      showLandingDemoNotice(frameDocument, 'Demo import is unavailable in this browser.');
    }
  });

  interceptClick('settings-export-presets', () => {
    openLandingExportPreview(frameDocument, storage);
  });

  const nowPlayingUrl = frameDocument.getElementById('set-now-playing-url');
  if (nowPlayingUrl && !frameDocument.getElementById('landing-now-playing-url')) {
    const demoField = nowPlayingUrl.cloneNode();
    demoField.id = 'landing-now-playing-url';
    demoField.value = 'Demo feed connected';
    demoField.setAttribute('value', 'Demo feed connected');
    demoField.readOnly = true;
    demoField.removeAttribute('placeholder');
    demoField.setAttribute('aria-label', 'Python DJ history bridge demo feed connected');
    const demoFieldLabel = frameDocument.querySelector('label[for="set-now-playing-url"]');
    if (demoFieldLabel) {
      demoFieldLabel.textContent = 'Python history bridge';
      demoFieldLabel.setAttribute('for', demoField.id);
    }
    nowPlayingUrl.hidden = true;
    nowPlayingUrl.setAttribute('aria-hidden', 'true');
    nowPlayingUrl.tabIndex = -1;
    nowPlayingUrl.insertAdjacentElement('afterend', demoField);
  }

  const nowPlayingLabel = frameDocument.getElementById('now-playing-toggle-label');
  if (nowPlayingLabel) nowPlayingLabel.textContent = 'Play a DJ Karen from Finance set in the background';
  const nowPlayingHint = nowPlayingLabel?.nextElementSibling;
  if (nowPlayingHint) nowPlayingHint.textContent = 'Landing audio streams from SoundCloud. The metadata feed still demonstrates the Python bridge that reads DJ-app history.';
}

function installLandingNowPlayingDemo(frameDocument) {
  const frameWindow = frameDocument?.defaultView;
  if (!frameWindow || frameWindow.__landingNowPlayingDemoInstalled) return;

  const nativeFetch = frameWindow.fetch.bind(frameWindow);
  let setIndex = Math.floor(Math.random() * LANDING_SOUNDCLOUD_SETS.length);
  let currentSet = { ...LANDING_SOUNDCLOUD_SETS[setIndex] };
  let playbackRequested = false;
  let playerIframe = null;
  let widget = null;
  let widgetReady = false;
  let widgetApiPromise = null;

  const setCurrentSound = (sound) => {
    if (!sound?.title) return;
    currentSet = {
      id: String(sound.id || currentSet.id || ''),
      title: String(sound.title),
      artist: String(sound.user?.username || 'DJ Karen from finance'),
      url: String(sound.permalink_url || currentSet.url || LANDING_SOUNDCLOUD_PROFILE_URL)
    };
    frameDocument.documentElement.dataset.landingNowPlayingTrack = currentSet.title;
  };

  const widgetOptions = {
    auto_play: true,
    buying: false,
    download: false,
    sharing: false,
    show_artwork: false,
    show_comments: false,
    show_playcount: false,
    show_reposts: false,
    show_user: false,
    single_active: true
  };

  const loadWidgetApi = () => {
    if (window.SC?.Widget) return Promise.resolve(window.SC);
    if (widgetApiPromise) return widgetApiPromise;
    widgetApiPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${LANDING_SOUNDCLOUD_WIDGET_API_URL}"]`);
      const script = existing || document.createElement('script');
      const onLoad = () => window.SC?.Widget ? resolve(window.SC) : reject(new Error('SoundCloud Widget API unavailable'));
      script.addEventListener('load', onLoad, { once: true });
      script.addEventListener('error', () => reject(new Error('SoundCloud Widget API failed to load')), { once: true });
      if (!existing) {
        script.src = LANDING_SOUNDCLOUD_WIDGET_API_URL;
        script.async = true;
        document.head.appendChild(script);
      }
    });
    return widgetApiPromise;
  };

  const syncWidgetSound = () => widget?.getCurrentSound((sound) => setCurrentSound(sound));

  const loadNextSet = () => {
    setIndex = (setIndex + 1) % LANDING_SOUNDCLOUD_SETS.length;
    currentSet = { ...LANDING_SOUNDCLOUD_SETS[setIndex] };
    frameDocument.documentElement.dataset.landingNowPlayingTrack = currentSet.title;
    widget?.load(currentSet.url, { ...widgetOptions, callback: syncWidgetSound });
  };

  const connectWidget = async () => {
    try {
      const soundCloud = await loadWidgetApi();
      if (!playerIframe?.isConnected || widget) return;
      widget = soundCloud.Widget(playerIframe);
      widget.bind(soundCloud.Widget.Events.READY, () => {
        widgetReady = true;
        widget.setVolume(45);
        syncWidgetSound();
        if (playbackRequested) widget.play();
        else widget.pause();
      });
      widget.bind(soundCloud.Widget.Events.PLAY, syncWidgetSound);
      widget.bind(soundCloud.Widget.Events.FINISH, loadNextSet);
      widget.bind(soundCloud.Widget.Events.ERROR, () => {
        frameDocument.documentElement.dataset.landingSoundCloudPlayback = 'error';
      });
    } catch {
      frameDocument.documentElement.dataset.landingSoundCloudPlayback = 'embed-only';
    }
  };

  const startPlayback = () => {
    playbackRequested = true;
    frameDocument.documentElement.dataset.landingSoundCloudPlayback = 'requested';
    if (widgetReady) {
      widget.play();
      return;
    }
    if (!playerIframe?.isConnected) {
      playerIframe = document.createElement('iframe');
      playerIframe.id = 'landing-soundcloud-player';
      playerIframe.title = `SoundCloud background player — ${currentSet.title}`;
      playerIframe.allow = 'autoplay; encrypted-media';
      playerIframe.tabIndex = -1;
      playerIframe.setAttribute('aria-hidden', 'true');
      playerIframe.style.cssText = 'position:fixed;left:-2px;bottom:-2px;width:1px;height:1px;opacity:0;pointer-events:none;border:0;';
      const params = new URLSearchParams({ url: currentSet.url, ...Object.fromEntries(Object.entries(widgetOptions).map(([key, value]) => [key, String(value)])) });
      playerIframe.src = `https://w.soundcloud.com/player/?${params}`;
      document.body.appendChild(playerIframe);
      connectWidget();
    }
  };

  const pausePlayback = () => {
    playbackRequested = false;
    frameDocument.documentElement.dataset.landingSoundCloudPlayback = 'paused';
    if (widgetReady) widget.pause();
    else if (playerIframe?.isConnected) {
      playerIframe.src = 'about:blank';
      playerIframe.remove();
      playerIframe = null;
      widget = null;
    }
  };

  frameWindow.__landingNowPlayingDemoInstalled = true;
  frameDocument.documentElement.dataset.landingNowPlayingDemo = 'ready';
  frameDocument.documentElement.dataset.landingNowPlayingTrackCount = String(LANDING_SOUNDCLOUD_SETS.length);
  frameDocument.documentElement.dataset.landingNowPlayingTrack = currentSet.title;
  frameWindow.fetch = (input, init) => {
    const requestUrl = typeof input === 'string' ? input : (input?.url || String(input || ''));
    let url;
    try {
      url = new frameWindow.URL(requestUrl, frameWindow.location.href);
    } catch {
      return nativeFetch(input, init);
    }

    const isDemoEndpoint = ['localhost', '127.0.0.1'].includes(url.hostname)
      && url.pathname.replace(/\/+$/, '') === '/nowplaying';
    if (!isDemoEndpoint) return nativeFetch(input, init);

    return Promise.resolve(new frameWindow.Response(JSON.stringify({
      ...currentSet,
      isPlaying: playbackRequested,
      source: 'python-history-demo'
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    }));
  };

  frameDocument.getElementById('set-now-playing-enabled')?.addEventListener('click', () => {
    const enabled = frameDocument.getElementById('set-now-playing-enabled')?.getAttribute('aria-checked') === 'true';
    if (enabled) startPlayback();
    else pausePlayback();
  });
}

function shuffleLandingVariationIndices() {
  const indices = LANDING_VARIATIONS.map((_, index) => index);
  for (let index = indices.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [indices[index], indices[swapIndex]] = [indices[swapIndex], indices[index]];
  }
  return indices;
}

function landingVariationDeckPenalty(indices, previousIndex = -1) {
  let penalty = 0;
  let prior = previousIndex;
  for (const index of indices) {
    if (index === prior) penalty += 100;
    if (LANDING_VARIATIONS[index]?.theme === LANDING_VARIATIONS[prior]?.theme) penalty += 10;
    prior = index;
  }
  return penalty;
}

function buildLandingVariationDeck(previousIndex = -1) {
  let best = LANDING_VARIATIONS.map((_, index) => index);
  let bestPenalty = Number.POSITIVE_INFINITY;
  for (let attempt = 0; attempt < 80; attempt += 1) {
    const candidate = shuffleLandingVariationIndices();
    const penalty = landingVariationDeckPenalty(candidate, previousIndex);
    if (penalty < bestPenalty) {
      best = candidate;
      bestPenalty = penalty;
    }
    if (penalty === 0) break;
  }
  return best;
}

function chooseLandingVariation() {
  const requestedTheme = new URLSearchParams(window.location.search).get('theme');
  const requestedIndex = LANDING_VARIATIONS.findIndex((variation) => variation.theme === requestedTheme);
  if (requestedIndex >= 0) return { ...LANDING_VARIATIONS[requestedIndex], index: requestedIndex };
  let previous = -1;
  let remaining = [];
  try {
    previous = Number.parseInt(localStorage.getItem(LANDING_VARIATION_LAST_KEY) || '-1', 10);
    const savedDeck = JSON.parse(localStorage.getItem(LANDING_VARIATION_DECK_KEY) || 'null');
    const validIndices = Array.isArray(savedDeck?.remaining)
      && savedDeck.size === LANDING_VARIATIONS.length
      && new Set(savedDeck.remaining).size === savedDeck.remaining.length
      && savedDeck.remaining.every((index) => Number.isInteger(index) && index >= 0 && index < LANDING_VARIATIONS.length);
    if (validIndices) remaining = savedDeck.remaining;
  } catch { /* storage is optional */ }

  if (!remaining.length) remaining = buildLandingVariationDeck(previous);
  const index = remaining.shift() ?? 0;
  try {
    localStorage.setItem(LANDING_VARIATION_LAST_KEY, String(index));
    localStorage.setItem(LANDING_VARIATION_DECK_KEY, JSON.stringify({
      size: LANDING_VARIATIONS.length,
      remaining
    }));
  } catch { /* storage is optional */ }
  return { ...LANDING_VARIATIONS[index], index };
}

function configureLandingOverlayFrame(frame) {
  const variation = chooseLandingVariation();
  if (!frame) return variation;
  const params = new URLSearchParams({
    preset: variation.preset,
    theme: variation.theme,
    mode: variation.mode
  });
  frame.src = `${frame.dataset.overlaySrc || 'zoom_meeting_overlay_v2.html'}?${params}`;
  return variation;
}

function addLandingChrome() {
  const hud = document.createElement('div');
  hud.className = 'landing-hud';
  hud.setAttribute('aria-hidden', 'false');
  hud.innerHTML = `
    <div class="landing-hud__top">
      <div class="landing-hud__brand landing-hud__guide-target" data-guide="product" tabindex="0">
        <span class="landing-hud__eyebrow">Live broadcast chamber</span>
        <span class="landing-hud__title">Zoom Meeting Overlay</span>
      </div>
      <div class="landing-hud__brand landing-hud__variation landing-hud__guide-target" data-guide="variation" tabindex="0">
        <label class="landing-hud__eyebrow" for="landing-theme-select">Explore all 17 themes</label>
        <select id="landing-theme-select" aria-label="Preview a theme"></select>
        <span class="landing-hud__title" id="landing-variation-label">Loading variation</span>
      </div>
    </div>
    <div class="landing-hud__bottom">
      <div class="landing-hud__meta landing-hud__guide-target" data-guide="runtime" tabindex="0">
        <span class="landing-hud__live" aria-hidden="true"></span>
        <span>Live</span><span>/</span><span>1280 × 720</span><span>/</span><span>Interactive</span>
      </div>
      <div class="landing-hud__meta landing-hud__guide-target" data-guide="explore" tabindex="0"><span>Hover any overlay element · click to pin</span></div>
    </div>`;

  const curtain = document.createElement('div');
  curtain.className = 'landing-curtain';
  curtain.setAttribute('aria-hidden', 'true');

  document.body.append(hud, curtain);
  const themeSelect = hud.querySelector('#landing-theme-select');
  LANDING_VARIATIONS.forEach((variation) => {
    const option = document.createElement('option');
    option.value = variation.theme;
    option.textContent = variation.name;
    themeSelect.append(option);
  });
  themeSelect.addEventListener('change', () => {
    const url = new URL(window.location.href);
    url.searchParams.set('theme', themeSelect.value);
    window.location.assign(url.href);
  });
  return { curtain };
}

function installLandingHudGuide(variation) {
  const themeSelect = document.getElementById('landing-theme-select');
  if (themeSelect) themeSelect.value = variation.theme;
  const content = {
    product: {
      label: 'One-file overlay',
      title: 'A complete broadcast identity layer',
      body: 'Built for hosts, DJs, performers, and stream producers. The standalone HTML includes the visuals, controls, presets, timers, logos, and runtime logic, with no build process or app install.'
    },
    variation: {
      label: `Variation ${String((variation?.index ?? 0) + 1).padStart(2, '0')} / ${LANDING_VARIATIONS.length}`,
      title: variation?.name || 'Existing overlay configuration',
      body: 'Preview all 17 themes with the selector: VIP Signal, VIP Frostline, Sticker Season, Northstar, Methmas, Halloween, Spooktober, Winter, Spring, and the original looks. Visits without a selected theme rotate through every example.'
    },
    runtime: {
      label: 'OBS-ready runtime',
      title: 'A real 1280 × 720 Browser Source',
      body: 'Use the standalone overlay URL in OBS at 1280 × 720. Settings persist locally, while query-string overrides can give individual scenes their own preset, theme, copy, logo, or status mode.'
    },
    explore: {
      label: 'Interactive README',
      title: 'The documentation lives on the product',
      body: 'Hover or keyboard-focus anything in the overlay for the relevant explanation. Click an area to pin its note; press Escape or click empty space to release it. Open Settings for deeper, tab-specific guidance.'
    }
  };
  const popover = document.createElement('div');
  popover.className = 'landing-guide-popover';
  popover.setAttribute('role', 'tooltip');
  popover.innerHTML = '<div class="landing-guide-popover__label"></div><div class="landing-guide-popover__title"></div><div class="landing-guide-popover__body"></div>';
  document.body.append(popover);

  const hide = () => popover.classList.remove('is-visible');
  document.querySelectorAll('.landing-hud__guide-target[data-guide]').forEach((target) => {
    const show = () => {
      const guide = content[target.dataset.guide];
      if (!guide) return;
      popover.querySelector('.landing-guide-popover__label').textContent = guide.label;
      popover.querySelector('.landing-guide-popover__title').textContent = guide.title;
      popover.querySelector('.landing-guide-popover__body').textContent = guide.body;
      popover.classList.add('is-visible');
      const rect = target.getBoundingClientRect();
      const popRect = popover.getBoundingClientRect();
      const left = Math.max(16, Math.min(window.innerWidth - popRect.width - 16, rect.left));
      const top = rect.top < window.innerHeight / 2
        ? rect.bottom + 12
        : rect.top - popRect.height - 12;
      popover.style.left = `${left}px`;
      popover.style.top = `${Math.max(16, top)}px`;
    };
    target.addEventListener('pointerenter', show);
    target.addEventListener('pointerleave', hide);
    target.addEventListener('focusin', show);
    target.addEventListener('focusout', hide);
  });
}

function installOverlayFeatureGuide(frameDocument) {
  if (!frameDocument?.body || frameDocument.getElementById('landing-feature-guide-style')) return;
  const frameWindow = frameDocument.defaultView;
  const style = frameDocument.createElement('style');
  style.id = 'landing-feature-guide-style';
  style.textContent = `
    .landing-doc-target { pointer-events:auto !important; cursor:help; }
    .landing-doc-target::after { pointer-events:none !important; }
    .landing-doc-target.landing-doc-active { filter:drop-shadow(0 0 8px color-mix(in srgb,var(--acid) 50%,transparent)); }
    .landing-doc-popover {
      position:fixed; z-index:20000; width:min(620px,calc(100vw - 48px)); padding:30px 32px 32px;
      border:1px solid color-mix(in srgb,var(--acid) 55%,transparent); border-radius:28px;
      background:rgba(3,3,6,.95); box-shadow:0 18px 55px rgba(0,0,0,.58),0 0 28px color-mix(in srgb,var(--acid) 14%,transparent);
      color:#fff; pointer-events:none; opacity:0; transform:translateY(6px);
      transition:opacity .14s ease,transform .14s ease; backdrop-filter:blur(18px); font-family:Inter,Arial,sans-serif;
    }
    .landing-doc-popover.is-visible { opacity:1; transform:translateY(0); }
    .landing-doc-popover__label { color:var(--acid); font-size:18px; line-height:1.2; font-weight:900; letter-spacing:.19em; text-transform:uppercase; }
    .landing-doc-popover__title { margin-top:14px; font-size:32px; line-height:1.18; font-weight:900; letter-spacing:-.015em; }
    .landing-doc-popover__body { margin-top:14px; color:rgba(255,255,255,.68); font-size:23px; line-height:1.5; }
    .landing-doc-popover__meta { margin-top:20px; color:rgba(255,255,255,.38); font-size:18px; font-weight:800; letter-spacing:.1em; text-transform:uppercase; }
    @media (prefers-reduced-motion:reduce) { .landing-doc-popover { transition:none; } }
  `;
  frameDocument.head.append(style);

  const popover = frameDocument.createElement('div');
  popover.className = 'landing-doc-popover';
  popover.setAttribute('role', 'tooltip');
  popover.innerHTML = '<div class="landing-doc-popover__label"></div><div class="landing-doc-popover__title"></div><div class="landing-doc-popover__body"></div><div class="landing-doc-popover__meta">Hover to discover · click to pin</div>';
  frameDocument.body.append(popover);

  const statusDescriptions = {
    passcode: 'Displays a configured passcode.',
    'meeting-id': 'Formats and displays the meeting ID.',
    'meeting-timer': 'Runs a live HH:MM:SS meeting timer.',
    dose: 'Runs a synchronized count-up or count-down dose timer.',
    clock: 'Shows a live date and 12-hour clock.',
    'custom-text': 'Shows custom copy with an optional emoji gradient.'
  };
  const currentMode = () => frameDocument.getElementById('set-topright')?.value || 'meeting-id';
  const guides = [
    ['.corner-pill', 'Branding / website', 'Website line + smart icon', () => 'Set any website or short identifier and choose auto, globe, anchor, SoundCloud, or dot. Auto recognizes SoundCloud and otherwise uses the web icon.', 'Content → Website + Icon'],
    ['#top-right-slot', 'Live status tool', 'Six jobs, one status position', () => `${statusDescriptions[currentMode()] || statusDescriptions['meeting-id']} Switch between passcode, meeting ID, meeting timer, dose timer, clock, and custom text without changing the overlay layout.`, 'Settings → Status'],
    ['.logo-wrap', 'Brand identity', 'Static or animated logo assets', () => `Currently showing ${frameDocument.getElementById('logo')?.getAttribute('data-overlay-logo') || 'a configured logo'}. Use bundled PNG/GIF assets, select a file, or link the brands folder for a reusable gallery.`, 'Content → Logo'],
    ['#title', 'Primary content', 'A title that can become live metadata', () => 'Use static event or brand copy, or enable Now Playing so a local JSON endpoint updates this line from DJ metadata during a set.', 'Content → Title · Audio → Now Playing'],
    ['#subtitle', 'Secondary content', 'Supporting copy or current artist', () => 'The subtitle can remain fixed brand copy or follow the Now Playing artist template. Both title and subtitle update without rebuilding the Browser Source.', 'Content → Subtitle · Audio → Now Playing'],
    ['#settings-toggle', 'Built into the overlay', 'One panel for the whole show', () => 'Look, Content, Status, Audio, and Presets live in the same single HTML file. On this landing page, every change stays inside a temporary demo session.', 'Click to open the settings panel'],
    ['#tab-btn-look', 'Settings / Look', 'Theme and text treatment', () => 'Choose among 17 themes, including VIP Signal, four winter holiday directions, Halloween, Spooktober, Spring, Sticker, custom gradients, and Solid. Text color may follow the theme or use a separate treatment.', 'Live preview · safe normalized values'],
    ['#tab-btn-content', 'Settings / Content', 'All visible brand content', () => 'Edit website, icon, title, subtitle, logo path, logo outline, and the curated demo gallery. Folder and file actions are safely simulated here without opening system pickers.', 'Website · copy · demo logos'],
    ['#tab-btn-status', 'Settings / Status', 'Scene-ready live utilities', () => 'Control passcode, meeting ID, custom text, clock, meeting timer, or dose timer. Timers can also be edited directly from the top-right pill.', 'Six current status modes'],
    ['#tab-btn-audio', 'Settings / Audio', 'Music reaction + Now Playing', () => 'VIP Signal and VIP Frostline can react to an audio input or shared tab audio: beats drive edge lights, orbital rings, pulses and spectrum bars. Start capture explicitly in the music controls. Now Playing is separate: this demo simulates the local Python metadata feed and offers five public SoundCloud sets.', 'Local audio analysis · optional SoundCloud playback'],
    ['#tab-btn-presets', 'Settings / Presets', 'Start fast, then save your version', () => 'Apply bundled identities and try Save, Update, Import, Export, or Reset. The landing demo uses temporary memory, so nothing reaches the standalone overlay or downloads unexpectedly.', 'Session-only demo storage'],
    ['.theme-segment-wrap', 'Visual system', '17 themes, including seasonal looks', () => 'Acid, Corporate, Neon, Sticker, Magenta, Blackout, Halloween, Spooktober, VIP Signal, Winter, VIP Frostline, Sticker Season, Northstar, Spring, Methmas, Custom, and Solid colour the overlay and its surrounding chamber. Seasonal looks are selected manually.', 'Look → Theme'],
    ['#vip-music-toggle', 'VIP Signal / live audio', 'Let the frame follow your music', () => 'Choose an audio input carrying music, or shared screen/tab audio with Share audio enabled, then start music reaction. Capture stays local and stops when leaving VIP Signal or reloading. In OBS, use a loopback input and launch OBS with --enable-media-stream.', 'Audio → Music-reactive frame · permission required'],
    ['#vip-music-band', 'VIP Signal / frequency selection', 'Bass, mids, highs, or the full mix', () => 'Select Low end (20–180 Hz), Mids (180 Hz–2 kHz), Highs (2–12 kHz), or Full mix (20 Hz–16 kHz). The meter, edge lights and instruments follow the selected band. Change bands without reconnecting.', 'Audio → React to'],
    ['#vip-music-strength', 'VIP Signal / sensitivity', 'Control reaction strength', () => 'Adjust how strongly fresh hits affect brightness, saturation, moving lines, orbital rings and spectrum bars. Sustained sound fades back; silence returns the frame to idle. Reduced motion keeps geometry stationary.', 'Audio → Reaction strength'],
    ['#set-vip-title, #set-vip-tagline, #set-vip-heading, #set-vip-subheading, #set-vip-dose-label, #set-vip-passcode-label, #set-vip-meeting-label', 'VIP Signal / editable copy', 'Your wording throughout the frame', () => 'Edit upper-left title and tagline, both lower-right lines, and timer, passcode and meeting ID labels. Clear a field to hide that line. Changes are included in saved presets and import/export.', 'Content → VIP text and labels'],
    ['#set-top-left-sequence, #set-top-left-interval', 'Rotating pill', 'Cycle website, meeting ID and messages', () => 'Add one website, meeting-id, or message: Your text entry per line. Set 2 to 60 seconds per item. Your sequence stays live alongside the selected status tool.', 'Content → Pill sequence'],
    ['#set-promo-enabled, #set-promo-line-1, #set-promo-line-2', 'Sticker / promotion', 'Two editable promo lines', () => 'Enable the perimeter promo in Sticker and enter a heading plus a link or callout. It moves out of the way while Settings is open.', 'Content → Promo'],
    ['#set-brand-position, #set-logo-side, #set-upper-layout', 'Look / layout', 'Move the brand card and status pills', () => 'Place the brand card in one of six positions, choose which side holds its logo, and split, mirror or stack the pills. VIP Signal keeps its dedicated frame layout.', 'Look → Logo card position · Pill arrangement'],
    ['.text-color-segment-wrap', 'Visual system', 'Independent text color', () => 'Keep typography tied to the theme or choose white, acid, corporate, neon, or magenta without changing the rest of the overlay.', 'Look → Text'],
    ['#set-website', 'Content field', 'Website or short identifier', () => 'This is code-native text, so it stays crisp in OBS. The adjacent paste helper is designed for Browser Source clipboard limitations.', 'Saved locally'],
    ['.website-icon-segment-wrap', 'Content field', 'Website icon behavior', () => 'Auto detects SoundCloud; Globe, Anchor, SoundCloud, and Dot are explicit choices already built into the overlay.', 'Five current options'],
    ['#set-title', 'Content field', 'Main overlay title', () => 'Set the main display line here. Long titles use the overlay’s existing marquee behavior rather than breaking the frame.', 'Can be owned by Now Playing'],
    ['#set-subtitle', 'Content field', 'Supporting line', () => 'Use this for an event strapline, performer context, or the Now Playing artist value.', 'Can be owned by Now Playing'],
    ['#set-logo', 'Logo workflow', 'Path, picker, or gallery', () => 'Try a believable file selection or connect the curated library without a system prompt. The demo switches among the existing bundled PNG and GIF assets.', 'Simulated picker · real bundled assets'],
    ['#set-logo-stroke', 'Logo workflow', 'Optional logo outline', () => 'Turn the existing logo frame treatment on or off to suit the current asset; this setting is included in saved configurations.', 'Content → Logo stroke'],
    ['#brands-link-btn', 'Logo workflow', 'Connect a safe demo library', () => 'The public landing page connects a curated bundled library without asking for filesystem permission. The standalone overlay keeps its real folder-linking workflow.', 'No folder access in this demo'],
    ['.topright-segment-wrap', 'Status controls', 'Choose the top-right tool', () => 'The selected tool reuses the same established pill position: passcode, timer, dose, clock, custom text, or meeting ID.', 'No layout rebuild required'],
    ['#cond-row-custom-text', 'Status controls', 'Custom status + emoji picker', () => 'Type custom copy, insert curated emoji, and optionally let emoji inherit the current gradient instead of their normal colors.', 'Status → Text'],
    ['#cond-row-timer-start', 'Timer controls', 'Set or directly edit elapsed time', () => 'Choose a start date here, or click the live pill while Settings is open and type HHMMSS. Enter commits; Escape cancels.', 'Meeting timer'],
    ['#cond-row-dose-timer', 'Timer controls', 'Count up or down', () => 'Dose mode can count up from zero or down from 60 minutes. Its state syncs across open overlay copies through localStorage and BroadcastChannel.', 'Dose timer'],
    ['#set-now-playing-enabled', 'Audio metadata', 'Try the complete Now Playing flow', () => 'Enable this to start real SoundCloud audio. Its title and artist are passed through the landing-only simulation of the Python DJ-history server, then rendered by the overlay’s existing transition and marquee behavior.', 'Python bridge simulation · SoundCloud audio'],
    ['#meeting-presets', 'Preset system', 'Bundled identities + saved versions', () => 'Switch among the included brand setups and save temporary variations. Demo presets disappear when this page is reloaded and never mix with an installed overlay.', 'Isolated in-memory presets'],
    ['.preset-tab-actions', 'Preset system', 'Safe Save, Update, Import, and Export', () => 'Save and Update use temporary memory. Import adds a prepared demo preset without a file picker, while Export opens a copyable preview without downloading a file.', 'Fully simulated side effects'],
    ['.settings-footer', 'Recovery controls', 'Reset only what you mean to reset', () => 'Meeting timer, dose timer, and the full configuration have separate reset actions. In the landing demo, each reset affects only this temporary session.', 'No standalone settings changed']
  ];

  let pinnedTarget = null;
  let activeTarget = null;
  const hide = (force = false) => {
    if (pinnedTarget && !force) return;
    activeTarget?.classList.remove('landing-doc-active');
    activeTarget = null;
    popover.classList.remove('is-visible');
  };
  const show = (target, guide) => {
    activeTarget?.classList.remove('landing-doc-active');
    activeTarget = target;
    target.classList.add('landing-doc-active');
    popover.querySelector('.landing-doc-popover__label').textContent = guide[1];
    popover.querySelector('.landing-doc-popover__title').textContent = guide[2];
    popover.querySelector('.landing-doc-popover__body').textContent = typeof guide[3] === 'function' ? guide[3]() : guide[3];
    popover.querySelector('.landing-doc-popover__meta').textContent = `${guide[4]} · click to pin`;
    popover.classList.add('is-visible');
    const popRect = popover.getBoundingClientRect();
    const margin = 24;
    const settingsPanel = frameDocument.getElementById('settings-panel');
    const settingsOpen = frameDocument.getElementById('settings-wrap')?.classList.contains('is-open');
    const panelLeft = settingsOpen && settingsPanel
      ? settingsPanel.getBoundingClientRect().left
      : frameWindow.innerWidth;
    const quietZoneRight = Math.max(margin + popRect.width, panelLeft - margin);
    const quietZoneWidth = quietZoneRight - margin;
    const left = Math.max(margin, margin + (quietZoneWidth - popRect.width) / 2);
    const top = Math.max(margin, (frameWindow.innerHeight - popRect.height) / 2);
    popover.style.left = `${left}px`;
    popover.style.top = `${top}px`;
  };

  guides.forEach((guide) => {
    frameDocument.querySelectorAll(guide[0]).forEach((target) => {
      target.classList.add('landing-doc-target');
      if (!target.matches('button,input,select,textarea,a,[tabindex]')) target.tabIndex = 0;
      target.addEventListener('pointerenter', () => { if (!pinnedTarget) show(target, guide); });
      target.addEventListener('pointerleave', () => hide());
      target.addEventListener('focusin', () => { if (!pinnedTarget) show(target, guide); });
      target.addEventListener('focusout', () => hide());
      target.addEventListener('click', () => {
        if (pinnedTarget === target) {
          pinnedTarget = null;
          hide(true);
        } else {
          pinnedTarget = target;
          show(target, guide);
        }
      });
    });
  });
  frameDocument.addEventListener('pointerdown', (event) => {
    if (!pinnedTarget || event.target.closest?.('.landing-doc-target')) return;
    pinnedTarget = null;
    hide(true);
  });
  frameDocument.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !pinnedTarget) return;
    pinnedTarget = null;
    hide(true);
  });
}

function installLandingOverlaySkin(frameDocument) {
  const frameHead = frameDocument?.head;
  if (!frameHead || frameDocument.getElementById('landing-embedded-skin')) return;

  const style = frameDocument.createElement('style');
  style.id = 'landing-embedded-skin';
  style.textContent = `
    html,
    body {
      background:#010102 !important;
    }

    .overlay {
      background-color:#010102 !important;
      background-image:
        radial-gradient(82% 76% at 18% 22%, color-mix(in srgb, var(--acid) 10%, transparent) 0%, transparent 64%),
        radial-gradient(76% 84% at 86% 78%, rgba(255,255,255,.035) 0%, transparent 68%),
        linear-gradient(122deg, #050507 0%, #010102 46%, #000 72%, #030304 100%) !important;
      background-size:145% 145%, 165% 165%, 100% 100% !important;
      background-position:0% 0%, 100% 100%, 50% 50% !important;
      box-shadow:inset 0 0 150px rgba(0,0,0,.44);
      animation:landingEmbeddedAmbient 24s ease-in-out infinite alternate;
    }

    @keyframes landingEmbeddedAmbient {
      0% {
        background-position:0% 0%, 100% 100%, 50% 50%;
      }
      48% {
        background-position:68% 30%, 28% 72%, 50% 50%;
      }
      100% {
        background-position:100% 76%, 0% 18%, 50% 50%;
      }
    }

    @media (prefers-reduced-motion:reduce) {
      .overlay {
        animation:none !important;
        background-position:42% 30%, 58% 70%, 50% 50% !important;
      }
    }
  `;
  frameHead.append(style);
  frameDocument.documentElement.dataset.landingEmbedded = 'true';
}

function updateFallbackScale(focusAmount = 0) {
  const focusMultiplier = .76 + Math.max(0, Math.min(1, focusAmount)) * .08;
  const scale = Math.min(window.innerWidth / OVERLAY_WIDTH, window.innerHeight / OVERLAY_HEIGHT) * focusMultiplier;
  document.documentElement.style.setProperty('--landing-fallback-scale', String(Math.max(.2, scale)));
}

function overlayProximity(clientX, clientY, viewportWidth, viewportHeight, settledZ) {
  if (!Number.isFinite(clientX) || !Number.isFinite(clientY)) return 0;
  const pixelsPerWorldUnit = viewportHeight /
    (2 * settledZ * Math.tan((CAMERA_FOV * Math.PI / 180) / 2));
  const projectedWidth = OVERLAY_WIDTH * pixelsPerWorldUnit;
  const projectedHeight = OVERLAY_HEIGHT * pixelsPerWorldUnit;
  const left = (viewportWidth - projectedWidth) / 2;
  const right = left + projectedWidth;
  const top = (viewportHeight - projectedHeight) / 2;
  const bottom = top + projectedHeight;
  const dx = Math.max(left - clientX, 0, clientX - right);
  const dy = Math.max(top - clientY, 0, clientY - bottom);
  const distance = Math.hypot(dx, dy);
  const farDistance = Math.max(150, Math.min(260, Math.min(viewportWidth, viewportHeight) * .3));
  const linear = 1 - Math.max(0, Math.min(1, distance / farDistance));
  return linear * linear * (3 - 2 * linear);
}

function enableStaticFallback() {
  document.documentElement.classList.add('landing-mode');
  document.body.classList.add('landing-mode', 'landing-fallback');
  if (!document.querySelector('.landing-hud')) addLandingChrome();
  let fallbackTarget = 0;
  let fallbackAmount = 0;
  let fallbackPointerActive = false;
  const updateFallbackTarget = (event) => {
    fallbackPointerActive = true;
    const baseScale = Math.min(window.innerWidth / OVERLAY_WIDTH, window.innerHeight / OVERLAY_HEIGHT) * .76;
    const baseHeight = OVERLAY_HEIGHT * baseScale;
    const baseWidth = OVERLAY_WIDTH * baseScale;
    const dx = Math.max((window.innerWidth - baseWidth) / 2 - event.clientX, 0, event.clientX - (window.innerWidth + baseWidth) / 2);
    const dy = Math.max((window.innerHeight - baseHeight) / 2 - event.clientY, 0, event.clientY - (window.innerHeight + baseHeight) / 2);
    const distance = Math.hypot(dx, dy);
    const farDistance = Math.max(150, Math.min(260, Math.min(window.innerWidth, window.innerHeight) * .3));
    const linear = 1 - Math.max(0, Math.min(1, distance / farDistance));
    fallbackTarget = linear * linear * (3 - 2 * linear);
  };
  window.addEventListener('pointermove', updateFallbackTarget, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => {
    fallbackPointerActive = false;
    fallbackTarget = 0;
  });
  const animateFallback = () => {
    fallbackAmount += ((fallbackPointerActive ? fallbackTarget : 0) - fallbackAmount) * .08;
    document.body.classList.toggle('overlay-focus', fallbackAmount > .58);
    updateFallbackScale(fallbackAmount);
    requestAnimationFrame(animateFallback);
  };
  updateFallbackScale(0);
  requestAnimationFrame(animateFallback);
  requestAnimationFrame(() => document.body.classList.add('landing-ready'));
}

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(window.WebGLRenderingContext && (
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: true }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: true })
    ));
  } catch {
    return false;
  }
}

function lineMaterial(THREE, color, opacity, materials) {
  const material = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  material.userData.baseOpacity = opacity;
  material.userData.paletteSlot = materials.length % DEFAULT_ROOM_PALETTE.length;
  materials.push(material);
  return material;
}

function roomPaletteFromOverlay(frameDocument) {
  const body = frameDocument?.body;
  if (!body) return DEFAULT_ROOM_PALETTE;

  const theme = ['acid', 'corporate', 'neon-raver', 'sticker', 'magenta', 'blackout', 'halloween', 'spooktober', 'vip-room', 'winter', 'vip-winter', 'sticker-winter', 'northstar', 'spring', 'custom', 'solid']
    .find((name) => body.classList.contains(name)) || 'acid';
  const computed = frameDocument.defaultView?.getComputedStyle(body);
  const cssNumber = (name, fallback) => {
    const parsed = Number.parseFloat(computed?.getPropertyValue(name));
    return Number.isFinite(parsed) ? parsed : fallback;
  };

  if (theme === 'custom') {
    const hues = [
      cssNumber('--hue-1', 30),
      cssNumber('--hue-2', 170),
      cssNumber('--hue-3', 280),
      cssNumber('--hue-4', 340)
    ];
    return hues.map((hue) => `hsl(${hue}, 95%, 58%)`);
  }

  if (theme === 'solid') {
    const hue = cssNumber('--hue-solid', 200);
    return [
      `hsl(${hue}, 95%, 58%)`,
      `hsl(${(hue + 18) % 360}, 88%, 68%)`,
      `hsl(${(hue + 342) % 360}, 82%, 42%)`,
      `hsl(${hue}, 72%, 82%)`
    ];
  }

  return {
    acid: ['#a3ff2e', '#e8ff3d', '#70c91d', '#d8ff9b'],
    corporate: ['#4fd1ff', '#ff3ef7', '#8d72ff', '#d8f5ff'],
    'neon-raver': ['#ffdd1a', '#41f6ff', '#c86bff', '#ff3ef7'],
    sticker: ['#24e9ff', '#ff2bd6', '#2775ff', '#ff7a18'],
    halloween: ['#ff6a1a', '#b55cff', '#ff2ebd', '#ffd5ad'],
    spooktober: ['#8b3dff', '#ff2ebd', '#ff6a1a', '#c9cdd8'],
    'vip-room': ['#c481ff', '#ff8a2c', '#8b3dff', '#e5d2f4'],
    winter: ['#83dcff', '#b9b4ff', '#f3f1ff', '#4b9dc9'],
    'vip-winter': ['#b8f4ff', '#9a8cff', '#f2fbff', '#456b91'],
    'sticker-winter': ['#a9f2ff', '#d84462', '#477ab9', '#f0bd63'],
    northstar: ['#d7bd79', '#a8c8ae', '#f6ecd9', '#355c4c'],
    spring: ['#a4e68a', '#f3a8d4', '#fff0cf', '#77bd80'],
    magenta: ['#ff3ef7', '#ff7adb', '#c86bff', '#ffd0fb'],
    blackout: ['#f4f4f6', '#a8a8b0', '#62626b', '#ffffff']
  }[theme] || DEFAULT_ROOM_PALETTE;
}

function applyRoomPalette(THREE, materials, palette) {
  const safePalette = palette?.length ? palette : DEFAULT_ROOM_PALETTE;
  materials.forEach((material, index) => {
    if (!material.color) return;
    const slot = material.userData.paletteSlot ?? index;
    material.color.setStyle(safePalette[slot % safePalette.length]);
  });

  const accent = new THREE.Color(safePalette[0]);
  const rgb = [accent.r, accent.g, accent.b].map((value) => Math.round(value * 255)).join(',');
  document.documentElement.style.setProperty('--landing-accent', `#${accent.getHexString()}`);
  document.documentElement.style.setProperty('--landing-accent-rgb', rgb);
}

function makeGridGeometry(THREE, surface, width, height, depth, columns, rows) {
  const vertices = [];
  const x0 = -width / 2;
  const x1 = width / 2;
  const y0 = -height / 2;
  const y1 = height / 2;

  if (surface === 'floor' || surface === 'ceiling') {
    const y = surface === 'floor' ? y0 : y1;
    for (let i = 0; i <= columns; i += 1) {
      const x = x0 + (width * i / columns);
      vertices.push(x, y, 0, x, y, depth);
    }
    for (let i = 0; i <= rows; i += 1) {
      const z = depth * i / rows;
      vertices.push(x0, y, z, x1, y, z);
    }
  } else if (surface === 'left' || surface === 'right') {
    const x = surface === 'left' ? x0 : x1;
    for (let i = 0; i <= columns; i += 1) {
      const y = y0 + (height * i / columns);
      vertices.push(x, y, 0, x, y, depth);
    }
    for (let i = 0; i <= rows; i += 1) {
      const z = depth * i / rows;
      vertices.push(x, y0, z, x, y1, z);
    }
  } else {
    for (let i = 0; i <= columns; i += 1) {
      const x = x0 + (width * i / columns);
      vertices.push(x, y0, 0, x, y1, 0);
    }
    for (let i = 0; i <= rows; i += 1) {
      const y = y0 + (height * i / rows);
      vertices.push(x0, y, 0, x1, y, 0);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  return geometry;
}

function addRoomGrid(THREE, group, materials) {
  const surfaces = ['floor', 'ceiling', 'left', 'right'];
  for (const surface of surfaces) {
    const geometry = makeGridGeometry(
      THREE,
      surface,
      OVERLAY_WIDTH,
      OVERLAY_HEIGHT,
      ROOM_DEPTH,
      surface === 'floor' || surface === 'ceiling' ? 22 : 14,
      34
    );
    const material = lineMaterial(THREE, 0xff244d, .42, materials);
    material.userData.paletteSlot = surfaces.indexOf(surface);
    group.add(new THREE.LineSegments(geometry, material));
  }

  const backGrid = makeGridGeometry(
    THREE,
    'back',
    OVERLAY_WIDTH,
    OVERLAY_HEIGHT,
    0,
    20,
    11
  );
  const backLines = new THREE.LineSegments(
    backGrid,
    lineMaterial(THREE, 0xff3155, .32, materials)
  );
  backLines.material.userData.paletteSlot = 1;
  backLines.position.z = -4;
  group.add(backLines);

  const perimeter = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-OVERLAY_WIDTH / 2, -OVERLAY_HEIGHT / 2, -2),
    new THREE.Vector3( OVERLAY_WIDTH / 2, -OVERLAY_HEIGHT / 2, -2),
    new THREE.Vector3( OVERLAY_WIDTH / 2,  OVERLAY_HEIGHT / 2, -2),
    new THREE.Vector3(-OVERLAY_WIDTH / 2,  OVERLAY_HEIGHT / 2, -2)
  ]);
  const perimeterMaterial = lineMaterial(THREE, 0xff4968, .92, materials);
  perimeterMaterial.userData.paletteSlot = 0;
  group.add(new THREE.LineLoop(perimeter, perimeterMaterial));

  for (let i = 1; i <= 4; i += 1) {
    const glow = new THREE.LineLoop(
      perimeter.clone(),
      lineMaterial(THREE, 0xff1945, .12 / i, materials)
    );
    glow.material.userData.paletteSlot = 2;
    glow.scale.setScalar(1 + i * .006);
    glow.position.z = -2 - i;
    group.add(glow);
  }
}

function addReflections(THREE, group, materials) {
  for (let i = 0; i < 7; i += 1) {
    const material = new THREE.MeshBasicMaterial({
      color: 0xff1945,
      transparent: true,
      opacity: .026 - i * .0025,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    material.userData.baseOpacity = material.opacity;
    material.userData.paletteSlot = 2;
    materials.push(material);
    const strip = new THREE.Mesh(
      new THREE.PlaneGeometry(OVERLAY_WIDTH * (.78 - i * .055), 70),
      material
    );
    strip.rotation.x = -Math.PI / 2;
    strip.position.set(0, -OVERLAY_HEIGHT / 2 + 1, 70 + i * 82);
    group.add(strip);
  }
}

function addParticles(THREE, group, materials, lowPower) {
  const count = lowPower ? 70 : 170;
  const positions = new Float32Array(count * 3);
  const speeds = new Float32Array(count);
  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = (Math.random() - .5) * OVERLAY_WIDTH * .94;
    positions[i * 3 + 1] = (Math.random() - .5) * OVERLAY_HEIGHT * .92;
    positions[i * 3 + 2] = Math.random() * 2050;
    speeds[i] = 18 + Math.random() * 34;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({
    color: 0xff4364,
    size: lowPower ? 3 : 4,
    transparent: true,
    opacity: .62,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true
  });
  material.userData.baseOpacity = .62;
  material.userData.paletteSlot = 1;
  materials.push(material);
  const points = new THREE.Points(geometry, material);
  group.add(points);
  return { points, positions, speeds, count };
}

function addStreaks(THREE, group, materials, lowPower) {
  const streaks = [];
  const count = lowPower ? 4 : 10;
  for (let i = 0; i < count; i += 1) {
    const z = 90 + Math.random() * 1650;
    const x = (Math.random() - .5) * OVERLAY_WIDTH * .9;
    const y = (Math.random() - .5) * OVERLAY_HEIGHT * .86;
    const length = 90 + Math.random() * 250;
    const geometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(x, y, z),
      new THREE.Vector3(x + (Math.random() - .5) * 18, y + (Math.random() - .5) * 10, z + length)
    ]);
    const material = lineMaterial(THREE, 0xff4b6a, .14, materials);
    material.userData.paletteSlot = (i + 1) % DEFAULT_ROOM_PALETTE.length;
    const line = new THREE.Line(geometry, material);
    line.userData.phase = Math.random() * Math.PI * 2;
    line.userData.rate = .35 + Math.random() * .8;
    streaks.push(line);
    group.add(line);
  }
  return streaks;
}

function focusDistanceForViewport(camera) {
  const vertical = (OVERLAY_HEIGHT / 2) / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const horizontalFov = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect);
  const horizontal = (OVERLAY_WIDTH / 2) / Math.tan(horizontalFov / 2);
  return Math.max(vertical, horizontal) + 4;
}

let THREE;

async function startLandingExperience() {
  document.title = 'Zoom Meeting Overlay — Live 3D Broadcast Chamber';
  document.documentElement.classList.add('landing-mode');
  document.body.classList.add('landing-mode');
  addLandingChrome();

  const overlayFrame = document.getElementById('overlay-frame');
  const variation = configureLandingOverlayFrame(overlayFrame);
  const variationLabel = document.getElementById('landing-variation-label');
  if (variationLabel) variationLabel.textContent = variation.name;
  installLandingHudGuide(variation);
  const skinOverlayFrame = () => {
    installLandingOverlaySkin(overlayFrame?.contentDocument);
    installLandingNowPlayingDemo(overlayFrame?.contentDocument);
    installLandingStorageSandbox(overlayFrame?.contentWindow);
    installLandingControlSandbox(overlayFrame?.contentDocument);
    installOverlayFeatureGuide(overlayFrame?.contentDocument);
  };
  overlayFrame?.addEventListener('load', skinOverlayFrame);
  if (overlayFrame?.contentDocument?.readyState === 'complete') {
    skinOverlayFrame();
  }

  if (!supportsWebGL()) {
    enableStaticFallback();
    return;
  }

  const [threeModule, cssModule] = await Promise.all([
    import('three'),
    import('three/addons/renderers/CSS3DRenderer.js')
  ]);
  THREE = threeModule;
  const { CSS3DObject, CSS3DRenderer } = cssModule;

  const lowPower = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
    (navigator.deviceMemory && navigator.deviceMemory <= 4);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000000);
  scene.fog = new THREE.FogExp2(0x000000, .00023);
  const cssScene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, 1, 6000);

  const renderer = new THREE.WebGLRenderer({
    antialias: !lowPower,
    alpha: false,
    powerPreference: 'high-performance'
  });
  renderer.domElement.className = 'landing-webgl';
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPower ? 1.15 : 1.5));
  document.body.append(renderer.domElement);

  const cssRenderer = new CSS3DRenderer();
  cssRenderer.domElement.className = 'landing-css3d';
  document.body.append(cssRenderer.domElement);

  const surface = document.getElementById('overlay-surface');
  surface.tabIndex = -1;
  const overlayObject = new CSS3DObject(surface);
  overlayObject.position.set(0, 0, 0);
  cssScene.add(overlayObject);

  const roomGroup = new THREE.Group();
  scene.add(roomGroup);
  const roomMaterials = [];
  addRoomGrid(THREE, roomGroup, roomMaterials);
  addReflections(THREE, roomGroup, roomMaterials);
  const particleState = addParticles(THREE, roomGroup, roomMaterials, lowPower);
  const streaks = addStreaks(THREE, roomGroup, roomMaterials, lowPower);
  applyRoomPalette(THREE, roomMaterials, DEFAULT_ROOM_PALETTE);

  const pointer = { x: 0, y: 0, clientX: 0, clientY: 0, active: false, overInteractive: false };
  let focusTarget = 0;
  let focusAmount = 0;
  let tabVisible = !document.hidden;
  let rafId = 0;
  let lastTime = performance.now();
  let interactionHoldUntil = 0;
  const introStart = performance.now();
  const introDuration = reducedMotion ? 1 : 3200;

  const updatePointer = (clientX, clientY, target) => {
    pointer.active = true;
    pointer.clientX = clientX;
    pointer.clientY = clientY;
    pointer.overInteractive = typeof target?.closest === 'function' && Boolean(target.closest(
      'button,input,select,textarea,[contenteditable="true"],.passcode-pill.is-editable,.settings-wrap'
    ));
    pointer.x = (clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    pointer.y = -((clientY / Math.max(1, window.innerHeight)) * 2 - 1);
  };

  const releasePointer = () => {
    pointer.active = false;
    pointer.overInteractive = false;
    pointer.x = 0;
    pointer.y = 0;
  };

  const holdForInteraction = () => {
    interactionHoldUntil = performance.now() + 800;
  };

  const holdForFocus = (event) => {
    const typingControl = typeof event.target?.matches === 'function' && event.target.matches(
      'input,select,textarea,[contenteditable="true"]'
    );
    interactionHoldUntil = typingControl
      ? Number.POSITIVE_INFINITY
      : performance.now() + 800;
  };

  const releaseFocus = () => {
    interactionHoldUntil = performance.now() + 500;
  };

  window.addEventListener('pointermove', (event) => {
    updatePointer(event.clientX, event.clientY, event.target);
  }, { passive: true });

  document.documentElement.addEventListener('pointerleave', releasePointer);

  surface.addEventListener('pointerdown', holdForInteraction, { passive: true });
  surface.addEventListener('focusin', holdForFocus);
  surface.addEventListener('focusout', releaseFocus);

  let boundFrameDocument = null;
  let lastThemeSignature = '';
  let nextThemeSync = 0;
  const bindOverlayFrame = () => {
    const frameWindow = overlayFrame?.contentWindow;
    const frameDocument = overlayFrame?.contentDocument;
    if (!frameWindow || !frameDocument || frameDocument === boundFrameDocument) return;
    boundFrameDocument = frameDocument;
    installLandingOverlaySkin(frameDocument);
    installLandingNowPlayingDemo(frameDocument);
    installLandingStorageSandbox(frameWindow);
    installLandingControlSandbox(frameDocument);
    installOverlayFeatureGuide(frameDocument);

    const syncRoomTheme = () => {
      applyRoomPalette(THREE, roomMaterials, roomPaletteFromOverlay(frameDocument));
    };
    syncRoomTheme();
    lastThemeSignature = `${frameDocument.body.className}|${frameDocument.body.style.cssText}`;
    frameWindow.addEventListener('pointermove', (event) => {
      const rect = overlayFrame.getBoundingClientRect();
      const clientX = rect.left + (event.clientX / OVERLAY_WIDTH) * rect.width;
      const clientY = rect.top + (event.clientY / OVERLAY_HEIGHT) * rect.height;
      updatePointer(clientX, clientY, event.target);
    }, { passive: true });
    frameDocument.documentElement.addEventListener('pointerleave', releasePointer);
    frameDocument.addEventListener('pointerdown', holdForInteraction, { passive: true });
    frameDocument.addEventListener('focusin', holdForFocus);
    frameDocument.addEventListener('focusout', releaseFocus);
  };

  // The iframe initially exposes an about:blank document before its real page
  // finishes loading. Keep the load listener even if that temporary document is
  // already complete so pointer tracking is rebound to the live overlay document.
  overlayFrame?.addEventListener('load', bindOverlayFrame);
  if (overlayFrame?.contentDocument?.readyState === 'complete') {
    bindOverlayFrame();
  }

  function resize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    camera.aspect = width / Math.max(1, height);
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    cssRenderer.setSize(width, height);
  }

  window.addEventListener('resize', resize, { passive: true });
  resize();

  function render(now) {
    if (!tabVisible) return;
    const delta = Math.min(.05, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    const elapsed = (now - introStart) / 1000;
    const rawIntro = Math.min(1, (now - introStart) / introDuration);
    const intro = reducedMotion ? 1 : 1 - Math.pow(1 - rawIntro, 3);
    const smooth = 1 - Math.exp(-delta * 3.6);

    if (boundFrameDocument?.body && now >= nextThemeSync) {
      nextThemeSync = now + 250;
      const themeSignature = `${boundFrameDocument.body.className}|${boundFrameDocument.body.style.cssText}`;
      if (themeSignature !== lastThemeSignature) {
        lastThemeSignature = themeSignature;
        applyRoomPalette(THREE, roomMaterials, roomPaletteFromOverlay(boundFrameDocument));
      }
    }

    const focusZ = focusDistanceForViewport(camera);
    const settledZ = Math.max(1470, focusZ + 510);
    const nearZ = Math.max(focusZ + 300, settledZ - SUBTLE_PUSH_IN);
    const interactionLocked = pointer.overInteractive || now < interactionHoldUntil;
    focusTarget = interactionLocked
      ? 1
      : pointer.active
        ? overlayProximity(pointer.clientX, pointer.clientY, window.innerWidth, window.innerHeight, settledZ)
        : 0;
    focusAmount += (focusTarget - focusAmount) * smooth;
    document.body.classList.toggle('overlay-focus', focusAmount > .58);
    const introZ = settledZ + (1 - intro) * 760;
    const interactionScale = now < interactionHoldUntil ? .12 : 1;
    const roomFactor = 1 - focusAmount * .35;
    const pointerX = pointer.x * interactionScale * roomFactor;
    const pointerY = pointer.y * interactionScale * roomFactor;
    const driftX = reducedMotion ? 0 : Math.sin(elapsed * .13) * 9;
    const driftY = reducedMotion ? 0 : Math.cos(elapsed * .11) * 5;

    camera.position.x += ((pointerX * 48 + driftX) - camera.position.x) * smooth;
    camera.position.y += ((pointerY * 28 + driftY) - camera.position.y) * smooth;
    camera.position.z += ((THREE.MathUtils.lerp(introZ, nearZ, focusAmount)) - camera.position.z) * smooth;
    const lookX = pointerX * 10 * (1 - focusAmount * .35);
    const lookY = pointerY * 7 * (1 - focusAmount * .35);
    camera.lookAt(lookX, lookY, 0);

    const roomVisibility = Math.max(0, intro * (1 - focusAmount * .08));
    for (const material of roomMaterials) {
      material.opacity = material.userData.baseOpacity * roomVisibility;
    }
    surface.style.opacity = String(Math.min(1, Math.max(0, (intro - .22) / .68)));

    if (!reducedMotion) {
      const positionAttr = particleState.points.geometry.attributes.position;
      for (let i = 0; i < particleState.count; i += 1) {
        particleState.positions[i * 3 + 2] += particleState.speeds[i] * delta;
        if (particleState.positions[i * 3 + 2] > 2050) {
          particleState.positions[i * 3 + 2] = 0;
          particleState.positions[i * 3] = (Math.random() - .5) * OVERLAY_WIDTH * .94;
          particleState.positions[i * 3 + 1] = (Math.random() - .5) * OVERLAY_HEIGHT * .92;
        }
      }
      positionAttr.needsUpdate = true;
      streaks.forEach((streak) => {
        const pulse = Math.pow(Math.max(0, Math.sin(elapsed * streak.userData.rate + streak.userData.phase)), 7);
        streak.material.opacity = (.035 + pulse * .42) * roomVisibility;
      });
    }

    renderer.render(scene, camera);
    cssRenderer.render(cssScene, camera);
    rafId = requestAnimationFrame(render);
  }

  document.addEventListener('visibilitychange', () => {
    tabVisible = !document.hidden;
    if (tabVisible) {
      lastTime = performance.now();
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(render);
    } else {
      cancelAnimationFrame(rafId);
    }
  });

  camera.position.set(0, 0, 2300);
  renderer.render(scene, camera);
  cssRenderer.render(cssScene, camera);
  requestAnimationFrame(() => document.body.classList.add('landing-ready'));
  rafId = requestAnimationFrame(render);
}

startLandingExperience().catch((error) => {
  console.error('3D landing experience failed to start:', error);
  enableStaticFallback();
});
