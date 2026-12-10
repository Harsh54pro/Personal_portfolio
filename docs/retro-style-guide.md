# Retro style guide (GBA-era top-down RPG)

These are the technical rules the art must follow to look like a GBA overworld instead of hand-drawn vector art. They come from studying the [pret/pokefirered](https://github.com/pret/pokefirered) decompilation (studied 2026-12-10). Only measurements and rules are recorded here. **No graphics from that project may be copied into this site.** Its sprites and tiles belong to Nintendo / Game Freak, and AGENTS.md §2 requires original or licensed art.

## 1. Screen and grid

| Rule | Value in the original | Our rule |
|---|---|---|
| Native resolution | 240 × 160 px (15 × 10 tiles of 16 px) | Render at native resolution, then scale by a **whole number** (×2, ×3, ×4…). Never scale by a fraction. |
| Hardware tile | 8 × 8 px | All art is built from 8 × 8 tiles. |
| Metatile (one map square) | 16 × 16 px = 2 × 2 tiles, in **2 layers** (bottom + top), 8 tile references each | Furniture is assembled from 16 × 16 metatiles. The top layer lets sprites walk "behind" things. |
| Tile reuse | Each tile reference can be flipped horizontally/vertically and given its own palette | Draw half of a symmetric object and mirror it. |
| Anti-aliasing | None. Every pixel is a solid palette colour. | No SVG circles, curves, strokes or sub-pixel positions. Everything snaps to integer pixels. |

## 2. Colour

- **15-bit colour**: each channel has 32 levels. Values seen in the original palettes: `0, 8, 16, 24, 32, 41, 49, 57, 65, 74, 82, 90, 98, 106, 115, 123, 131, 139, 148, 156, 164, 172, 180, 189, 197, 205, 213, 222, 230, 238, 246, 255`. Quantise every colour to this set.
- **16 colours per palette**, and index 0 is transparent. So a sprite or tile has at most 15 visible colours.
- Map tilesets use up to 13 palettes: 7 shared ("primary", outdoor/general) and 6 per area ("secondary", e.g. the lab).
- Each material gets a **3–4 step ramp**. Example from the player sprite: cap uses bright red, mid red and dark maroon; skin uses light peach, mid peach and dark brown. Shadows shift hue (toward brown/purple), not just darkness.

## 3. Light and outlines

- Light comes from the **top-left**. Highlights go on upper-left edges and the darkest shade on lower-right edges.
- **Selective outlining**: outlines are not one uniform black stroke.
  - Black (`0,0,0`) outlines the lower body, arms and feet.
  - The head/hair/cap outline uses the darkest shade of that material. The player's cap outline is dark maroon (`106,41,41`); the professor's hair outline is dark olive (`57,57,24`).
  - Lines inside a shape use a darker shade of the local colour, never the outline colour.
- Furniture and walls cast a 1–2 px hard shadow onto the floor on their lower side. There are no soft or blurred shadows.

## 4. Overworld characters

- **Canvas 16 × 32 px** per frame. The figure fills about rows 11–30: about 20 px tall with a 1 px empty row below the feet.
- Feet stand on the bottom of the 16 × 16 map square; the head overlaps the square above.
- **Chibi proportions**: the head (hair/cap + face) is about half of the figure's height.
- No ground shadow under a standing or walking character.
- **9 frames per character**, in this order:

| Frame | Pose |
|---|---|
| 0 | face down |
| 1 | face up |
| 2 | face left |
| 3, 4 | walking down (left foot / right foot) |
| 5, 6 | walking up |
| 7, 8 | walking left |
| right | the left frames mirrored, not separate art |

- **Walk animation timing** at 60 fps: the cycle is `step A (8 ticks) → stand (8) → step B (8) → stand (8)`. Normal walking moves 1 px per tick, so one 16 px square takes 16 ticks (about 0.27 s, about 3.75 squares/s). Each square shows one step frame and then the standing frame, and the feet alternate from one square to the next. Running halves the ticks per frame (4).
- Sprite positions are whole pixels at every tick.

## 5. Text and windows

- Dialogue windows are built from 8 × 8 frame tiles: corners, edges and a fill tile, stretched like a 9-slice. The standard message frame is a white interior inside a rounded light-blue/dark-blue border.
- Text uses a small **proportional** pixel font (about 8–11 px tall) in a dark colour with a **1 px lighter drop-shadow colour**. Two lines per box, with a down-arrow "continue" marker.
- The font is not monospaced and not chunky (Press Start 2P is an NES-style font and reads wrong for this era).

## 6. What was wrong with beta 0.1

| Beta 0.1 | Rule broken |
|---|---|
| SVG shapes with `stroke`, circles and ellipses, rendered at any fractional scale | §1: no anti-aliasing, whole-number scaling |
| One uniform 1 px ink outline around everything | §3: selective outlining |
| Flat fills with 1–2 shades, inconsistent lighting | §2–3: 3–4 step ramps, top-left light |
| 16 × 20 characters with small heads and an ellipse shadow | §4: 16 × 32 canvas, chibi head, no shadow |
| 4 leg phases per square at 5.5 squares/s | §4: step → stand per square, alternating feet, about 3.75 squares/s |
| Press Start 2P everywhere | §5: proportional pixel font with a drop shadow |

## 7. The Unbound reference (beta 0.2)

The owner's current art reference is Pokémon Unbound (a FireRed ROM hack). It keeps the GBA rules above but adds:

- **Heavier outlines**: almost every object and character has a dark 1 px outline (`#303038`-ish), including heads.
- **Floor**: light wood planks running on a 1:2 diagonal, with darker seams. Furniture casts hard, flat drop shadows toward the bottom-right (a darker floor tone, not black).
- **Wall**: teal with arched panels, about 1.5 tiles tall.
- **Exterior**: snow ground with small diagonal bluish flecks; trodden paths are wavy lavender outlines around patches of the same snow; roofs carry icy-blue drips; log fences have snow caps outlined in light blue; tall snowy pines; big outlined snowflakes falling.

The site redraws all of this as original art (`scripts/art-source/`, exported to PNGs in `src/assets/`). Nothing is traced or copied from the screenshots.

| Beta 0.1 | Beta 0.2 |
|---|---|
| SVG, fractional scaling | 240 × 192 canvas, whole-number scaling only, 15-bit colours |
| 16 × 20 sprites, 4 leg phases, 5.5 squares/s | 20 × 32 frames (2 px overhang each side, as in Unbound), step → stand → step → stand, 3.75 squares/s, no shadow |
| Flat fills, round symmetric heads | 3–4 shade ramps per material, right-side shading, eye whites, hair shine bands, irregular hair silhouettes |
| Press Start 2P | Pixelify Sans (proportional) with a 1 px drop shadow in dialogue |

## 8. Native Unbound captures (beta 0.3)

The owner supplied native 240 × 160 captures. Measured there: overworld figures are about **16 × 25 px**; the head (hair plus face) is about 60% of the height; hair is jagged with strand lines and a dark same-hue edge instead of black; eyes are large (white + dark iris) and sit under the bangs; bodies are about 7 rows plus 3 rows of legs and boots. The site's sprites follow these proportions (`scripts/art-source/characterTemplates.ts`, exported to `src/assets/characters/`) as original drawings.
