## Overview

This change extends the top-right “pill” area of the Zoom meeting overlay with:

- New **Clock** mode that shows a live timestamp updated every second.
- New **Custom text** mode that displays user-defined text (editable in settings and via clicking the pill).
- Enhancements to **Dose** mode: adjust timer inline in the pill (digit entry) and reset on double click.

Target file for implementation: `zoom_meeting_overlay_v2.html` (and optionally the older `zoom_meeting_overlay (1).html` for parity).

## Current context (baseline)

The overlay currently renders the top-right area in two panes:

- `#mode-passcode-timer`: one pill (`#passcode-text`) used for passcode, “in the mix”, meeting timer, and dose timer.
- `#mode-meeting-id`: a cluster showing label + meeting-id pill.

Meeting timer has an existing “pill edit” mechanism (enabled only when settings panel is open) that accepts digit entry to set elapsed time.

Dose timer is persisted via `localStorage` key `overlayDoseDataV1` storing:

```json
{ "dir": "up" | "down", "t": <number ms> }
```

Where `t` is treated as:

- `up`: anchor start time in ms (elapsed = now - t)
- `down`: anchor end time in ms (remaining = t - now)

## User requirements

- Add a new right-pill mode:
  - **Clock mode**: live clock updating every second; format `YYYY-MM-DD HH:mm:ss` (example `2026-04-17 14:37:33`).
  - **Custom text mode**: free-form text display.
- Update dose mode:
  - Manual time adjust should be easy and done in the pill (not only in settings).
  - Double-click on the dose pill resets/restarts the dose timer.

## UX design

### Top-right mode selector

Add two new values to the top-right mode selector:

- `clock` (label “Clock”)
- `custom-text` (label “Text”)

These appear alongside existing modes (passcode / in-the-mix / meeting-timer / dose / meeting-id).

### Clock mode (top-right pill)

When `topRightMode === 'clock'`:

- The top-right pill displays the current local time in format `YYYY-MM-DD HH:mm:ss`.
- It updates every 1000 ms.
- Switching away from clock stops the clock interval.

### Custom text mode (top-right pill)

When `topRightMode === 'custom-text'`:

- The top-right pill displays `customText` exactly (no extra prefixes).
- The settings panel shows a **Custom text** input for editing `customText`.
- Clicking the pill triggers a `prompt()` allowing quick edits (chosen for robustness in OBS/CEF).
  - If user cancels prompt: no change.
  - If user confirms: text is saved to settings and re-rendered.

### Dose mode: inline time adjustment + reset

When `topRightMode === 'dose'`:

- **Single click** on the pill enters “dose edit” state and shows:
  - `SET DOSE: HH:MM:SS` with `_` placeholders until digits are entered.
- While editing:
  - Digits fill a 6-digit buffer (`hhmmss`).
  - `Backspace` deletes last digit.
  - `Esc` cancels edit and returns to the running timer.
  - `Enter` commits if buffer is complete (6 digits); buffer also auto-commits immediately on 6 digits.
- On commit, the displayed value becomes the running dose timer from that set time.
  - For `up`: set anchor `t = Date.now() - desiredMs`.
  - For `down`: set anchor `t = Date.now() + desiredMs`.
- **Double click** on the pill resets the dose timer:
  - Clears dose state and initializes new anchor:
    - `up`: start at 0
    - `down`: start at 60:00

## Data model / configuration changes

Extend config schema with:

- `topRightMode` allowed values: add `clock`, `custom-text`
- `customText: string` (default `''`)

Settings persistence:

- Continue storing settings in `overlaySettingsV1`.
- Dose anchor persists as today in `overlayDoseDataV1`, but may be rewritten when user adjusts time.

## Implementation notes

- Reuse the existing `#mode-passcode-timer` pill for the new modes.
- Add a new interval for the clock and ensure it is stopped when leaving clock mode.
- Add a new conditional row in settings for the custom text field, visible only in `custom-text` mode.
- Add pill event handlers:
  - `dblclick` for dose reset (only active in dose mode)
  - `click` for:
    - `custom-text`: prompt edit
    - `dose`: enter dose edit state
  - Keep meeting timer’s existing click-to-edit behavior (meeting timer editing remains gated behind settings panel open).

## Edge cases

- Avoid overlapping edit modes:
  - Entering dose edit cancels meeting timer edit state (and vice versa).
- Don’t hijack keyboard input when focus is inside a form element (keep same safety rule as meeting timer edit).
- If settings panel is closed while editing dose time, exit edit mode and return to normal rendering.

