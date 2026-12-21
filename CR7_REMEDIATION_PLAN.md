# CR7 Remediation Plan

## Goal

Make the landing page safe and efficient enough for a public demo while preserving its current design, current overlay features, and current interaction model.

The result must:

- never modify standalone overlay storage;
- never read the standalone overlay's IndexedDB or linked-folder handle;
- never open a real folder picker, file picker, or download from the landing demo;
- load only the approved public logo library;
- keep the Python DJ-history bridge simulation and five public SoundCloud playback sets;
- keep the changing theme, preset, logo, and status variation on each visit;
- keep hover explanations in the quiet meeting-background area;
- leave both protected overlay files byte-for-byte unchanged.

## Non-negotiable constraints

Protected source files:

- `zoom_meeting_overlay_v2.html`
- `zoom_meeting_overlay (1).html`

Their current SHA-256 hashes become release gates:

- `zoom_meeting_overlay_v2.html`: `7d8a7ced9d1e14e25a7056843e377601afce21251038a551c0ba2a8a9715a402`
- `zoom_meeting_overlay (1).html`: `06685f8bb88c6908252d6f6884fd2527a46f9c3b1bcda7fdb3dda9374ffec1e6`

No phase may:

- add features or redesign the overlay;
- use real overlay localStorage as a temporary staging area;
- rely on removing sensitive UI after it has already loaded;
- treat a visual DOM filter as a privacy boundary;
- silently fall back to real browser capabilities when the demo adapter fails.

## Target architecture

Create a **landing-only generated runtime** from the protected v2 source without editing the protected file itself.

```text
protected v2 source (read-only)
        │
        ▼
landing demo build step
        ├── injects the demo adapter before overlay application code
        ├── installs memory-only storage
        ├── disables IndexedDB and filesystem capabilities
        ├── installs safe simulated control handlers
        ├── uses the public logo allowlist
        └── adds lazy image loading to the generated copy
        │
        ▼
generated landing-overlay-demo.html
        │
        ▼
index.html iframe, same-origin and still inspectable by landing-3d.js
```

The generated file is disposable output, not a second source of truth. It must be regenerated from the protected hash and must never be edited manually.

## Implementation checkpoint — 2026-07-19

Package A's implementation is complete:

- both protected source hashes are enforced and still pass;
- `dist/landing-overlay-demo.html` is generated from the protected v2 source;
- memory-only localStorage, blocked IndexedDB, disabled native pickers, and an isolated BroadcastChannel are installed before overlay application code;
- startup fails closed if the pre-boot adapter cannot establish every required boundary;
- the landing iframe no longer deletes or restores real overlay storage;
- folder linking, logo selection, preset Import/Export, Reset, and Now Playing use landing-only simulations;
- the generated artifact excludes the forbidden logo entry and lazily decodes gallery images;
- sentinel isolation, generated-script syntax, public-logo existence, and local HTTP delivery checks pass.

Package A was accepted and closed after the user-run browser pass confirmed the simulated controls did not expose native pickers, permissions, or downloads. The only reported Now Playing presentation issue was corrected without changing either protected source.

## Package B implementation checkpoint — 2026-07-19

The public asset boundary is implemented:

- `landing-public-assets.json` is the single allowlist for all 12 public logos and landing entrypoints;
- the build creates a disposable `dist/public` artifact containing exactly the allowlisted files plus its generated integrity manifest;
- the original 57 MB `brands/` directory, protected HTML files, PSDs, internal documents, `.DS_Store` files, and private logo are excluded;
- public logo media is generated as landing-optimized WebP, preserving animation for GIF sources;
- the gallery uses 12 static WebP thumbnails totaling 35,778 bytes and does not scan a server directory listing;
- preset and default logo paths are normalized in the generated runtime, removing the known bare-path 404s;
- the measured worst-case local initial payload is 3,162,507 bytes against the 5,242,880-byte budget;
- an isolated HTTP smoke test returned 200 for public files and 404 for the private logo and protected source paths.

The remaining Package B acceptance item is a visual/network pass after reloading the landing page, confirming animated selected logos retain their intended appearance and no unexpected request appears in the browser network log.

## Phase 0 — Establish safety rails

### Work

1. Add one verification script that:
   - checks both protected hashes;
   - runs JavaScript syntax checks;
   - verifies all public allowlist assets exist;
   - fails if forbidden public assets or names enter the generated artifact.
2. Create explicit source/output directories or naming:
   - source: existing protected files and landing files;
   - generated: `dist/landing-overlay-demo.html` and public demo assets.
3. Ensure generated output is never used as the standalone OBS overlay.

### Acceptance gate

- A deliberate one-byte protected-file change makes verification fail.
- Normal generation leaves both protected hashes unchanged.
- The generated file can be deleted and recreated identically.

## Phase 1 — Replace the storage deletion strategy

### Work

1. Remove the delete-and-restore behavior from `configureLandingOverlayFrame()`.
2. Build a pre-boot demo adapter into the generated landing runtime.
3. Install an iframe-local Storage-compatible in-memory object before protected application code executes.
4. Start with an empty demo session on every full landing-page load.
5. Keep the landing variation index in the parent page under its existing landing-only key.
6. Make adapter startup fail closed:
   - if storage isolation cannot be installed, do not start the generated overlay application;
   - show a clear landing-demo unavailable state;
   - never continue with native localStorage.

### Acceptance gate

Seed every protected storage key with sentinel values, then:

- load the landing page;
- edit fields;
- Save, Update, Reset, Import, and Export;
- reload and close the landing page during startup;
- confirm every sentinel remains byte-for-byte unchanged.

No temporary `storage` removal events may be emitted to a standalone overlay tab.

## Phase 2 — Isolate IndexedDB, filesystem, and downloads

### Work

1. Prevent the generated landing runtime from opening the standalone `overlayFsHandlesV1` database.
2. Expose an empty landing-only IndexedDB adapter or a controlled unavailable response.
3. Disable native `showDirectoryPicker` and `showOpenFilePicker` before overlay initialization.
4. Install landing simulations before protected event handlers can act:
   - **Link brands folder:** mark the curated public library connected;
   - **Choose logo file:** select the next approved bundled logo;
   - **Import preset:** inject a prepared demo preset in memory;
   - **Export preset:** show a copyable preview without a download;
   - **Reset:** reset only the in-memory demo session.
5. If any capability adapter is unavailable, disable the affected control instead of exposing the native behavior.

### Acceptance gate

- A seeded standalone IndexedDB directory handle is never read by the landing runtime.
- Browser automation observes zero `filechooser`, folder-permission, and `download` events.
- Import and Export still produce believable visible outcomes.
- Closing or reloading the landing page removes all demo presets.

## Phase 3 — Create a real public asset boundary

### Work

1. Define a single public logo manifest containing only the 12 approved assets.
2. Exclude private/inappropriate assets, `.DS_Store`, PSD files, alternate overlay files, internal docs, and historical QA images from the public deployment artifact.
3. Generate lightweight thumbnails for the logo gallery.
4. Add `loading="lazy"` and asynchronous decoding to gallery images in the generated runtime.
5. Load full static/animated logo assets only after selection or when required by the visible overlay.
6. Stop scanning a web-server directory listing for public demo content.

### Suggested performance budgets

- Initial landing transfer excluding browser cache: under 5 MB.
- No full-size gallery GIF before the Content tab or logo selection requires it.
- No request for a non-allowlisted asset.
- No avoidable 404 from bare preset logo paths in the generated runtime.

### Acceptance gate

- The initial network log contains only allowlisted assets.
- The sensitive logo name and bytes do not exist anywhere in `dist/`.
- Direct navigation to a forbidden asset in the public artifact returns 404.
- The initial transfer stays within the agreed budget.

## Phase 4 — Harden demo behavior

### Work

1. Use five current public uploads from the DJ Karen from Finance SoundCloud profile.
2. Start SoundCloud playback only from the existing user-operated Now Playing switch; switching it off pauses playback.
3. Ensure all local `/nowplaying` requests in the generated demo return metadata for the active SoundCloud set without reaching the real local service.
4. Preserve the Data URL’s Python DJ-history bridge meaning while displaying `Demo feed connected` instead of exposing a localhost URL.
5. Preserve the real protected overlay poller unchanged.
6. Record the overlapping-poll defect as protected-file backlog; fix it only after explicit authorization to change the standalone overlay source.
7. Add expiry to success/error demo notices so they do not cover the interface indefinitely.
8. Remove the landing fallback settings-toggle workaround if the generated runtime and browser tests show it is no longer necessary; otherwise document the exact browser trigger.

### Acceptance gate

- Enabling Now Playing starts a real public SoundCloud set after the user gesture.
- Disabling it restores ordinary editable title/subtitle behavior.
- Disabling it pauses background audio.
- No request reaches port 8766 for track data during the demo.
- The protected source hashes remain unchanged.

## Phase 5 — Complete explanation accessibility

### Work

1. Preserve the current large centered explanation card.
2. Keep the card in the central quiet zone when Settings is closed.
3. Shift it left of the panel when Settings is open.
4. Give each explanation a stable tooltip ID.
5. Connect the active target with `aria-describedby`.
6. Support Enter and Space to pin/unpin explanations.
7. Expose pinned state programmatically and return focus predictably.
8. Clamp the card on all supported viewport sizes so it never overlaps the settings panel or exits the 1280 × 720 frame.

### Acceptance gate

- Automated bounding-box checks show zero overlap with an open settings panel.
- Pointer, keyboard, and focus interactions produce the same explanation content.
- Screen-reader inspection exposes the tooltip relationship.
- Reduced-motion mode removes unnecessary transitions.

## Phase 6 — Dependency and deployment hardening

### Work

1. Vendor the exact Three.js and CSS3DRenderer modules used by the landing page, or create a pinned local bundle.
2. Keep the existing static fallback for WebGL failure.
3. Add a deployment allowlist so only public landing files and curated assets ship.
4. Configure production headers appropriate for the final host:
   - Content Security Policy;
   - `X-Content-Type-Options: nosniff`;
   - a deliberate Referrer Policy;
   - Permissions Policy that does not grant camera, microphone, location, or filesystem capabilities;
   - sensible immutable caching for hashed assets and no-cache for HTML.
5. Add a small favicon or explicitly suppress the request.

### Acceptance gate

- The landing page runs without a CDN connection.
- The static fallback works with WebGL disabled.
- A deployment artifact inspection contains no private files.
- Header checks pass against the deployed preview.

## Phase 7 — Automated regression suite

### Required tests

#### Protected-file contract

- Hash verification for both protected HTML files.
- Generated runtime must identify the protected source hash it came from.

#### Isolation

- Seed standalone localStorage and IndexedDB.
- Exercise every landing control.
- Reload, close early, and reopen.
- Assert standalone state and handles never change.

#### Simulated capabilities

- Link folder without permission prompt.
- Choose logo without file chooser.
- Import without file chooser.
- Export without download.
- Reset without persistent mutation.

#### Public content

- Exactly 12 approved logo entries.
- No forbidden names or files.
- No directory-listing dependency.

#### Now Playing

- Five allowlisted public SoundCloud sets.
- User-initiated play and pause states.
- SoundCloud metadata, marquee, connected, and disabled states.

#### Interaction and accessibility

- Explanation placement with every settings tab.
- Keyboard focus and pin/unpin.
- Reduced motion.
- WebGL and forced fallback branches.

#### Performance

- Initial transfer budget.
- No eager full-size gallery GIFs.
- No console errors, failed asset requests, or unexpected network calls.

### Acceptance gate

All release-blocking tests pass in the primary Chromium path. Firefox/Safari limitations are documented and must fail closed rather than expose real capabilities.

## Phase 8 — Documentation and release

### Work

1. Update README sections for:
   - landing-only temporary behavior;
   - generated demo runtime;
   - public/private asset separation;
   - the correct local-server command and port conventions.
2. Remove private/inappropriate asset names from public documentation.
3. Replace stale QA screenshots with dated current captures.
4. Record viewport, browser, source hash, generated hash, and tested interaction state for each approved capture.
5. Produce a short release checklist and rollback instruction.

### Final release gate

Release only when:

- protected hashes pass;
- isolation tests pass;
- public artifact inspection passes;
- initial network budget passes;
- current visual/interaction QA passes;
- there are no console errors or unexpected capability prompts;
- the deployed preview behaves the same as the tested local build.

## Recommended execution order

1. Phase 0 — Safety rails
2. Phase 1 — localStorage isolation
3. Phase 2 — IndexedDB/files/download isolation
4. Phase 3 — public asset boundary and performance
5. Phase 7 — core isolation and network tests
6. Phase 4 — demo behavior hardening
7. Phase 5 — explanation accessibility
8. Phase 6 — dependency/deployment hardening
9. Phase 8 — documentation and release

Testing begins during Phase 0 and grows with every phase; Phase 7 is where the full matrix becomes a release gate.

## Work packages

### Package A — Safety and isolation

Phases 0–2. This is the release blocker and must be completed first.

### Package B — Asset and performance boundary

Phase 3 plus its network tests.

### Package C — Interaction quality

Phases 4–5, after isolation is proven.

### Package D — Release engineering

Phases 6–8, including deployment validation and handoff evidence.

## First implementation task

Build the protected-hash verification and a minimal generated landing runtime that installs memory-only localStorage before the protected application script executes. Do not migrate the remaining simulations until the sentinel-state isolation test passes.
