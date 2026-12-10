# AGENTS.md — Interactive Portfolio Laboratory

> Instructions for all AI coding agents working on this repository. This document is the project brief, implementation contract, and coordination guide. Build the agreed experience, not a conventional portfolio with a game-themed skin.

## 1. Mission and scope

Build a personal portfolio as a nostalgic, top-down, Pokémon-inspired RPG laboratory. A visitor scrolls to guide a red trainer-style character from outside the laboratory, through its entrance and interior, to a professor. The professor explains the room. Only after the introduction do interactive object labels appear. Visitors then click individual objects, the character walks to the chosen object, and a small game-style information window opens over the same scene.

The website must be deployable to GitHub Pages as a static site. External links (GitHub repositories, Drive resources, etc.) are voluntary exits, not the primary navigation. No separate pages for portfolio sections.

**Scope freeze:** implement the objects and interactions specified below. Do not invent additional rooms, battles, quests, collectibles, leaderboards, accounts, chatbots, or rival mechanics. Optional ideas from earlier brainstorming are not approved features. The rival is intentionally unresolved.

## 2. Visual references

Use the four owner-supplied screenshots as layout and storytelling references. If they are not in the repository, request them from the owner or use a clearly labeled temporary original layout; do not claim to have inspected absent files.

| Reference (original upload filename) | Purpose |
|---|---|
| `image.webp` | Exterior: yellow-brick laboratory, central door, trainer in front, grass and fence. |
| `image(1).webp` | Interior entrance: central aisle between bookshelves, NPCs and entrance mat. |
| `image(2).webp` | Main laboratory: professor, rival, trainer, machines, computer, two Pokédex-like devices, notes, window, shelves and three balls. Dialogue box at bottom. |
| `image(3).webp` | Owner's annotated object-to-content mapping; authoritative for object assignments, subject to the explicit text brief below. |
| `unbound-*.png`, `unbound-lab-annotated.webp` | **Current art and layout reference (supersedes the four above for look and layout).** Pokémon Unbound screenshots: snowy exterior, lab top and entrance, and the owner's annotated full room. Reference only: never copy its graphics. |

Suggested repository location: `docs/references/` (the images are not embedded in this Markdown file). Preserve the reference room's spatial relationships and handheld RPG perspective. Do not use screenshots as a single static backdrop containing the trainer and dialogue: separate movable characters and interactive elements from the environment. Use original or appropriately licensed art, fonts and audio; reference screenshots are not a grant of rights to publish game assets. Avoid implying official Pokémon affiliation.

## 3. Required visitor journey

### Scene A — Exterior
- Show the laboratory exterior and red trainer-style avatar near the door, matching the first reference's composition.
- Provide a subtle scroll instruction; the experience begins without requiring a click on a start menu.
- As the visitor scrolls, animate the character walking toward the door, facing the correct direction.
- Transition into the interior when the character reaches the entrance (a short fade is a proposed default).

### Scene B — Interior entrance
- Place the character at the entrance and guide them up the central aisle between bookshelves.
- Use scrolling to progress movement toward the main laboratory. Keep the game viewport visually anchored; scroll advances the story rather than scrolling ordinary portfolio sections.
- Decorative NPCs can remain stationary; do not assign them new portfolio functions.

### Scene C — Professor introduction
- Bring the character to a walkable tile in front of the professor. End the scroll-driven movement here.
- Show a bottom-aligned, retro dialogue box. Suggested draft dialogue (owner may revise):
  1. “Welcome, Trainer! You've arrived at my portfolio laboratory.”
  2. “Every object here reveals a different part of my journey — my work, interests, milestones and goals.”
  3. “Select any marked object. Your trainer will walk over and open its information screen.”
  4. “Explore at your own pace. You can return to me whenever you need help.”
- Dialogue advances deliberately via scroll during onboarding, with accessible Next/Continue controls as an alternative. A typewriter effect is optional polish; allow immediate text reveal.
- When the final dialogue is acknowledged, unlock exploration and show concise labels near the interactive objects. Hidden Easter eggs should not be explicitly spoiled by labels.

### Scene D — Free exploration
- The laboratory remains on screen. Visitors may choose objects in any order and revisit them indefinitely.
- Each click/tap selects exactly one object, computes a walkable route from the trainer's current position, animates the walk, stops at the object's interaction tile, faces it, then opens its mini-window.
- Closing a mini-window returns to the room without resetting the trainer or replaying onboarding.
- No conventional page navigation for these actions. External links require explicit activation.
- Professor remains available for repeat guidance; rival has no assigned action yet.

## 4. Authoritative object registry

IDs are proposed stable implementation identifiers. Positions describe the annotated reference; derive actual coordinates from the implemented map. Do not reinterpret the three balls as three internships: the latest owner instructions supersede that earlier idea.

| ID | Object / position | Label | Required content and action |
|---|---|---|---|
| `books-read` | Green bookshelf, top left (owner annotation) | Books Read | Completed books, personal ratings, recommendations and optional review notes. |
| `computer` | Blue computer on the desk (owner annotation) | Resources | GitHub profile/repository links, Drive links where provided, project resources and future additions. Walk to terminal and open a retro computer window. |
| `milestones` | Orange device on the yellow table (owner annotation) | Milestones | Achievements completed so far, with dates and descriptions where supplied. |
| `delhi-aqi` | First grey machine (air sensor) | Delhi AQI | New Delhi air quality index, condition, source, scale and observation timestamp. Never substitute the visitor's location. |
| `books-planned` | Blue cabinet with yellow drawers | Reading List | Currently reading and future reading; keep the two statuses distinct. |
| `extracurriculars` | Capsule machine, top right (owner annotation) | Extracurriculars | Sports, clubs, leadership, hobbies, activities and achievements supplied by owner. |
| `internships` | Left ball on the glass table | Internships | Internship entries, role, organization, dates, work, outcomes and relevant links when supplied. |
| `work-experience` | Middle ball | Work Experience | Work experience separate from internships; organization, role, dates, contributions and links when supplied. |
| `subject-stats` | Right ball | Subject Stats | Academic subjects, knowledge areas and skills; RPG-style stat presentation only with owner-supplied values or transparent criteria. |
| `goals` | Lab assistant at the bottom-left cabinets, facing up (owner annotation: "Monthly goal") | Current Goals | Monthly (default) and weekly goals. Show period and update date. |
| `lab-aide` | Lab assistant with red glasses (owner annotation) | None (hidden) | Says the owner's line ("Still not married."). Unlabelled. |
| `easter-egg` | Small original robot beside the capsule | Hidden | Playful surprise; planned theme "what my AI bot thinks of me". Placeholder until the owner supplies text. No live AI chatbot. |
| `professor` | Professor near center | Guide | Replay guidance and explain the objects. No additional biographical content unless supplied. |
| `rival` | Not in the current room | None | Reserved for future decisions; not rendered, not an active portfolio section. |

Each visible ball and each bookshelf half must have an independent hitbox. Nearby machines and adjacent top-wall objects must not share accidental overlapping targets. The Easter egg must remain discoverable, including via keyboard, without exposing its contents in advance.

## 5. Mini-window interaction and content design

- Open an in-scene modal/overlay, not a route or a new webpage.
- Match the game aesthetic: strong retro borders, readable text, coherent colors and compact windows; use pixel-style headings and legible body fonts.
- Keep the laboratory visible behind the window where practical. A modest backdrop is acceptable.
- Include title, content, close/back control, and optional explicit external links. Long lists may scroll inside the window without moving the world.
- Preserve user context: focus returns to the originating object after close; trainer stays at its interaction tile.
- Use different panel layouts where appropriate (terminal links, milestone timeline, goals, book list, AQI status, experience cards, subject stats).
- Experience and project links should point to the relevant GitHub repository or owner-approved resource when available. Missing links are omitted, not invented.
- Never fabricate employers, dates, metrics, qualifications, book ratings, milestones, goals, contact details or skill scores. Production content must be owner-provided. Development placeholders must be clearly labeled and removable.
- No disclosure of private Drive files, internal work material, credentials or personal information without approval.

## 6. Proposed technical architecture

These are engineering defaults, not owner-mandated framework choices. Change only with a documented reason and without altering the approved behavior.

- React + TypeScript + Vite for the static app, UI state and content panels.
- HTML/CSS/SVG for accessible interactive overlays and crisp layered sprites. A lightweight canvas/tile renderer is acceptable if the accessibility layer remains functional.
- GSAP ScrollTrigger or a small native scroll controller for the pinned introduction; choose one scroll authority.
- Grid-based pathfinding (A* or BFS) for trainer navigation. No game backend required.
- GitHub Actions to build and deploy static output to GitHub Pages.
- Use relative/base-aware asset paths and avoid server-dependent routing.
- Minimize dependencies. Pin reproducible versions in the lockfile, inspect current official documentation when implementing, and avoid adding services without approval.

Suggested structure:

```text
AGENTS.md
package.json
src/
  app/                 # root, orchestration, state machine
  scenes/              # exterior, entrance, laboratory
  engine/              # scroll timeline, movement, collision, pathfinding
  components/          # sprites, labels, dialogue, modal, accessible controls
  panels/              # one renderer per content type
  data/                # object registry, dialogue, owner-editable content
  services/            # AQI data adapter and validation
  styles/              # shared visual tokens, responsive and motion styles
  assets/              # original/licensed art and fonts
  tests/               # unit and interaction tests
public/                # static resources or AQI snapshot if adopted
scripts/               # optional data refresh and validation scripts
docs/references/       # owner-provided references, not necessarily public
.github/workflows/      # deployment; optional AQI refresh
```

Keep coordinate systems independent of browser size: define a logical world grid, convert to screen positions via one camera/viewport transform, and use the same transform for sprites and hitboxes. Use nearest-neighbor sprite scaling where appropriate. Keep dialogue and modal UI separate from the world renderer.

## 7. State and integration contracts

### 7.1 State machine

```text
EXTERIOR_INTRO -> ENTRANCE_INTRO -> PROFESSOR_INTRO -> EXPLORATION_IDLE
EXPLORATION_IDLE -> WALKING_TO_OBJECT -> PANEL_OPEN -> EXPLORATION_IDLE
WALKING_TO_OBJECT -> EXPLORATION_IDLE  (cancel / recoverable route failure)
```

- Intro scroll controls the character only in intro states. It must not compete with click-to-move control after exploration unlocks.
- Unlock event occurs once per introduction. Replaying the professor guide must not relock the room.
- Proposed concurrency policy: ignore additional object selections while a route is running, with a visible busy cue. Do not open a stale panel after navigation is cancelled.
- On route failure, show a recoverable message and allow an accessible direct-open fallback; never move through obstacles silently.
- Reduced-motion and skip-intro paths must lead to the same unlocked state. A skip control is a proposed accessibility default, not an extra scene.
- Resizing and orientation changes must not reset the logical trainer position.

### 7.2 Registry contract (illustrative TypeScript)

```ts
type Tile = { x: number; y: number };
type Facing = 'up' | 'down' | 'left' | 'right';
type ObjectId = string;
interface InteractiveObject {
  id: ObjectId;
  sceneId: 'laboratory';
  label: string;
  hitbox: { x: number; y: number; width: number; height: number };
  interactionTiles: Array<{ tile: Tile; facing: Facing }>;
  panelId: string;
  visibility: 'after-intro' | 'hidden-cue' | 'decorative';
}
```

- Object IDs, labels, hitboxes, interaction tiles and content panel identifiers come from one registry. Decorative entries do not open panels.
- Navigation receives the current tile, walkable grid and candidate interaction tiles; returns a collision-free path or explicit failure.
- Renderer receives trainer position, facing and animation state. It does not choose portfolio content.
- Panel system receives object ID and validated content. It does not control walking or scroll.
- Use orthogonal movement, prevent wall/furniture/NPC collisions, and update facing per segment. Walk to an adjacent valid tile, not onto furniture.

### 7.3 Content model

Keep personal content in owner-editable JSON/TypeScript data rather than hardcoding it inside presentation components. Suggested records:

- `Experience`: title, organization, role, start/end, summary, contributions, outcomes, tools, links.
- `Milestone`: title, date, description, optional evidence link.
- `Goal`: title, period, status, description, updatedAt.
- `Book`: title, author, status (`read`, `reading`, `planned`), optional owner rating and scale, recommendation, notes.
- `Subject`: name, topics, evidence, optional owner-approved stat and scale.
- `Activity`: title, role, dates, description, achievements, links.
- `Resource`: label, URL, description.
- `AQI`: city, index, scale, category, observedAt, source, sourceUrl, optional station/coverage and fetchedAt.

Validate fields and external URLs; render plain text safely. Missing values should not create false precision. Use only safe HTTP(S) URLs and intentional contact schemes.

## 8. New Delhi AQI feature

This is the one explicitly time-varying external data feature. GitHub Pages cannot keep a private API key secret in client-side JavaScript.

- Select a reliable AQI source with suitable terms, New Delhi coverage, clearly documented scale and timestamps. Verify current API availability, permissions, quotas and CORS before implementation. Do not assume a provider has been selected.
- Preferred option if an API requires credentials: a scheduled GitHub Actions job fetches data using repository secrets and publishes a sanitized public JSON snapshot through an approved update/deployment workflow. Alternatively, use a permitted public keyless CORS endpoint.
- Never expose secret tokens in client bundles, URLs, logs or committed files.
- Show the reported AQI scale and category; do not mix Indian and US AQI categories or invent citywide aggregates from station observations.
- Show observation time in IST, source link, and a clearly marked stale/unavailable state. Proposed initial stale threshold: 3 hours, configurable based on provider cadence. Cached readings must retain their original observation time.
- Opening the window should not block character navigation or other sections. Handle timeout, invalid data, quota exhaustion and offline conditions.
- No weather, geolocation or other live widgets in this scope unless approved.
- Goals and reading lists are owner-maintained content; they do not require an external API.

## 9. AI workforce roles and ownership

Agents may work in parallel after contracts are agreed. One agent may perform multiple roles in a small team. Use separate branches/worktrees and scoped commits where possible.

| Agent | Ownership | Deliverables |
|---|---|---|
| Lead / Architect | `src/app`, shared contracts, integration | State machine, dependency decisions, milestones, conflict resolution, final integration. |
| Art & UI | `src/assets`, `src/styles`, scene visual composition | Original/licensed environment and sprites, consistent scale, dialogue and window design tokens, asset provenance. |
| World & Movement | `src/engine`, scene grid and collision data | Logical coordinates, pathfinding, facing/walk animation, walkable interaction tiles. |
| Intro & Dialogue | Intro scene controllers and dialogue components | Scroll timeline, exterior-to-interior transition, professor guidance, reliable unlock event. |
| Interaction & Panels | Registry, labels, accessible hotspots, `src/panels` | Independent object targets, arrival-to-open integration, mini-windows, close/focus behavior. |
| Content & Data | `src/data`, content schema and validation | Owner-editable records, safe placeholders, links, no invented biography. |
| AQI & Deployment | `src/services`, relevant scripts and workflows | Verified data adapter, error/stale states, secure refresh if needed, Pages build configuration. |
| QA & Accessibility | Test suite and review | Automated checks, keyboard/mobile/reduced-motion tests, collision and timing verification, deployment smoke test. |

Lead owns shared contract changes. Other agents propose changes rather than silently altering contracts. Do not have multiple agents rewrite the same shared file concurrently. Use mock adapters or agreed fixtures to unblock parallel work.

### Agent operating rules

1. Read this file and inspect the existing repository before changing code. Preserve working user changes; never reset or delete unrelated work.
2. Identify task, dependencies, files to own, and acceptance tests. Check with the lead on cross-cutting changes.
3. Implement the smallest complete vertical slice; do not create parallel duplicate architectures.
4. Run relevant tests and record results. Never claim a test ran or deployment succeeded unless verified.
5. Report completed work, files changed, test commands/results, assumptions, blockers and next integration step.
6. Do not publish, enable paid services, expose secrets, or introduce unapproved content. Owner approval is required for account changes, public deployment and material scope changes.
7. If reference layouts or owner content are missing, proceed with transparent placeholders where safe; surface the gap rather than fabricate.

## 10. Phased implementation plan

### Phase 0 — Foundation and contracts
- Initialize repository or inspect existing code. Define world dimensions, scene layout, asset rights, state transitions, object IDs and content schemas.
- Set up dev/build/test scripts and CI checks. Record missing assets and content.
- Exit: app builds; agreed contracts are available; no real personal data assumed.

### Phase 1 — One complete exploration slice
- Implement laboratory with temporary original art, walkable grid, trainer and professor.
- Add one representative object (computer): click -> route -> arrival -> panel -> close.
- Exit: interaction works on desktop, touch and keyboard; furniture collisions tested.

### Phase 2 — Scroll-driven introduction
- Add exterior, entrance and professor scenes, scroll progression, dialogue and exploration unlock.
- Exit: full journey works, including fast scrolling, resize, skip and reduced motion.

### Phase 3 — All approved laboratory objects
- Add all registry entries, independent ball/shelf hotspots, owner-editable content panels, guide replay and Easter egg placeholder. Keep rival inactive.
- Exit: every approved section works and remains in-scene; content records are validated.

### Phase 4 — AQI and visual polish
- Implement data adapter and stale/error UI; integrate original/licensed artwork and responsive layout.
- Exit: correct data provenance, no exposed keys, readable UI and stable hitboxes across sizes.

### Phase 5 — Verification and GitHub Pages
- Run full suite, production build and local preview at the configured base path. Review asset rights and public content with owner.
- Configure deployment workflow; deploy only with approval and verify the actual published URL.
- Exit: all release gates below pass or known limitations are explicitly accepted by owner.

## 11. Accessibility, responsiveness and performance

- Every interactive object must be keyboard reachable, named and activatable via Enter/Space; canvas visuals alone are insufficient. Focus indicators must remain visible.
- Provide clear skip-intro/continue alternatives and reduced-motion behavior. Users must not be forced to perform long animations to access professional content.
- Modals need appropriate dialog semantics, focus management, Escape close, internal scrolling and readable contrast. Prevent background input while open.
- Mobile: preserve object selection accuracy, offer adequate touch targets, use compact responsive panels, avoid horizontal page overflow, and support touch scrolling without traps.
- Proposed fallback: a compact accessible object index after introduction for small screens or users who cannot reliably select in-world hotspots. It must open the same panels, not separate pages.
- Avoid autoplay audio, flashing effects, excessive motion and unreadably small pixel fonts. Audio is not part of the approved baseline.
- Optimize original art, lazy-load noncritical assets, cancel unused animation frames/listeners, and avoid fetching AQI continuously. Do not sacrifice responsiveness for decorative effects.

## 12. Acceptance tests and release gates

| Test | Expected result |
|---|---|
| First load | Exterior visible, scroll instruction present, no premature lab labels. |
| Scroll intro | Trainer reaches door, interior aisle and professor in order; fast/reverse scrolling causes no duplicate unlocks or scene glitches. |
| Professor | Final acknowledgement unlocks exploration; guide can be revisited without restarting. |
| Every active object | Click/tap/keyboard selects correct target, trainer walks to it, faces it and opens matching window only after arrival (or accessible reduced-motion/direct fallback). |
| Three balls | Left = internships; middle = work experience; right = subject stats. No content swaps. |
| Bookshelves | Left = read/rating/recommendations; right = reading/planned. Distinct targets. |
| Other mappings | Computer, milestones, goals, Delhi AQI, extracurriculars and hidden Easter egg follow registry exactly. Rival does not open an invented panel. |
| Collision | Routes avoid walls, furniture and occupied NPC tiles; failure handled without trapping user. |
| Rapid input | No duplicate windows, stale callbacks or uncontrolled concurrent movement. |
| Modal close | Same room and trainer position retained; focus restored; another object can be selected. |
| External links | Correct approved destination; no navigation without explicit click; no invented URLs. |
| AQI | Correct city/scale/source/time; stale, missing, invalid and network-failure cases tested; no secrets in bundle. |
| Content integrity | No fabricated professional details or scores; private content excluded; placeholders clearly marked. |
| Responsive | Test representative phone, tablet and desktop widths, orientation changes and zoom; no broken hitboxes or clipped essential controls. |
| Accessibility | Keyboard-only navigation, reduced motion, screen-reader labels, modal focus and visible skip path work. |
| Static deployment | Production build succeeds; assets load under project subpath and user-site root configuration as applicable; reload works; no backend required. |

Suggested checks (implement scripts before relying on them): `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, and browser end-to-end tests (e.g. Playwright). Use unit tests for pathfinding, state transitions, data validation and AQI formatting. Use browser tests for the whole journey and individual objects. Record actual commands and results.

## 13. GitHub Pages deployment contract

- Use `<username>.github.io` for a user site or `<username>.github.io/<repo>/` for a project site; username and repository are not yet supplied.
- Configure Vite `base` for the chosen target and use base-aware asset references. Avoid server-only APIs and history routing that requires server fallback.
- Use a GitHub Actions Pages workflow with minimal permissions and the production build directory (normally `dist`). Verify current official setup instructions at implementation time.
- Keep source and generated files distinct. Do not commit secrets or private data. Review public repository visibility and published asset licensing before enabling Pages.
- Verify the deployed site by testing the real URL, asset loading, scroll sequence, every interactive panel and AQI failure behavior. A successful local build alone is not evidence of a successful deployment.

## 14. Open decisions / owner inputs

- Actual owner identity, bio (if desired), internship/work records, subject stats and rating methodology, extracurriculars, milestones, goals, books and links.
- Final Easter egg content; rival purpose explicitly deferred.
- Final professor dialogue and whether to customize the trainer sprite.
- Approved original/licensed asset set and final room coordinates.
- AQI provider, scale, station/city coverage and refresh cadence.
- GitHub username, repository name, deployment target and any custom domain.

Do not block foundation work on these decisions. Use labeled temporary data and original placeholder art where appropriate. Do not silently convert unresolved decisions into permanent features.

## 15. Definition of done

The approved site is a functional, cohesive RPG-like experience: visitors enter the laboratory through a scroll-driven story, receive professor guidance, explore every specified object via character movement, and read professional/personal content in same-scene mini-windows. New Delhi AQI is sourced transparently or clearly unavailable. The rival remains reserved. The site works on mobile and desktop, has accessible navigation, contains no fabricated personal information or unlicensed publication assets, and is ready for verified static GitHub Pages deployment.

The final handoff must include the repository state, instructions to run/build/update content, actual test results, deployment status, asset provenance, unresolved decisions and any known limitations. This Markdown brief itself is not an implementation or evidence that the website has been built.
