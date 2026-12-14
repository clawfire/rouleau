# Rouleau — notes for AI agents

## Context

- Personal project. Target printer: Phomemo T02 (384 dots wide, 203 dpi, 1-bit, continuous roll).
- Companion driver: https://github.com/clawfire/phomemo-t02-macos (the wire protocol in `src/print/raster.js` mirrors its `t02bridge/protocol.py`; keep them in sync).
- UI language: French. Code, comments and repo docs: English.

## Design system

- UI is built with **Web Awesome**. The owner has a Pro licence: Pro themes (e.g. Brutalist) and components are fine once the Pro package is installed (see webawesome.com workspaces, token in a git-ignored .npmrc).
- Before touching UI, read the skills shipped in `node_modules`:
  - `node_modules/@awesome.me/webawesome-pro/dist/skills/webawesome/` (component APIs)
  - `node_modules/@awesome.me/webawesome-pro/dist/skills/webawesome-design/` (layout, tokens, theming)
- Theme: `wa-theme-brutalist` (Pro) + `wa-palette-default`, light/dark follows the OS (`src/main.js`). Brutalist loads its fonts from fonts.bunny.net.
- Use `--wa-*` tokens and `wa-*` layout utilities. Only literal colours allowed: `--paper` and the ink in `src/styles.css`.
- Use short size values (`size="s"`), long ones are deprecated.

## Engine rules

- Modules return blocks; they never touch pixels directly (use the `draw` block if needed).
- Text → threshold. Images and greys → dither. Never dither text.
- Bitmaps are 1 byte per pixel, `1 = burn`. Packing to printer bytes happens only in `print/raster.js` (MSB first).
- Keep everything 384 px wide; no horizontal inset by default (the printer has physical margins).
- Typography: use `TYPE` from `src/fonts.js`. Text ≥ 18 px. Section headers are black bands (`invert`), solid at max density; `frame` for outlined bands.
- Default dither: Atkinson. Checkboxes must be drawn, not typed.
- Modules return `blocks(values)` (the ticket without its signature); `buildTicket()` in `modules/index.js` adds the shared footer. The morning ticket stacks the `blocks` of any module not flagged `composable: false` (QR, badges and dev tools are). Its composition is saved per user (`sections` in `rouleau:module:morning`, shape and legacy migration in `modules/morning-model.js`).
- Editable modules (photo lab) set `editable: true` with `layers(values)` (text/sticker layers burnt into the bitmap by `engine/layers.js` after `renderTicket`) and `targets(values)` (photo rectangles to pan/zoom); `ui/editor.js` drives them on the preview. `transient: [keys]` values (photos) never reach localStorage. Stickers are Font Awesome free icons fetched from FA's CDN (`engine/icons.js`). Modules can add first-level cards with `source` / `layersCard`.
- ⌘P output is split into pages of max 297 mm (driver "Ticket 48 mm" size), cut on block boundaries (`engine/paginate.js`). Bluetooth and PNG are not limited.

## Roadmap (nav entries flagged `soon`)

Task tickets (GitHub/Jira, Octicons MIT). Done: Improvement ideas (Basecamp OAuth relay `src/basecamp/oauth-core.js` as a Netlify function, tokens in a sealed HttpOnly cookie, read-only card table paths; card template parsed by `src/basecamp/idea.js`), Photo lab (session-only photo, `transient` in `main.js`), Workout (Hevy), Morning ticket, QR utilities, Badges, Oracle, Bullet journal, Focus ticket, Moving-day labels, grouped in the « Déménagement » menu section (`group: 'moving'`): Moving-box label (carton, `afterPrint` hook bumps the number), Furniture destination label (meuble, reuses the carton rooms and helpers), Parcel label (Vinted import, see `src/modules/colis-README.md`), Games (sudoku, Star Battle, Numberlink; unique solutions checked by pure solvers in `games-*.js`).
