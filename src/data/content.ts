import type { PortfolioContent } from './contentTypes';
import portfolio from './portfolio.json';

/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  OWNER-EDITABLE CONTENT
 * ─────────────────────────────────────────────────────────────────────────────
 * Everything a visitor reads in the mini-windows comes from src/data/portfolio.json,
 * which is generated from the workbook content/portfolio.xlsx:
 *
 *   1. Edit content/portfolio.xlsx (one sheet per window).
 *   2. Run `npm run content` to rebuild portfolio.json.
 *   3. `npm test` checks every entry (required fields, safe links, photo files).
 *
 * Rules (AGENTS.md §5): never invent employers, dates, metrics, ratings or
 * scores; leave out a link rather than guessing it (only http/https/mailto);
 * do not publish private Drive files or internal work material.
 * Rows marked as placeholders show a visible PLACEHOLDER badge.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export const content: PortfolioContent = {
  ...(portfolio as unknown as Omit<PortfolioContent, 'easterEgg' | 'labAide'>),

  // Small robot / analysis machine (unlabelled). Planned: "what my AI bot thinks of me".
  easterEgg: {
    title: '???',
    body: 'Beep boop! You found the lab robot. Its opinion module is still being installed — check back later.',
    placeholder: true,
  },

  // Lab assistant with red glasses (unlabelled). Line taken from the owner's annotated reference.
  labAide: {
    name: 'Lab Assistant',
    lines: ['Still not married.'],
  },
};
