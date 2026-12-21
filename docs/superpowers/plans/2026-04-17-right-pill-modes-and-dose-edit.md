# Right Pill Modes + Dose Inline Edit Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add `clock` and `custom-text` modes to the top-right pill, and improve `dose` mode with inline `hhmmss` adjustment and double-click reset.

**Architecture:** Extend the existing `topRightMode` state machine in `applyConfig()` to start/stop new clock/dose edit behaviors while continuing to reuse the existing `#mode-passcode-timer` pill. Persist new `customText` via existing `overlaySettingsV1` and reuse existing `overlayDoseDataV1` anchor semantics.

**Tech Stack:** Single-file HTML/CSS/JS (`zoom_meeting_overlay_v2.html`), DOM events, `localStorage`.

---

## File structure / touch points

**Modify:**
- `zoom_meeting_overlay_v2.html`
  - HTML: add settings mode buttons + conditional custom-text field.
  - JS: extend config normalization, rendering, settings bindings, and pill interactions.

**Create:**
- None (implementation is in the existing HTML file).

## Task 1: Extend config schema + settings UI for new modes

**Files:**
- Modify: `zoom_meeting_overlay_v2.html`

- [ ] **Step 1: Add new `topRightMode` options in settings UI**
  - Add `<option value="clock">clock</option>`
  - Add `<option value="custom-text">custom text</option>`
  - Add segment buttons with `data-value="clock"` and `data-value="custom-text"`.

- [ ] **Step 2: Add a new settings row for custom text**
  - HTML: new row `id="cond-row-custom-text"` with `<input id="set-custom-text" type="text" />`
  - Visibility: shown only when `topRightMode === 'custom-text'`.

- [ ] **Step 3: Extend config normalization + defaults**
  - Allow `clock` + `custom-text` in `allowedTopRightModes`.
  - Add `customText` string field with default `''`.

## Task 2: Implement right pill rendering for clock + custom-text

**Files:**
- Modify: `zoom_meeting_overlay_v2.html`

- [ ] **Step 1: Add clock formatting helper**
  - Format: `YYYY-MM-DD HH:mm:ss` in local time.

- [ ] **Step 2: Add a clock interval lifecycle**
  - `startClock(targetEl)` (ticks every 1000ms)
  - `stopClock()`
  - Ensure it stops when leaving clock mode.

- [ ] **Step 3: Update `applyConfig()` switch**
  - When mode is `clock`: stop dose+meeting timers, stop edit states, start clock.
  - When mode is `custom-text`: stop timers/clock, set text to `customText`.

## Task 3: Dose mode inline adjust + dblclick reset

**Files:**
- Modify: `zoom_meeting_overlay_v2.html`

- [ ] **Step 1: Add dose edit state**
  - `doseEditBuffer`, `isDoseEditing`
  - `beginDoseEdit()`, `endDoseEdit()`, `renderDoseEdit(targetEl)`, `tryCommitDoseEdit(dir)`

- [ ] **Step 2: Commit logic**
  - Parse `hhmmss` to seconds; convert to ms.
  - If `dir === 'up'`: setDoseData(dir, Date.now() - desiredMs)
  - If `dir === 'down'`: setDoseData(dir, Date.now() + desiredMs)

- [ ] **Step 3: Keyboard handling**
  - Mirror meeting timer edit rules:
    - Ignore when focus is in inputs/selects/textareas.
    - `Esc` cancels; `Backspace` deletes; digits fill up to 6; `Enter` commits when complete.

- [ ] **Step 4: Click and double-click handlers**
  - In dose mode:
    - `click` enters dose edit (and stops dose timer while editing).
    - `dblclick` resets: `clearDoseData(); initDoseAnchor(currentDoseDir); applyFromForm();`
  - Ensure dblclick doesn’t accidentally leave UI in edit state.

## Task 4: Settings binding + persistence wiring

**Files:**
- Modify: `zoom_meeting_overlay_v2.html`

- [ ] **Step 1: Add `set-custom-text` to bindSettingsPanel()**
  - Include in element lookup / null guard.
  - Add to `readForm()` and `writeForm()`.
  - Add to input listeners list so changes apply live.

## Task 5: Smoke verification

**Files:**
- Modify: `zoom_meeting_overlay_v2.html` (only if fixes needed)

- [ ] **Step 1: Open `zoom_meeting_overlay_v2.html` and sanity check**
  - Switch to Clock mode → verify updates each second and format.
  - Switch to Text mode → edit in settings and via pill click prompt.
  - Switch to Dose → click to edit time, verify commit changes running timer.
  - Dose double-click → verify reset.
  - Ensure Meeting Timer editing still works as before.

