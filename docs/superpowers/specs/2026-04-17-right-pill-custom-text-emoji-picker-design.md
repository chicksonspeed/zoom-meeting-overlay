## Goal

Add an **emoji picker** for the **Top right / status → Custom text** mode (the right pill) in `zoom_meeting_overlay_v2.html`, so the user can insert emojis into the custom text string quickly and reliably (including in OBS Browser Source / CEF).

## Scope

- Add a small **😊 button** next to the existing `Custom text` input (`#set-custom-text`).
- Clicking the button opens a **popover emoji picker** with:
  - **Search** input (filter by name/keywords)
  - **Category chips** (quick filters)
  - **Emoji grid** (click to insert)
  - **Recents row** (persisted)
- On emoji click: insert at **current caret position** in `#set-custom-text`, update config live as today.
- Close behavior: **Esc**, click outside, and after selecting an emoji.

Out of scope:

- Any third-party libraries or CDNs.
- Full Unicode emoji catalog coverage. The picker ships with a curated set suitable for overlays.

## UX / Interaction Details

### Placement

In the settings panel:

- Section: **Top right / status**
- Row: `#cond-row-custom-text`
- Field container: `.field-with-paste` currently contains the input and the "paste via prompt" icon button.
- Add a new icon button (😊) aligned similarly to the paste button, without breaking the existing layout.

### Opening & closing

- Clicking the 😊 button toggles the popover.
- When opened:
  - Focus moves to the picker’s search input.
  - The popover is positioned relative to the `Custom text` field (anchored below; flip if needed).
- Close popover when:
  - User presses **Escape**
  - User clicks outside the popover and outside the trigger button
  - User selects an emoji

### Insertion behavior

- Emoji insertion is performed into `#set-custom-text` at its current selection range:
  - If user has a selection, replace selection with emoji.
  - Otherwise insert at caret.
- After insertion:
  - Dispatch an `input` event so existing `applyFromForm()` pipeline updates live.
  - Restore focus to `#set-custom-text` and place caret after inserted emoji.

### Search & categories

- Search is case-insensitive and matches:
  - emoji name
  - keywords array (aliases)
- Category chips filter the emoji list:
  - Example categories: `Smileys`, `Gestures`, `Symbols`, `People`, `Objects`, `Nature`, `Food`, `Travel`
  - “All” chip resets category filtering.
- Search overrides category (i.e., if search has text, filter by search within the selected category, or ignore category—implementation choice; see below).

### Recents

- Persist recent emojis in `localStorage` under a versioned key, e.g. `overlayEmojiRecentsV1`.
- Maintain a de-duplicated list of up to ~20 emojis, most recent first.
- Recents are displayed at the top of the popover (if present) and are clickable.

## Data / Implementation Strategy

### Emoji dataset

- Hardcode a curated dataset in JS:
  - Each entry: `{ emoji: "🔥", name: "fire", keywords: ["hot", "lit"], category: "Symbols" }`
- Keep dataset size moderate (performance + maintainability).

### DOM structure (high level)

- A trigger button adjacent to `#set-custom-text` inside `.field-with-paste`.
- A popover element appended either:
  - inside the same row container (`#cond-row-custom-text`), or
  - at end of `body` and positioned using `getBoundingClientRect()` (recommended for overflow/clipping safety).

### Accessibility & keyboard

- Trigger button:
  - `type="button"`
  - `aria-label="Open emoji picker"`
  - `aria-expanded` toggled
  - `aria-controls` references popover id
- Popover:
  - `role="dialog"` or `role="menu"` (dialog is acceptable for a picker)
  - Search input gets focus on open
  - Escape key closes

## Error handling / Edge cases

- If `#set-custom-text` is missing, the picker does not render.
- Insertion should still work even if `selectionStart`/`selectionEnd` are unavailable (fallback to append).
- Ensure popover does not steal paste handling or break existing paste icon behavior.

## Visual style

- Match settings panel aesthetic:
  - dark translucent background, subtle border, rounded corners
  - hover states consistent with `.settings-btn`
  - grid buttons: compact, high click target, visible focus outline

## Testing checklist (manual)

- Switch top-right mode to **Custom text**, type in field, open picker, insert emoji at:
  - end, middle, and replacing selected text
- Search “fire” returns 🔥 (or equivalent), clicking inserts and closes.
- Category filtering works.
- Recents persists after refresh.
- Close behavior: Escape, outside click, select emoji.
- Confirm `applyFromForm()` updates top-right pill immediately.

## Notes

- This project folder is not a git repo; this spec is written to disk but not committed here.

