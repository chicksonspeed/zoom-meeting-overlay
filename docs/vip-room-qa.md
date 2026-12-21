# VIP Room — cleaned frame

Verified in the live preview after removing the chrome plaque, waveform card, and small middle campaign card.

- Default VIP brand card is hidden; the two removed campaign cards are absent from the DOM.
- Chrome frame, violet/amber circuits, smoke layers, glints, right-hand status stack, and bottom-right signoff remain.
- Both preview tabs were refreshed and visually checked.
- Existing editable brand cards remain available for other titles and other themes.
- Generated landing demo rebuilt from the revised source.

Screenshot: `qa-vip-room-clean.png`.

## Frame and editable signoff refinement

- Corner ornament opacity reduced; smoke, glints, and edge scans retained.
- Both right-stacked pills have matching chrome bevels and inset faces. Gear sits directly on the lower-right rail without a backing box.
- Content settings expose independent VIP heading and subheading fields. Verified live multiline/emoji/literal markup text, matching glitch text, persistence after reload, and hiding both lines when blank. Restored original wording after testing.
- Screenshot: `qa-vip-room-refined.png`.

The inner frame lip directly under the gear drops 10px, preserving the outer corner and creating clearance. The scan path follows this lowered lip. Screenshot: `qa-vip-room-lowered-gear-edge.png`.

## Music-reactive frame

Audio controls expose local input/shared audio capture, strength, live meter, and start/stop. Automated simulated-audio checks cover louder music increasing speed/brightness/saturation, silence easing back to baseline, capture cleanup, denied permission recovery, reduced motion, and leaving the VIP theme. Actual music capture awaits the user selecting/allowing their source. Preview iframe permits microphone/display capture. Screenshot: `qa-vip-room-music-controls.png`.

Beat response refinement: simulated kick hits immediately raise speed/colour, decay between separate hits, and retrigger on the next kick; held bass does not keep the effect at its peak. All five music-response tests pass.

Upper corners: embedded seasonal artwork supplies violet neon bats and a web, clipped to upper-corner details only. Current frame retained; stacked pills stay in front. Slow float/glow animations respect reduced motion. Screenshot: `qa-vip-room-neon-corners.png`.

Top-right web refined to an irregular SVG mesh with thin lilac strands, pink and amber glowing junctions, and slow twinkles matching the new reference. It remains behind the pills and respects reduced motion. Screenshot: `qa-vip-room-angular-web.png`.

Atlas-inspired refinement: sparse circular construction lines in the upper corners, warm edge accents and junctions, richer bat glow, and subtle violet/amber floor reflections. Existing chrome frame and clear centre preserved. Screenshot: `qa-vip-room-atlas-inspired.png`.

Reference web image extraction: generated transparent alpha asset replaces the procedural web. Copied original PNG and WebP into `assets/vip-room/`, embedded WebP into standalone overlay. Fine pink/lilac irregular strands with warm points; pills remain foreground. Prompt recorded in `assets/vip-room/web-reference-v2-prompt.md`. Screenshot: `qa-vip-room-extracted-web.png`.


## Signal evergreen theme — 2026-11-02

- Removed seasonal border/corner imagery and retired campaign text from the VIP preset; archived the preceding source.
- Added an unboxed VIP wordmark, slow orbital indicator, cyan circuit details and subtle signal nodes; retained the existing frame geometry, five animated line paths, stacked pills and recessed gear.
- Removed unused embedded web/perimeter imagery from the VIP theme; kept smoke and seasonal themes separate.
- Verified old stock signoff migration and custom wording surviving reload in the live preview; restored the new stock heading after the check.
- Confirmed all frequency-band and music strength controls remain available. All seven tests pass, including beat/onset and audio cleanup tests.
- Screenshot: `qa-vip-room-signal.png`.

Signal reactive instruments: 32 spectral bars, 4 echo rings, two counter-rotating orbital rings and travelling instrument signals now share the music response. Integration tests verify a beat raises ring speed and bar height, silence relaxes them, stop clears all added styles and reduced motion prevents geometric movement. All nine tests pass.

Editable Signal wording: upper-left title/tagline and all three status prefixes now have Content fields, normalized defaults, URL support and form/preset persistence. Blank SVG text is hidden with an attribute; long wording is fitted to available width. Focused tests verify literal strings, blank visibility, width reset, custom/empty timer prefixes and unaffected other themes. Browser verification remains unavailable because the browser connection reports `browser.user is unavailable`.
