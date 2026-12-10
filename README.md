# Portfolio Laboratory (beta 0.1)

An interactive Pokémon FireRed-inspired personal portfolio built with React, featuring pixel-art environments, animated characters, and RPG-style exploration.

An interactive personal portfolio built as a retro top-down RPG laboratory. A visitor scrolls to walk a trainer from outside the lab, up the entrance hall, to the professor. After the professor's introduction, labelled objects unlock. Clicking an object makes the trainer walk to it and opens a small in-game window.

The project brief and contract are in [AGENTS.md](AGENTS.md).

## Run it locally

You need Node.js 20 or newer (built with Node 24).

```powershell
npm install
npm run dev
```

Then open http://localhost:5173.

| Command | What it does |
|---|---|
| `npm run dev` | Development server with live reload |
| `npm test` | Unit tests (pathfinding, state machine, intro timeline, content validation, AQI adapter) |
| `npm run typecheck` | TypeScript check |
| `npm run build` | Typecheck + production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run art:firered` | Import the supplied FireRed pixels and palettes; requires Python + Pillow |

## Current development pass

- At the owner's explicit request, the current graphics use the supplied FireRed/LeafGreen game assets: Red, Oak, scientists, an assistant, the lab metatiles, computer, machine, shelves, table, balls, and Pallet Town exterior. The laboratory now preserves the original 13 x 14 map exactly, with a scrolling 13 x 10 viewport. Computer, two Pokedexes, clipboards, window, capsule, bookshelves and balls retain their original positions. Interactions follow the latest annotated FireRed reference. The custom robot and the previous room arrangement are no longer rendered.
- Continue buttons follow the same scroll timeline: walk to the door, enter the lab, meet the professor, then acknowledge each dialogue line. Scrolling and Skip intro remain available.
- Route animation pauses while the document is hidden, caps long frame gaps, turns at corners and faces the selected object on arrival. The screen also fits viewports smaller than one native-size frame, including browser zoom.
- Validation for this pass: TypeScript check, 62 unit tests and the production build passed. Browser checks covered the introduction and all 13 object windows. Public deployment has not been performed. Content now comes from the owner's CV and links (books and goals are still placeholders); the Delhi AQI window is an unlabelled Easter egg; the AQI provider is still provisional.

## Edit your content

All visitor-facing text comes from **`content/portfolio.xlsx`**, one sheet per window in the lab. The site reads the generated file `src/data/portfolio.json`.

1. Edit the workbook. In list cells put one item per line (Alt+Enter inside a cell). Links are written `Label | https://...`.
2. Run `npm run content` to rebuild `src/data/portfolio.json` (needs Python with openpyxl).
3. Run `npm test`, which checks required fields, safe links and photo files. Then `npm run dev` to look at it.

| Object in the lab (FireRed room) | Workbook sheet |
|---|---|
| Computer (top left) | Resources: GitHub, Drive folders and projects |
| Two Pokédex devices | Milestones |
| Clipboards | Goals (monthly and weekly) |
| Bookshelf, left / right (top right) | Books: `read` / `reading` and `planned` |
| Capsule machine | Extracurriculars (with photos) |
| Balls: left / middle / right | Internships / Work Experience / Subjects |
| Window (unlabelled Easter egg) | Live New Delhi AQI, nothing to edit |
| Analysis machine, lab assistant (unlabelled) | Easter egg and the assistant's line, in `src/data/content.ts` |

**Photos:** put pictures (`.jpg`, `.png` or `.webp`) in `public/photos/`, then list them on the Extracurriculars sheet as `file name | caption`, one per line. The caption is also the description read out by screen readers. Keep each picture under about 500 KB so the window opens quickly.

Rows with `yes` in the Placeholder column show a yellow **PLACEHOLDER** badge. Books and goals are still placeholders. Only publish facts you are happy to share, and check that each Drive folder's sharing setting is what you intend: anyone with the site can open those links.

## Upload to GitHub and publish with GitHub Pages

The repository already contains a workflow (`.github/workflows/deploy.yml`). On every push to `main` it runs the tests, builds the site and publishes it to GitHub Pages.

### 1. Pick a repository name

- **`<your-username>.github.io`**: the site appears at `https://<your-username>.github.io/`.
- **Any other name**, for example `portfolio-lab`: the site appears at `https://<your-username>.github.io/portfolio-lab/`.

Either works without changing any code, because the build uses relative paths.

### 2. Create the empty repository on GitHub

Go to https://github.com/new, enter the name, choose **Public**, and leave "Add a README", ".gitignore" and "license" **unticked**. Click **Create repository**.

(GitHub Pages is free for public repositories. A private repository needs a paid plan for Pages.)

### 3. Push this folder

Open PowerShell in this folder and run these one at a time. If git has never been set up on this computer, set your name and email first:

```powershell
git config --global user.name "Your Name"
```

```powershell
git config --global user.email "you@example.com"
```

Then:

```powershell
git init
```

```powershell
git add .
```

```powershell
git status
```

Check the list `git status` prints: `node_modules/`, `dist/` and the reference screenshots in `docs/references/` must **not** appear (they are excluded by `.gitignore`).

```powershell
git commit -m "Beta 0.1: interactive portfolio laboratory"
```

```powershell
git branch -M main
```

```powershell
git remote add origin https://github.com/<your-username>/<repo-name>.git
```

```powershell
git push -u origin main
```

On the first push, git may open a browser window to sign in to GitHub.

### 4. Turn on GitHub Pages

In the repository on GitHub: **Settings → Pages → Build and deployment → Source → GitHub Actions**.

### 5. Watch the deployment

Open the **Actions** tab. The workflow "Test and deploy to GitHub Pages" runs. If it ran and failed before you turned Pages on, open the run and click **Re-run all jobs**. When it shows a green tick, the site address appears under **Settings → Pages**, and also in the run's `deploy` job.

### 6. Update the site later

Edit `src/data/content.ts`, check it with `npm run dev`, then:

```powershell
git add .
```

```powershell
git commit -m "Update content"
```

```powershell
git push
```

The site redeploys automatically in a minute or two.

## Replacing the art

The game draws everything from PNG files in `src/assets/`. Replace a file with a new drawing of the **same size** and reload; no code changes are needed. Draw at native size (1 pixel = 1 game pixel) in a pixel-art editor such as Aseprite, LibreSprite or Piskel, export as PNG with a transparent background, and don't scale or smooth.

| File | Size | What it is |
|---|---|---|
| `characters/trainer.png`, `professor.png`, `aideMan.png`, `aideWoman.png`, `neighbour.png` | 60 × 96 | Sprite sheet: 3 columns (stand, step with one foot, step with the other) × 3 rows (facing down, up, left). Each frame is 20 × 32. Facing right is drawn automatically by mirroring the left row. Feet go on the second-to-last row of the frame; the frame is centred on the 16 px square it stands on. |
| `characters/robot.png` | 16 × 18 | The small robot (Easter egg). |
| `rooms/laboratory/background.png` | 240 × 192 | The lab floor, walls and everything against the back wall. |
| `rooms/laboratory/*.png` (capsule machine, glass table, cabinets) | any | Furniture that characters can walk in front of or behind. |
| `rooms/exterior/background.png` | 240 × 192 | The snowy town, building and far fences. |
| `rooms/exterior/*.png` (pines, bottom fences) | any | Outdoor objects drawn in depth order with the trainer. |

Each room's `layout.json` lists its furniture files with `x`, `y` (top-left corner in game pixels) and `baseY` (the pixel row where the object touches the floor, which decides whether a character is drawn in front of or behind it). You can add, remove or move furniture there. If an object moves, its clickable area and the floor that blocks walking are set in `src/data/registry.ts` and `src/data/labMap.ts` (in 16 px tiles).

`npm test` checks every file exists and has the right size. Warning: `npm run art:placeholders` regenerates the placeholder art and **overwrites** these files, so don't run it once real art is in place.

## How it works

- **Scroll intro**: the page is a tall spacer under a fixed game screen. The intro is a pure function of scroll progress (`src/engine/introTimeline.ts`), so fast or reverse scrolling can't glitch it. The final dialogue line needs a deliberate extra scroll or a button press, so a fast flick can't skip it. "Skip intro" always leads to the same unlocked state.
- **World**: every scene is 15 × 12 tiles of 16 px, drawn on a 240 × 192 canvas from the PNG files in `src/assets/` (`src/art/assets.ts`, `src/components/GameCanvas.tsx`). Portrait phones fill the available width; larger screens prefer whole device pixels with nearest-neighbour rendering. Furniture and characters are drawn in depth order, so the trainer can walk behind a table. Characters use the GBA walk cycle (step, stand, other step, stand) at 3.75 squares per second. Hotspots are HTML buttons placed with the same tile-to-percent transform, so hitboxes stay aligned at any size.
- **Movement**: breadth-first search over the lab's walk grid (`src/engine/pathfinding.ts`) to the nearest interaction tile, animated with `requestAnimationFrame`. While walking, new selections are ignored. Escape cancels the walk. A stale route can never open a panel. With reduced motion, the trainer moves instantly.
- **State**: one reducer (`src/app/stateMachine.ts`) implements the AGENTS.md state machine.
- **Single registry**: object IDs, labels, hitboxes, interaction tiles and panels all come from `src/data/registry.ts`.
- **Windows**: native `<dialog>` (modal, Escape closes, background inert). Focus returns to the object you clicked. On wide screens the window docks in the page margin on the same side as the object (`src/app/sideLayout.ts`); the room slides over if the margin is too narrow. Narrow screens get a centred window. The page margins show a blurred copy of the current room.
- **Accessibility**: every object is a named, keyboard-reachable button. A Menu lists all objects. Narrow screens use short labels and show the dialogue below the game screen.

## New Delhi AQI

- **Provider (beta, provisional)**: [Open-Meteo Air Quality API](https://open-meteo.com/en/docs/air-quality-api). It needs no key and allows browser requests from any site (checked on 2026-12-10). It is free for non-commercial use and requires attribution.
- **What it shows**: a **modelled** value (CAMS global model, about 40 km grid) for the New Delhi city-centre coordinates. It is **not** a CPCB ground-station reading. The window says so, along with the scale (US AQI, EPA categories only), the data time in IST, the fetch time and the source.
- **Error handling**: data older than 3 hours is flagged as stale. Offline, timeout, rate-limit, HTTP and invalid-data cases each show an "unavailable" message with a retry button.
- **Indian NAQI alternative**: to show the official Indian scale from CPCB stations instead, a keyed source (e.g. data.gov.in) would be needed. It should be fetched by a scheduled GitHub Action using a repository secret, which publishes a sanitised JSON snapshot. This is not built yet and needs your decision.

## Asset provenance

- Current game graphics are imported from the owner-supplied `pokefirered-master` folder by `scripts/import-firered.py`, using the game's own JASC palettes, tile flips and metatile definitions. Character frames retain the original 16 x 32 pixels, padded transparently to the site's 20 x 32 frames; every source file and its hash is listed in `src/assets/firered-provenance.json`.
- Regenerate with `npm run art:firered` (Python + Pillow). Do not run `art:placeholders`, which restores the superseded custom artwork.
- Font: [Pixelify Sans](https://fonts.google.com/specimen/Pixelify+Sans) by Stefie Justprince, SIL Open Font License 1.1, bundled via `@fontsource/pixelify-sans`.
- The reference screenshots in `docs/references/` are third-party game art. They are for local layout reference only, are git-ignored, and must not be published.
- The site identifies FireRed game graphics and states it is not affiliated with Nintendo, Game Freak or The Pokémon Company (in the Menu). The ball and environment pixels now come from FireRed. Review these before a public launch.

## Beta status and known limitations

- Content comes from the owner's CV, certificates and supplied links; books and goals are still marked placeholders. Nothing about the owner has been invented.
- The analysis machine's Easter-egg content is a placeholder. The rival is not in the current room (the Unbound reference has none); it stays reserved.
- The AQI provider is a provisional choice that needs owner approval (see above).
- On portrait phones the 5:4 game screen is small. Short labels and the Menu list compensate.
- There are no browser end-to-end tests (Playwright) or lint script yet. The beta was checked by hand in a browser (scroll intro, unlock, walk-to-object, keyboard Enter, Escape close with focus return, rapid clicks, phone width, subpath build).
