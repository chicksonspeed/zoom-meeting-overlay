# Zoom Meeting Overlay

Zoom Meeting Overlay adds a customizable meeting frame, logos and timers to an OBS Browser Source.

![Overlay preview with the Look panel, a workshop title and a running meeting timer](docs/screenshots/workflow.png)

## Quick start

For a basic preview, open [zoom_meeting_overlay_v2.html](zoom_meeting_overlay_v2.html). On macOS, install Python 3 and run `Start ZMO for OBS.command`. Keep its Terminal window open.

## Features

- **Branding.** Choose a logo and edit the overlay text.
- **Timing.** Configure a timer for the scene.

## Usage notes

Use the local URL from the launcher in an OBS Browser Source. Check the preview before broadcasting.

## OBS Setup

1. Add a **Browser Source**.
2. For the Sticker theme, paste the URL printed by the launcher (default `http://localhost:8000/obs-sticker.html`). For the standard overlay, use `http://localhost:8000/zoom_meeting_overlay_v2.html`. If you set `ZMO_PORT`, use that port in both URLs.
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
