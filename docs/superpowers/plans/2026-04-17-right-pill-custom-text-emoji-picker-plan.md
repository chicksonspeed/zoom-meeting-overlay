# Right-pill Custom Text Emoji Picker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a searchable emoji picker popover for the Top right “Custom text” input that inserts emojis at the caret and persists recents.

**Architecture:** Implement a lightweight, dependency-free picker in `zoom_meeting_overlay_v2.html` with a trigger button beside `#set-custom-text`, a positioned popover appended to `document.body`, curated emoji dataset + keyword search, and `localStorage`-backed recents.

**Tech Stack:** Single-file HTML/CSS/JS (no build), DOM event handling, `localStorage`.

---

## File structure

**Modify:**
- `zoom_meeting_overlay_v2.html`
  - Add CSS for picker button + popover
  - Add HTML for emoji trigger button (inside `#cond-row-custom-text .field-with-paste`)
  - Add JS: curated emoji dataset, rendering, search/filter, recents storage, insertion at caret, close behaviors

**Create:**
- None

## Task 1: Add UI elements (button + popover container)

**Files:**
- Modify: `zoom_meeting_overlay_v2.html` (settings panel HTML + CSS)

- [ ] **Step 1: Add emoji trigger button next to `#set-custom-text`**
  - Add a `button` (type=button) inside the same `.field-with-paste` wrapper as the input.
  - Use `aria-label="Open emoji picker"`; add `aria-expanded="false"`; add `aria-controls="<popover-id>"`.

- [ ] **Step 2: Add CSS for the emoji button and popover**
  - Ensure the input has enough right padding for both paste + emoji buttons.
  - Style popover to match existing settings theme (dark translucent, subtle border, rounded).
  - Add compact grid buttons with hover and focus-visible states.

- [ ] **Step 3: Manual check**
  - Open `zoom_meeting_overlay_v2.html` locally (or in OBS) and confirm the emoji button shows only when `Custom text` row is visible.

## Task 2: Add emoji dataset + rendering

**Files:**
- Modify: `zoom_meeting_overlay_v2.html` (script section)

- [ ] **Step 1: Add curated emoji dataset**

```js
const EMOJI_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'smileys', label: 'Smileys' },
  { id: 'gestures', label: 'Gestures' },
  { id: 'symbols', label: 'Symbols' },
  { id: 'people', label: 'People' },
  { id: 'objects', label: 'Objects' },
  { id: 'nature', label: 'Nature' },
  { id: 'food', label: 'Food' },
  { id: 'travel', label: 'Travel' },
];

const EMOJI_DATA = [
  { e: '😀', name: 'grinning face', kw: ['grin', 'smile'], cat: 'smileys' },
  { e: '😂', name: 'face with tears of joy', kw: ['lol', 'funny'], cat: 'smileys' },
  // ... (curated list)
  { e: '🔥', name: 'fire', kw: ['lit', 'hot'], cat: 'symbols' },
  { e: '✅', name: 'check mark button', kw: ['check', 'done', 'yes'], cat: 'symbols' },
];
```

- [ ] **Step 2: Create popover DOM and render functions**
  - `ensureEmojiPopover()` creates DOM once and appends to `body`.
  - Render:
    - recents row
    - search input
    - category chips
    - emoji grid

- [ ] **Step 3: Add basic console “tests” (TDD-lite)**
  - Add a function that asserts filtering works on known terms:

```js
function runEmojiPickerTests() {
  console.assert(filterEmojis({ query: 'fire', category: 'all' }).some(x => x.e === '🔥'), 'search should find 🔥');
  console.assert(filterEmojis({ query: '', category: 'symbols' }).every(x => x.cat === 'symbols'), 'category filter should restrict to symbols');
}
```

- [ ] **Step 4: Manual check**
  - Open picker, confirm grid renders and search narrows results.

## Task 3: Insert-at-caret + recents persistence

**Files:**
- Modify: `zoom_meeting_overlay_v2.html`

- [ ] **Step 1: Implement robust insertion into `#set-custom-text`**
  - Reuse/align with existing `insertTextAtSelection()` helper:
    - Replace selection if present
    - Insert at caret otherwise
    - Dispatch `input` event

- [ ] **Step 2: Implement recents storage**

```js
const EMOJI_RECENTS_KEY = 'overlayEmojiRecentsV1';

function loadEmojiRecents() { /* parse JSON array of strings */ }
function saveEmojiRecents(list) { /* stringify */ }
function pushEmojiRecent(emoji) { /* de-dupe, cap 20 */ }
```

- [ ] **Step 3: Manual check**
  - Pick an emoji, refresh page, confirm it appears in Recents.

## Task 4: Close behavior + focus management + positioning

**Files:**
- Modify: `zoom_meeting_overlay_v2.html`

- [ ] **Step 1: Open/close interactions**
  - Toggle on trigger click.
  - Close on:
    - outside click (pointerdown capture)
    - Escape (keydown when popover open)
    - emoji selection

- [ ] **Step 2: Focus rules**
  - On open: focus search input.
  - On select/close: restore focus to `#set-custom-text` and keep caret after insertion.

- [ ] **Step 3: Positioning**
  - Anchor to the `.field-with-paste` or the emoji button rect using `getBoundingClientRect()`.
  - Compute `top/left` and constrain within viewport (simple clamp).

- [ ] **Step 4: Manual check**
  - Confirm popover isn’t clipped by the settings panel scroll area.

## Task 5: Styling polish and regression checks

**Files:**
- Modify: `zoom_meeting_overlay_v2.html`

- [ ] **Step 1: Visual polish**
  - Make chips scroll/flow nicely.
  - Add “no results” state.
  - Ensure button sizing matches other inline buttons.

- [ ] **Step 2: Regression checks**
  - Paste icon still works for custom text.
  - Existing paste handling in settings panel still works.
  - Top-right pill updates live when custom text changes.

## Manual test plan (final)

- Switch top-right mode to **Custom text**.
- Type `Hello world`, put caret in middle, insert emoji; verify insertion at caret.
- Select a word, insert emoji; verify selection is replaced.
- Search “fire” → click 🔥.
- Click outside / press Escape closes picker.
- Refresh and confirm recents.

