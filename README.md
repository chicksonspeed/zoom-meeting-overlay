# Zoom Meeting Overlay (v2)

Zoom Meeting Overlay gives hosts, DJs, performers, and stream producers a polished Zoom-style frame for OBS. It turns a plain Browser Source into a branded live overlay with animated logos, custom text, timers, presets, and optional Now Playing metadata.

The main file is `zoom_meeting_overlay_v2.html`. The overlay is a single HTML file with embedded CSS and JavaScript. There is no build step.

## Customer Summary

This overlay is built for people who want a strong visual identity on stream without editing code or managing a full app. Open one local HTML file, add it to OBS as a Browser Source, and customize the overlay from the built-in settings panel.

Main features:

- Branded title, subtitle, rotating top-left pill, website icon, logo, colors, and themes
- Top-right status pill for passcode, meeting ID, meeting timer, dose timer, clock, or custom text
- Built-in presets plus saved customer presets with import and export
- Logo gallery with bundled static and animated assets
- Custom `brands/` folder for customer logos
- Emoji picker and emoji gradient option for custom status text
- Optional Now Playing mode for DJ/title metadata
- URL overrides for OBS scenes
- Local persistence, reset controls, and OBS-friendly paste helpers

What makes it stand out:

- **One-file setup**: no build process, app install, or package manager required.
- **Controls inside the overlay**: customers can change the look, status pill, timers, presets, and logos from the same page they use in OBS.
- **Logo workflow built in**: customers can link a `brands/` folder, copy logos into it, rename gallery labels, reorder logos, and switch assets fast.
- **Live-show friendly status tools**: meeting timer, dose timer, clock, meeting ID, passcode, and custom text cover common stream and event use cases.
- **DJ-ready metadata**: Now Playing can poll a local JSON endpoint and update the title/subtitle during a set.
- **OBS rough edges handled**: paste buttons, local saved settings, reset actions, localhost support, and scene URL overrides make setup less fragile.

Why it is easier to use:

Most OBS overlays make customers edit files, hunt through CSS, or manage multiple tools. This overlay keeps the common controls in one settings panel. Customers can start from a preset, pick a logo, change the status pill, reset timers, and save their own version in minutes.

## Technical Reference

## Runtime Model

- `zoom_meeting_overlay_v2.html` is the standalone live 1280 × 720 overlay. It contains the overlay markup, CSS, defaults, preset definitions, settings UI, and runtime logic, with no landing-page or Three.js code.
- `index.html` is a separate landing page. It embeds the live overlay in a same-origin iframe so the original overlay remains independently usable and interactive.
- `landing.css` and `landing-3d.js` belong only to the landing page. They render the wireframe chamber, camera movement, fallback artwork, cursor-proximity zoom, and the embedded overlay's landing-only background treatment.
- Three.js is loaded only by `index.html`; opening the overlay file directly never creates the 3D environment.
- Static image and GIF assets live in `brands/` and next to the HTML file.
- The overlay stores settings in browser storage, scoped to the page origin.
- A local server is recommended because browser file permissions and folder linking work best from `http://localhost`.
- Chromium-based browsers give the best setup experience because they support the File System Access APIs used by the logo workflow.

## 3D Landing Experience

Open the separate landing-page URL to enter the presentation experience:

```text
http://localhost:8000/
```

The live overlay is the back wall of a real-time wireframe chamber on a true black background. When embedded here, its normally transparent canvas receives a nearly black radial field with subtle 24-second ambient drift and a restrained tint from the active overlay theme. The standalone overlay file is not changed. The floor, ceiling, and side-wall geometry extend directly from its 16:9 edges. Grid lines, particles, reflections, frame glow, and HUD accents follow the active overlay theme, including custom and solid hue settings.

Move the cursor toward the live overlay for a restrained push-in. The camera moves only a little closer and always keeps the surrounding chamber visible. Move the cursor back toward the outer room to return to the settled view. No button or page reload is involved, and settings, timers, animated logos, presets, and Now Playing data remain live throughout.

If WebGL or the Three.js module cannot load, the page falls back to the supplied static wireframe-room artwork while keeping the real overlay interactive. Reduced-motion preferences skip the cinematic entrance and all ambient drift.

## Quick Start

Open directly for the basic overlay:

- Double-click `zoom_meeting_overlay_v2.html`.

On macOS, the easiest OBS-safe option is to double-click `Start ZMO for OBS.command`, keep its Terminal window open, and paste the short `http://localhost:8000/obs-sticker.html` URL it displays into an OBS Browser Source.

Recommended for the full 3D landing experience, OBS, and logo-copy features:

```bash
cd "/path/to/zoom-meeting-overlay"
python3 -m http.server 8000
```

Windows PowerShell:

```powershell
cd "C:\path\to\zoom-meeting-overlay"
py -m http.server 8000
```

Then open either page:

- Landing experience: `http://localhost:8000/`
- Standalone overlay: `http://localhost:8000/zoom_meeting_overlay_v2.html`

Using `localhost` matters because the logo-copy and `brands/` linking workflow depends on browser File System Access APIs, which require a secure context.

## OBS Setup

1. Add a **Browser Source**.
2. Set the URL to the standalone overlay: `http://localhost:8000/zoom_meeting_overlay_v2.html`.
3. Set width to `1280` and height to `720`.
4. Optional: enable **Refresh browser when scene becomes active** if you want OBS to reload the overlay on scene switch.
5. Optional: enable **Shutdown source when not visible** if you want timers to stop while hidden. Behavior varies by OBS version and browser-source settings.

The standalone overlay does not create a WebGL canvas, load Three.js, run camera animation, or show landing-page controls. Those features exist only in `index.html`, `landing.css`, and `landing-3d.js`.

For setup tasks that use file pickers, clipboard access, or `brands/` permissions, open the same localhost URL in a normal desktop browser first, configure it there, then use the same URL in OBS.

## Settings Panel

Open the settings panel with the small on-screen toggle. The current UI is tabbed:

- **Look**: theme, custom hue sliders, solid hue slider, and overlay text color
- **Content**: website, rotating pill sequence and timing, website icon, title, subtitle, logo path, logo stroke, logo picker, `brands/` linking, and logo gallery
- **Status**: top-right mode, passcode, meeting ID, custom text, emoji picker, timers, and dose timer controls
- **Audio**: Now Playing auto-update settings
- **Presets**: built-in presets plus saved custom presets, update, import, and export

Settings are saved per browser origin. `http://localhost:8000` and `http://localhost:9000` have separate saved state.

## Config Fields

Defaults live in `CONFIG` inside `zoom_meeting_overlay_v2.html`.

| Field | Type / values | Purpose |
| --- | --- | --- |
| `passcode` | string | Text shown when `topRightMode` is `passcode` |
| `website` | string | Text shown in the website line |
| `topLeftSequence` | multiline string | Top-left rotation, one `website`, `meeting-id`, or `message: …` item per line |
| `topLeftInterval` | number, 2 to 60 | Seconds each top-left item remains visible |
| `promoEnabled` | boolean | Shows the optional perimeter promo in the Sticker theme |
| `promoLine1` | string | Small uppercase promo heading |
| `promoLine2` | string | Larger promo link or callout |
| `websiteIcon` | `auto`, `globe`, `anchor`, `soundcloud`, `dot` | Icon shown next to the website |
| `title` | string | Main title text |
| `subtitle` | string | Subtitle text |
| `logo` | string path | Logo path, such as `brands/karen.png` |
| `logoStrokeEnabled` | boolean | Toggles the visible outline around the logo |
| `theme` | `acid`, `corporate`, `neon-raver`, `sticker`, `blackout`, `magenta`, `halloween`, `spooktober`, `vip-room`, `winter`, `spring`, `methmas`, `custom`, `solid` | Visual theme |
| `textColor` | `theme`, `white`, `acid`, `corporate`, `neon`, `magenta` | Text color treatment |
| `hue1` ... `hue4` | number, 0 to 360 | Custom gradient hue stops |
| `hueSolid` | number, 0 to 360 | Solid theme hue |
| `topRightMode` | `passcode`, `meeting-timer`, `dose`, `meeting-id`, `clock`, `custom-text` | Top-right status pill mode |
| `doseTimerMode` | `up`, `down` | Dose timer direction |
| `meetingId` | string | Meeting ID display text |
| `customText` | string | Custom top-right pill text |
| `customTextEmojiGradient` | boolean | Makes emojis follow the custom-text gradient |
| `nowPlayingEnabled` | boolean | Enables title/subtitle auto-update |
| `nowPlayingUrl` | URL string | JSON endpoint for Now Playing data |
| `nowPlayingTitleTemplate` | template string | Title template, default `#title — #artist` |
| `nowPlayingSubtitleTemplate` | template string | Subtitle template, default `PLAYING NOW:` |

Validation and normalization happen in `normalizeConfig()`. Unsupported themes, modes, icon values, or text-color values fall back to safe defaults. Hue values are clamped from 0 to 360. Boolean strings such as `true`, `false`, `1`, `0`, `yes`, `no`, `on`, and `off` are accepted.

## URL Overrides

You can override selected config fields from the URL, which is useful for OBS scenes:

```text
http://localhost:8000/zoom_meeting_overlay_v2.html?preset=ballroom&mode=passcode
```

Supported query parameters:

- `preset`
- `theme`
- `title`
- `subtitle`
- `website`
- `topLeftSequence`
- `topLeftInterval`
- `promoEnabled`
- `promoLine1`
- `promoLine2`
- `logo`
- `passcode`
- `meetingId`
- `customText`
- `topRightMode`
- `mode` as an alias for `topRightMode`
- `doseTimerMode`
- `logoStrokeEnabled`
- `hue1`
- `hue2`
- `hue3`
- `hue4`
- `hueSolid`

URL overrides are applied on page load over the default config and selected built-in preset. Existing saved settings in `localStorage["overlaySettingsV1"]` can take precedence when the settings panel initializes, so use **Reset all** or clear site data if you want scene URLs to control the overlay reliably. URL overrides do not edit saved custom presets directly.

## Presets

Built-in preset buttons:

- Ballroom
- PЯIMΞ
- VIP
- Karen
- hauzbeats
- getlitter
- slamazon
- Ballroom

Custom presets:

- **Save new** stores the current settings as a named custom preset.
- **Update** saves changes back to the currently selected custom preset.
- Saved custom presets can be deleted from the saved preset list.
- Export downloads or shows JSON for the active custom preset, or all custom presets if none is active.
- Import accepts a JSON array of preset objects shaped like `{ "id": "...", "label": "...", "config": { ... } }`.

Custom presets are stored in `localStorage["overlayCustomPresetsV1"]`.

## Timers And Status Pill

The top-right pill is controlled by `topRightMode`.

| Mode | Output |
| --- | --- |
| `passcode` | Configured passcode |
| `meeting-id` | Meeting ID, formatted from digits when possible |
| `meeting-timer` | `MEETING: HH:MM:SS` |
| `dose` | `DOSE: HH:MM:SS` |
| `clock` | `YYYY-MM-DD HH:MM:SS AM/PM` |
| `custom-text` | Custom text pill |

Meeting timer:

- Set mode to `meeting-timer`.
- Open the settings panel, then click the top-right pill to edit.
- Type 6 digits as `HHMMSS`.
- `Backspace` deletes, `Enter` commits, and `Escape` cancels.
- You can also set **Timer start** in the Status tab.
- The timer reset button only resets the meeting timer.

Dose timer:

- Set mode to `dose`.
- Choose **Count up** or **Count down**.
- Count down starts from 60 minutes by default.
- Click the top-right pill to edit the displayed dose time.
- Type 6 digits as `HHMMSS`; `Backspace`, `Enter`, and `Escape` work the same as the meeting timer.
- Use **Set time** in the Status tab for `MM:SS` or `H:MM:SS`.
- Double-click the top-right pill to clear and reinitialize the dose timer.
- The dose reset button restarts the dose timer using the selected direction.
- Dose timer state is shared across open copies of the overlay through `localStorage` and `BroadcastChannel` when available.
- In the Sticker theme the same timer is presented as a warning-label readout: `DOSE // HH:MM:SS`.

## Sticker Theme

Sticker is an additional high-contrast theme with a near-black base, neon die-cut borders, white inner keylines, restrained glow, and subtle chrome shimmer. It keeps the center of the 1280 × 720 canvas unobstructed and applies its styling to the existing top-left status, top-right status or timer, bottom-left brand badge, settings panel, and controls.

Reusable scoped component classes are available for compatible overlay elements: `sticker-badge`, `sticker-label`, `sticker-button`, `sticker-panel`, and `sticker-promo`. They only acquire the Sticker treatment while `body.sticker` is active.

The Content tab includes an optional perimeter promo sticker with two editable lines. It is only rendered when Sticker is active and automatically gets out of the way while the settings panel is open.

Custom text:

- Set mode to `custom-text`.
- Edit text in the Status tab or click the top-right pill to use a prompt.
- Use the emoji picker button next to the custom text field for curated emoji categories and recent emoji.
- Toggle **Emoji gradient** if you want emojis to inherit the pill gradient instead of rendering in normal emoji colors.

## Logos And `brands/`

The overlay can use image paths next to the HTML file, bundled logos, or images copied into `brands/`.

Bundled logo gallery entries:

- Karen: `brands/karen.png`
- Ballroom: `brands/Ballroom.png`
- Ballroom 3D: `brands/ballroom_3d.gif`
- Ballroom 3D pink: `brands/ballroom_3d-pink.gif`
- PRIME: `brands/prime.gif`
- VIP: `brands/vip.gif`
- HAUZ: `brands/HAUZ_SPIN.gif`
- getlitter: `brands/getlitter.png`
- staylit: `brands/staylit.png`
- IF YOU STAY LIT: `brands/IF_YOU_STAY_LIT.gif`
- MXXX: `brands/MXXX.png`
- nuke: `brands/nuke.png`
- CUM_BUCKET: `brands/CUM_BUCKET.gif`

Additional image assets in `brands/` are also shown when the folder is linked and permission is granted.

Ways to set a logo:

- Type a logo filename/path into the Logo field, for example `brands/karen.png` or `brands/my_logo.png`.
- Click the folder button next to Logo.
- Click an item in the logo gallery.
- Link the `brands/` folder and pick/copy custom images into it.

`brands/` workflow:

- Click **Link brands folder** and select the local `brands/` directory.
- When permission is granted, the logo gallery shows bundled logos plus image files from `brands/`.
- The logo picker can copy selected images into `brands/` and set the logo path to `brands/<filename>`.
- **Refresh** rescans the gallery.
- **Edit** lets you rename gallery display labels and drag logos to reorder them.

Supported logo file extensions for folder scanning are `.png`, `.jpg`, `.jpeg`, `.gif`, `.webp`, and `.svg`.

If the page is opened as `file://`, or if the browser does not support File System Access APIs, the normal file picker can still set a file name, but automatic copy into `brands/` may not be available.

## Now Playing

The Audio tab can auto-update the overlay title and subtitle from a local JSON endpoint, intended for a Djay Pro / now-playing helper workflow.

Defaults:

- `nowPlayingUrl`: `http://localhost:8766/nowplaying`
- `nowPlayingTitleTemplate`: `#title — #artist`
- `nowPlayingSubtitleTemplate`: `PLAYING NOW:`

Behavior:

- The large title shows track and artist together; the subtitle shows an editable tagline such as `PLAYING NOW:` or `IN THE MIX:`. Saved settings using the original `#title` / `#artist` defaults are upgraded automatically; custom templates are preserved.
- When enabled, the overlay polls the URL every second.
- Fetch requests time out after 4 seconds.
- The endpoint must return JSON.
- Common title fields are recognized: `title`, `song`, `trackTitle`, `track_title`, `name`, `songTitle`.
- Common artist fields are recognized: `artist`, `artistName`, `artist_name`, `performer`, `dj`.
- Templates can reference fields with `#field` or `{field}`, for example `#artist - #title`.
- Legacy local URLs on port `8765` are normalized to port `8766`.
- If the endpoint is on a different port or origin, the helper server may need to allow browser fetches from the overlay page.

The Audio tab shows connection status while polling.

Example JSON:

```json
{
  "title": "Track Name",
  "artist": "Artist Name"
}
```

## Browser APIs Used

- `localStorage`: overlay config, timers, custom presets, tab selection, logo gallery metadata, emoji recents
- `IndexedDB`: stored File System Access handle for the linked `brands/` directory
- `BroadcastChannel`: cross-tab dose timer reset/update sync when available
- `showDirectoryPicker`: links the `brands/` folder
- `showOpenFilePicker`: picks a logo and copies it into `brands/`
- `navigator.clipboard`: paste support fallback for OBS/CEF where available
- `fetch`: Now Playing JSON polling

## Persistence

The overlay stores state locally in the browser:

| Storage | Key / database | Purpose |
| --- | --- | --- |
| `localStorage` | `overlaySettingsV1` | Normalized overlay config |
| `localStorage` | `overlayMeetingStartMsV1` | Meeting timer start timestamp |
| `localStorage` | `overlayDoseDataV1` | Dose timer anchor/data |
| `localStorage` | `overlayCustomPresetsV1` | Saved custom presets |
| `localStorage` | `zmo-settings-tab` | Last active settings tab |
| `localStorage` | `overlayLogoGalleryMetaV1` | Logo gallery display names and order |
| `localStorage` | `overlayEmojiRecentsV1` | Recent emoji for the custom text picker |
| IndexedDB | `overlayFsHandlesV1` | Stored handle for the linked `brands/` directory |

**Reset all** clears the main config, meeting timer, dose timer, and logo gallery metadata, then writes defaults back. It does not delete saved custom presets or the stored `brands/` directory handle.

## File Structure

- `zoom_meeting_overlay_v2.html`: main overlay
- `zoom_meeting_overlay (1).html`: older/alternate version
- `brands/`: bundled and custom logo storage
- `docs/`: design/source material
- `*.png` / `*.gif`: image and animation assets used by presets and gallery entries

## Troubleshooting

Settings feel stuck:

- Use **Reset all** in the settings panel.
- Or clear site data for the exact origin you are using, such as `http://localhost:8000`.

Can't link `brands/`:

- Use `http://localhost:...`, not a plain `file://` URL.
- Try linking in Chrome or another Chromium browser first.
- If permission was denied, click **Link brands folder** again and allow read/write access.
- OBS embedded browser support can vary, so configure the folder in a normal browser when possible.

Paste does not work in OBS:

- Use the small paste buttons next to fields. They fall back to a prompt.
- The overlay also includes extra paste handling for Cmd/Ctrl+V because some OBS/CEF builds do not expose clipboard data normally.

Now Playing cannot connect:

- Confirm the helper server is running at the configured `nowPlayingUrl`.
- Confirm the URL returns JSON.
- If the helper is on another port, make sure it allows the browser to fetch it.

Scene URL overrides are ignored:

- Clear `overlaySettingsV1` or use **Reset all**. Saved settings can override query parameters after the settings panel initializes.

## Seasonal Themes

Choose Halloween, Spooktober, Winter, or Spring under **Look → Theme**. Halloween uses molten orange and purple; Spooktober uses the VIP reference's ultraviolet, hot magenta, and chrome palette. Winter uses icy blue and lilac, and Spring uses soft green and blossom pink. Each includes small decorative corner artwork while retaining a transparent meeting canvas. Text color overrides remain available, and reduced-motion settings disable seasonal text animation.

The **Trick N Tweak** built-in preset applies the Spooktober look to THE VIP ROOM, retaining the VIP logo and website. Theme selection alone preserves your own title, logo, timers, and status text. Seasonal themes save, export, and import through the existing settings and preset controls. The landing room follows each seasonal palette.

For OBS, append `?theme=spooktober` or `?theme=halloween` to the standalone overlay URL; use `?preset=spooktober` for the complete VIP treatment. Themes are manually selected and never switch automatically by date.

### Full Spooktober campaign treatment

Halloween and Spooktober include embedded Tektur Black display typography, a chrome Trick N Tweak wordmark, violet and magenta perimeter light rails, a possessed disco-ball illustration, bats, orange accents, and a matching dark settings panel. The font is embedded in the single-file overlay for offline OBS use; its SIL Open Font License is in `docs/Tektur-OFL.txt`. Status readouts retain clear sans-serif typography. The campaign signoff hides when the brand card is moved to the lower right or center; reduced-motion preferences stop the light-rail animation.

The updated Spooktober artwork follows the supplied chrome pumpkin, electric bat, and violet cobweb image references. Chrome serif lettering preserves the VIP identity while orange and violet neon campaign lettering adds small drip details. Transparent raster decorations are embedded into the standalone HTML; the original generated perimeter asset is retained at `assets/seasonal/spooktober-perimeter.png`. The decorations are fitted into the top 92px and bottom 106px, leaving the middle of the meeting unobstructed.


### The 25 Days of Methmas

Choose **Methmas** under **Look → Theme**, or the **Methmas** button under **Presets** for the full promo (methmas.getlitter.cloud, rotating gift-tag messages, logo centred on the railing and the dose timer). For OBS use `zoom_meeting_overlay_v2.html?preset=methmas` at 1280 × 720; add `&mode=meeting-timer`, `&mode=clock` or `&mode=meeting-id` to show a different readout.

- **Frame:** frosted neon Art Deco railing, pink neon cloud sign on the lamp post and a Christmas tree. Neon tubes breathe (the cloud sign stutters now and then), garland and tree lights twinkle in three groups, the tree star pulses, a slow light pass runs along the railing, snow glints and a few flakes settle on it.
- **Cloud readout:** Dose, Meeting timer, Clock and Meeting ID digits sit inside the pink cloud with a small caption. Timer editing still works by clicking the cloud while settings are open. Passcode and custom text use a small neon sign beside the cloud, and the cloud shows its original neon swoosh.
- **Gift tag:** the top-left website/rotation uses a snow-capped gift tag with a pink bow. Text is set as large as the tag allows (26px down to 18px), wrapping to two lines for long messages. Edit the messages in **Content → top-left sequence**.
- **Logo:** while Now Playing is off, the brand card is replaced by the Methmas logo. It animates in every 60 seconds, plays its shooting star on entry and again mid-hold, and leaves after 14 seconds. Brand position moves it (bottom-centre sits it on the railing's centre fan). With Now Playing on, the regular brand card returns in Methmas colours. `methmasLogoNow()` in the browser console shows it immediately for checks.

Everything is embedded in the HTML, so OBS needs no extra asset paths. Editable source art (cleaned frame, logo without the dashed guide box, gift tag SVG) is in `assets/seasonal/methmas/`. Reduced-motion preferences stop the decorative motion and fade the logo.

## The VIP Room · After Hours

Select **VIP · After Hours** under Presets, or open `obs-vip.html`. For OBS use `zoom_meeting_overlay_v2.html?preset=vip` at 1280 × 720. The preset preserves the existing meeting ID, passcode, and status mode and stacks both pills on the right.

The VIP theme uses a chrome perimeter frame with traveling violet and amber circuits, scan marks, occasional glints, subtle sliced-text glitches, and layered moving smoke. The chrome plaque, waveform card, and small middle campaign card have been removed. The bottom-right signoff is retained, and the meeting center stays transparent. Reduced-motion preferences stop the animations. Other themes retain their own brand cards.

For the default THE VIP ROOM title the brand card is hidden. Editing the title or enabling now-playing restores the live card. Alpha artwork is embedded in the standalone file. Original generated artwork and prompts remain in `assets/vip-room/` for reference; the removed chrome plaque is no longer embedded or displayed. Open `vip-room-preview.html` for the responsive live preview on a dark background.

VIP Room controls use chamfered chrome rims matching the perimeter, with a bare settings gear integrated into the bottom-right rail. Change both lower-right lines under **Settings → Content → Lower-right heading / subheading**. Text updates live, supports line breaks and emojis, and persists across reloads and saved presets. Clear either field to hide that line.

VIP Signal and VIP Frostline music reaction: **Settings → Audio → Music-reactive frame → Start music reaction**. Use an audio input carrying music (a loopback input for a DJ mix) or select shared screen/tab audio and enable audio sharing. Beats smoothly increase line speed, brightness and saturation; silence returns them to their normal motion. Capture stays local, stops when leaving either theme or closing the page, and must be started again after a reload. Reduced motion keeps speed changes disabled.

**Music reaction inside OBS:** OBS Browser Sources block microphone/audio-input access unless OBS is started with `--enable-media-stream`. Quit OBS, then run `open -a OBS --args --enable-media-stream`, and make sure OBS is allowed under System Settings → Privacy & Security → Microphone. In OBS, use an audio input (e.g. a loopback device carrying your music) — screen/tab audio sharing isn't available in OBS. Start the reaction via the source's **Interact** window.

In VIP music controls, **React to** selects Low end (20–180 Hz, the default), Mids (180 Hz–2 kHz), Highs (2–12 kHz), or Full mix (20 Hz–16 kHz). The meter and all line responses follow only the selected band. Change bands while listening without reconnecting.

Music reaction detects fresh hits above an adaptive frequency-band baseline, with fast attack and a short 130ms decay. Sustained bass fades instead of holding the lines bright. Low-end selection and the reduced default strength remain in place.


## The VIP Room · Signal

The VIP preset now opens the evergreen Signal theme: the original machined chrome frame and travelling edge lights, violet/cyan orbital details, stacked right-hand pills, and a low atmospheric floor glow. Bats, webs, gothic trim and Halloween campaign wording have been removed from this preset. Music-reactive lines and editable lower-right text remain available.

Stock signoff text upgrades to “BE YOURSELF. STAY LIT.” / “THE VIP ROOM // AFTER HOURS”; custom wording and blank fields are retained. The former Halloween overlay source is preserved in `snapshots/vip-room-halloween-2026.html`. Seasonal themes remain separate.

Signal music response also drives counter-rotating orbital rings, expanding pulse rings, travelling instrument signals, node glow and integrated spectrum bars along the lower-left and right edges. They use the same source, selected frequency band and reaction strength as the frame lines. Stop or source loss returns all instruments to idle; reduced motion keeps geometry stationary.

All VIP Room display wording is editable: **Settings → Content** contains Upper-left title, Upper-left tagline, both lower-right lines, website, and the dose timer/passcode/meeting ID labels. **Status** selects what the status pill displays and its content. Clear any added text/label field to hide it. New fields persist with settings, saved presets and import/export, and can be supplied through URL parameters (`vipTitle`, `vipTagline`, `vipDoseLabel`, `vipPasscodeLabel`, `vipMeetingLabel`). Long upper-left wording fits within its allotted space without overlapping the orbital ring.


## Landing showcase update (26 November 2026)

The public landing page source showcases all 17 current themes, including VIP Signal, VIP Frostline, Sticker Season, Northstar, Methmas, Halloween, Spooktober, Winter and Spring. The Christmas looks have separate art direction: VIP Frostline is an icy signal frame, Sticker Season is a bold red-and-green die-cut collage, and Northstar is a quiet candlelit Nordic scene. Garlands, lights, ornaments, gifts and snow glints stay around the perimeter, leaving the meeting center clear. Use the theme selector to open an example directly; `?theme=vip-room` selects the music-reactive VIP frame. Visits without a theme rotate through all examples without repeating until the deck is exhausted. Demo settings and presets remain isolated from the standalone overlay.

The hover guide covers frequency bands, reaction strength, editable VIP labels, rotating pill messages, Sticker promos and layout controls. Music capture starts only through **Audio → Start music reaction**, with visitor permission; the public headers and iframe permit same-origin microphone and display capture. Now Playing metadata and SoundCloud playback are independent of music capture.

Build and validate the public allowlisted artifact:

```zsh
node scripts/build-landing-demo.mjs
node scripts/verify-landing-demo.mjs
node --test tests/*.test.mjs
```

Publish only `dist/public` to the existing Cloudflare Pages project, after authenticating if needed:

```zsh
wrangler login
wrangler pages deploy dist/public --project-name zmo
```
