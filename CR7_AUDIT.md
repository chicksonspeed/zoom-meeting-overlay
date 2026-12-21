# CR7 Engineering Audit

## Executive Summary

- **Mode:** CR7 Full
- **Scope reviewed:** `index.html`, `landing.css`, `landing-3d.js`, `README.md`, `design-qa.md`, the landing page's read-only integration points in `zoom_meeting_overlay_v2.html`, the asset directory, and available QA artifacts.
- **Overall assessment:** The landing page is a strong visual prototype with careful fallback behavior and a useful interactive documentation layer. It is not ready to be treated as a safely isolated public demo yet.
- **Release verdict:** **Pass with conditions for local presentation; fail for public release until CR7-001 through CR7-003 are resolved.**
- **Most important conclusion:** The landing demo promises temporary isolated state, but it currently obtains that state by deleting real same-origin storage and restoring it later. That creates a realistic configuration-loss window and does not isolate IndexedDB.

The two protected overlay files were reviewed read-only. Their verified SHA-256 hashes remained:

- `zoom_meeting_overlay_v2.html`: `7d8a7ced9d1e14e25a7056843e377601afce21251038a551c0ba2a8a9715a402`
- `zoom_meeting_overlay (1).html`: `06685f8bb88c6908252d6f6884fd2527a46f9c3b1bcda7fdb3dda9374ffec1e6`

## Project Map

- **Purpose:** Present the existing 1280 × 720 OBS overlay inside an interactive Three.js chamber and turn the product README into contextual hover/focus explanations.
- **Stack:** Static HTML, CSS, vanilla JavaScript, Three.js `0.180.0`, CSS3DRenderer, browser storage APIs, IndexedDB, File System Access APIs, BroadcastChannel, and Fetch.
- **Entry points:** `index.html` for the landing experience and `zoom_meeting_overlay_v2.html` for the standalone overlay.
- **Main components:**
  - `landing-3d.js`: variation selection, iframe setup, demo shims, feature explanations, fallback mode, and the WebGL/CSS3D scene.
  - `landing.css`: full-viewport scene, HUD, curtain, fallback artwork, and responsive/reduced-motion behavior.
  - `zoom_meeting_overlay_v2.html`: protected single-file overlay containing all UI, presets, persistence, timers, logo workflow, and Now Playing behavior.
- **Data and control flow:** The landing page chooses a variation, builds an iframe URL, modifies the loaded same-origin iframe at runtime, replaces selected browser behaviors with landing-only simulations, and synchronizes the chamber palette from the overlay theme.
- **External systems and trust boundaries:** jsDelivr supplies Three.js; localhost supplies the static files and optional Now Playing JSON; localStorage and IndexedDB hold user configuration and filesystem handles; the iframe is unsandboxed because the landing page needs same-origin DOM access.
- **Test and delivery setup:** No automated test suite, package manifest, CI workflow, production deployment configuration, or dependency audit was found. Historical PNG QA artifacts and `design-qa.md` exist.
- **Review limitations:** Current browser-level hover/settings verification could not be completed because the selected in-app browser blocked automated access to localhost. Static checks and an HTTP smoke test were completed. The protected files were not modified.

## Walkthrough

### Landing bootstrap and variation selection

`index.html` declares the CDN import map and embeds one initially blank iframe. `startLandingExperience()` adds the HUD, selects a non-repeating variation, configures the iframe, installs landing-only behaviors after load, and either starts Three.js or falls back to the static wireframe room.

### Demo capability layer

`installLandingStorageSandbox()` attempts to replace the iframe's `localStorage` with an in-memory map. `installLandingControlSandbox()` intercepts folder linking, logo selection, preset import/export, filters the visible logo cards, and replaces the Now Playing URL field. `installLandingNowPlayingDemo()` replaces matching local `/nowplaying` fetches with a five-track response.

### Interactive documentation

`installOverlayFeatureGuide()` annotates visible overlay elements and settings controls. Hover or focus populates one large tooltip in the quiet area of the meeting background; clicking pins it. Settings-open placement uses the panel's left boundary so the tooltip stays outside the panel.

### 3D runtime

The scene renders four perspective grids, a back grid, perimeter glow, floor reflections, particles, and streaks. A capped camera push-in follows cursor proximity. Rendering stops while the document is hidden, and reduced-motion users skip the moving entrance and ambient elements.

## Findings

### CR7-001: Real overlay storage is temporarily deleted and can be lost

- **Severity:** High
- **Confidence:** Confirmed
- **Location:** `landing-3d.js`, `configureLandingOverlayFrame()` around lines 345–390
- **Evidence:** Every shared overlay key is read and then removed from the real origin's `localStorage`. Restoration depends on the iframe load handler or a ten-second timer.
- **Impact:** Closing, refreshing, navigating away, or terminating the page before restoration can permanently remove the standalone overlay's configuration, presets, timers, tab selection, logo metadata, and emoji recents. A standalone tab can also observe the temporary removals.
- **Trigger:** The landing page opens on the same origin as an existing configured overlay and exits or stalls before restoration.
- **Recommendation:** Remove the delete/restore strategy. Boot the demo through an adapter that installs isolated storage before protected overlay code executes, with no writes to the real origin store.

### CR7-002: Demo isolation is incomplete and fails open

- **Severity:** High
- **Confidence:** Confirmed
- **Location:** `landing-3d.js` lines 66–108 and 198–204; protected IndexedDB path around `zoom_meeting_overlay_v2.html` lines 4513–4565 and 5220–5272
- **Evidence:** If both localStorage override strategies fail, the function returns `null`, but all controls remain enabled. The demo does not isolate or replace IndexedDB at all, so the embedded overlay can load the standalone overlay's saved `brands/` directory handle and inspect its entries when permission is already granted.
- **Impact:** Save, Update, Reset, tab changes, timers, or other controls can reach real storage on an unsupported browser. Previously linked local brand filenames and files can be read into the landing gallery.
- **Trigger:** A browser disallows the Window and Storage prototype overrides, or the same origin already has an IndexedDB filesystem handle with permission.
- **Recommendation:** Make the demo fail closed. Install localStorage, IndexedDB, and file-capability adapters before overlay initialization; disable simulated controls if isolation cannot be established.

### CR7-003: The logo gallery eagerly loads 32.8–58.7 MB of assets

- **Severity:** High
- **Confidence:** Confirmed
- **Location:** Protected `renderLogoGallery()` and `appendLogoThumb()` around lines 5130–5281; landing filter around `landing-3d.js` lines 198–219
- **Evidence:** The gallery is rendered during startup, every card immediately assigns `img.src`, and the landing MutationObserver removes non-curated cards only after creation. The 12 curated assets total **32,838,873 bytes**; all supported images in `brands/` total **58,716,746 bytes** across 20 files.
- **Impact:** Slow first load, excessive transfer, heavy animated-GIF decode memory, wasted mobile bandwidth, and delayed interaction—even when Settings or the Content tab is never opened.
- **Trigger:** Any uncached landing-page visit.
- **Recommendation:** Use a landing-owned curated manifest with lightweight thumbnails and lazy loading. Load full animated assets only when selected or visible.

### CR7-004: Sensitive-logo exclusion is visual, not a publication boundary

- **Severity:** Medium
- **Confidence:** Confirmed
- **Location:** `landing-3d.js` lines 198–219; protected bundled logo list around line 2963; `README.md` line 256; `brands/CUM_BUCKET.gif`
- **Evidence:** The card is removed after the protected gallery creates it, but the file remains bundled, requested during gallery initialization, directly addressable, and named in the README.
- **Impact:** The public demo can still transfer and expose the asset even though the card is absent from the UI.
- **Trigger:** Initial gallery rendering, direct asset navigation, directory listing, or README access.
- **Recommendation:** Exclude private/demo-inappropriate assets from the public deployment artifact and its public asset manifest. Do not rely on post-render DOM removal for content governance.

### CR7-005: Now Playing polls overlap and can apply stale responses

- **Severity:** Medium
- **Confidence:** Confirmed
- **Location:** Protected `startNowPlayingPoller()` around lines 4102–4140
- **Evidence:** A new async poll starts every second while each request may remain active for four seconds. There is no in-flight guard, sequence number, or stale-response rejection.
- **Impact:** Up to four concurrent requests can accumulate; slower older responses can overwrite newer track data or status messages.
- **Trigger:** Endpoint latency exceeds one second, responses arrive out of order, or the helper server stalls intermittently.
- **Recommendation:** Schedule the next poll only after the current poll settles, or attach a monotonically increasing sequence and discard stale responses. Clear the abort timer in `finally`.

### CR7-006: Tooltip discovery is not fully exposed to assistive technology

- **Severity:** Medium
- **Confidence:** Confirmed
- **Location:** `landing-3d.js`, `installLandingHudGuide()` and `installOverlayFeatureGuide()` around lines 430–590
- **Evidence:** Tooltips have `role="tooltip"`, but targets are not linked through `aria-describedby`. Non-native targets receive `tabindex="0"` and click behavior, but no Enter/Space pin behavior or button semantics.
- **Impact:** Keyboard users can reveal notes on focus, but screen readers may not announce their relationship, and pinning is pointer-dependent on non-button targets.
- **Trigger:** Screen-reader or keyboard-only navigation.
- **Recommendation:** Give each tooltip a stable ID, maintain `aria-describedby`, add Enter/Space handling for pinning, and expose pinned state programmatically.

### CR7-007: Production dependency and delivery controls are absent

- **Severity:** Medium
- **Confidence:** Confirmed
- **Location:** `index.html` import map and repository root
- **Evidence:** Three.js is loaded only from jsDelivr. There is no vendored fallback, lockfile, CSP/deployment configuration, integrity policy, automated dependency check, or CI gate.
- **Impact:** The full 3D experience depends on third-party availability and the deployment inherits whatever headers the static host supplies. The static fallback protects availability but not dependency provenance.
- **Trigger:** CDN outage/blocking, compromised supply chain, restrictive network, or an unsafe default static-host configuration.
- **Recommendation:** Vendor the exact Three.js modules or build a pinned local artifact; define deployment headers and add a lightweight CI validation job.

### CR7-008: QA evidence and documentation trail the current implementation

- **Severity:** Low
- **Confidence:** Confirmed
- **Location:** `design-qa.md`, `qa-landing-final.png`, and `README.md`
- **Evidence:** The historical screenshot contains an earlier “Enter overlay” CTA that is absent from the current source. The QA document reports a blocked final state while also describing earlier captures. The README documents the standalone logo list including the asset intentionally hidden from the landing demo and does not document the new memory-only demo behavior or its limitations.
- **Impact:** Reviewers cannot reliably tell which visual state was approved, and operators may misunderstand persistence or public-content behavior.
- **Trigger:** Handoff, regression review, public deployment, or onboarding a new maintainer.
- **Recommendation:** Replace stale screenshots, date QA evidence, document the landing sandbox explicitly, and separate standalone/private asset documentation from public-demo documentation.

### CR7-009: Preset logo paths cause avoidable failed requests

- **Severity:** Low
- **Confidence:** Confirmed
- **Location:** Protected preset definitions around lines 2980–3075 and `logoPathCandidates()` around lines 4155–4188
- **Evidence:** Several presets use bare filenames such as `prime.gif` and `karen.png`; the loader tries the bare path before the valid `brands/` fallback. Local server logs showed a 404 followed by a successful `brands/` request.
- **Impact:** Extra request latency, noisy logs, and misleading operational diagnostics on every uncached preset load.
- **Trigger:** A preset with a bare bundled filename is selected.
- **Recommendation:** Normalize bundled preset paths to `brands/...` in the source of truth when protected-file changes are next authorized, or supply explicit landing URL overrides.

## Engineering Practice Review

### Correctness and reliability

Config values are normalized, enum-like fields are allowlisted, hue values are clamped, text insertion generally uses `textContent`, and the WebGL failure path is deliberate. The storage deletion race, fail-open sandbox, and overlapping poller are material correctness risks.

### Security and privacy

No credential, private-key, or obvious secret files were found. User-supplied custom text is escaped before intentional `innerHTML` rendering. The main privacy weakness is the landing page sharing the standalone overlay's origin, IndexedDB, and filesystem-handle database while claiming full isolation.

### Architecture and maintainability

The protected one-file overlay is an intentional distribution constraint, but the 1,257-line landing script owns rendering, persistence shims, capability interception, documentation, and UI policy in one module. The demo adapter is coupled to protected DOM IDs and internal storage keys without a compatibility contract.

### Performance and resource management

The scene uses sensible DPR and low-power caps, pauses while the document is hidden, and respects reduced motion. The eager gallery dominates first-load cost and should be addressed before micro-optimizing the Three.js loop.

### Testing and verification

Console assertions cover a few normalization/emoji assumptions but are not a regression suite. There are no automated tests for isolation, preset simulation, file-picker interception, Now Playing ordering, tooltip placement, WebGL fallback, or protected-file hashes.

### Tooling, CI/CD, documentation, and developer experience

The no-build setup is approachable and the README is extensive. Reproducibility, dependency governance, release checks, and current QA evidence are weak. Serving the repository root also makes internal documentation, alternate HTML, large source assets, and `.DS_Store` candidates for accidental publication.

## Recommended Improvements

| Priority | Change | Classification | Benefit | Risk |
|---|---|---|---|---|
| 1 | Replace delete/restore storage with a pre-boot demo adapter | Behavior-sensitive | Eliminates real-state loss | Medium implementation risk; requires careful iframe boot testing |
| 2 | Isolate IndexedDB and filesystem capabilities; fail closed | Behavior-sensitive | Enforces the public-demo privacy promise | Medium |
| 3 | Add curated thumbnails and lazy gallery loading | Behavior-sensitive | Removes tens of MB from first load | Low to medium |
| 4 | Serialize Now Playing polling and reject stale responses | Safe refactor | Prevents concurrency and ordering faults | Low |
| 5 | Add tooltip ARIA relationships and keyboard pinning | Safe refactor | Improves accessibility | Low |
| 6 | Vendor/pin Three.js and add deployment headers | Safe refactor | Improves resilience and supply-chain control | Low |
| 7 | Refresh QA artifacts and public documentation | Safe refactor | Makes handoff trustworthy | Low |

## Optional Extensions

### Explicit landing-demo adapter contract

- **Value:** Decouples the public demo from protected overlay internals and gives storage, files, exports, and Now Playing one auditable interface.
- **Effort:** Medium
- **Risks:** Boot ordering and same-origin iframe compatibility.
- **Recommendation:** Now

### Asset build manifest and thumbnail pipeline

- **Value:** Produces a public-safe allowlist and lightweight thumbnails without changing the overlay's visible feature set.
- **Effort:** Medium
- **Risks:** GIF preview fidelity and asset-cache invalidation.
- **Recommendation:** Now

### Automated landing/standalone isolation matrix

- **Value:** Proves that Save, Update, Reset, Import, Export, IndexedDB, and file controls cannot affect the standalone overlay across reloads and supported browsers.
- **Effort:** Medium
- **Risks:** File System Access permission automation varies by browser.
- **Recommendation:** Later, immediately after the adapter redesign

## Implementation

No source-code fix was applied during CR7. The top findings require a behavior-sensitive change to iframe boot and capability isolation; applying a partial patch would risk repeating the same storage-loss problem. The two protected overlay files remained untouched.

The only CR7-created artifact is this audit report.

## Verification

| Check | Method | Result |
|---|---|---|
| Landing JavaScript syntax | `node --check landing-3d.js` | Pass |
| Protected inline JavaScript syntax | Extracted inline script piped to `node --check -` | Pass |
| Duplicate HTML IDs | Static ID scan on `index.html` and protected v2 | Pass; no duplicates found |
| Curated logo existence | Checked all 12 landing allowlist paths | Pass |
| HTTP serving | Temporary localhost server; requested `/` and protected v2 | Pass: HTTP 200 for both |
| Secret/key scan | Focused filename and content-pattern scan | Pass; no matches found |
| Protected-file integrity | SHA-256 before/after review | Pass; hashes unchanged |
| Asset transfer exposure | Byte count of curated and all supported `brands/` images | 32,838,873 and 58,716,746 bytes respectively |

### Unverified areas

- Current visual hover/settings behavior in an automated browser: blocked by the selected in-app browser's localhost policy.
- File System Access permission prompts across Chrome, OBS CEF, Safari, and Firefox.
- Memory/GPU profiling and real network waterfall measurements.
- Public deployment headers and caching, because no deployment configuration was present.

## Engineering Scorecard

| Category | Score | Basis |
|---|---:|---|
| Correctness | 6/10 | Strong normalization and fallback logic; material isolation and poll-order defects |
| Security | 5/10 | Good text escaping and no secrets; incomplete privacy/capability boundary |
| Reliability | 5/10 | Static fallback is good; real-state deletion and fail-open behavior are not |
| Performance | 3/10 | Eager 32.8–58.7 MB gallery load dominates first visit |
| Maintainability | 6/10 | Clear function naming, but strong coupling and a large multi-responsibility landing script |
| Testing | 2/10 | Syntax checks and historical manual QA only; no automated regression suite |
| Documentation | 7/10 | Extensive README, but current demo behavior and QA evidence are stale |
| Architecture | 5/10 | Clean landing/standalone file boundary; unsafe shared-origin state boundary |
| Developer Experience | 6/10 | Easy local serving and no build; weak reproducibility and release automation |
| Release Readiness | 4/10 | Good local demo, but public privacy, state safety, and asset cost remain blockers |

## Prioritized Roadmap

### Fix now

1. Eliminate real localStorage deletion/restoration.
2. Isolate IndexedDB and file capabilities and make sandbox failure fail closed.
3. Prevent eager full-size logo loading and remove private assets from the public artifact.

### Fix next

1. Serialize Now Playing polling.
2. Add automated landing-versus-standalone isolation tests.
3. Complete tooltip accessibility and keyboard semantics.
4. Add a pinned local Three.js artifact and deployment headers.

### Consider later

1. Split `landing-3d.js` into demo adapter, feature guide, and scene modules.
2. Add an asset-manifest generation step with public/private profiles.
3. Replace historical QA files with dated, reproducible visual snapshots.

## Remaining Risks

- The same-origin iframe remains a broad trust boundary until the demo adapter is installed before protected code runs.
- Browser differences in overriding built-in storage properties are not covered by automated tests.
- Large animated assets may have substantially higher decoded-memory cost than their compressed byte size.
- Public-host behavior is unknown without an explicit deployment configuration.
