/**
 * Where an information window goes on wide screens: in the page margin on the
 * same side as the object (left objects → left margin, right → right), so the
 * whole room stays visible. If the margin is too narrow, the game screen slides
 * toward the other side to make room. Narrow screens use the centred overlay.
 */
export type PanelSide = 'left' | 'right';

export type SideLayout =
  | { mode: 'overlay'; shift: 0 }
  | { mode: 'side'; side: PanelSide; panelLeft: number; panelWidth: number; shift: number };

export const SIDE_GAP = 16;
export const MIN_PANEL_WIDTH = 300;
export const MAX_PANEL_WIDTH = 440;

export function panelWidthFor(viewportWidth: number): number {
  return Math.round(Math.min(MAX_PANEL_WIDTH, Math.max(MIN_PANEL_WIDTH, viewportWidth * 0.27)));
}

export function sideLayout(viewportWidth: number, screenWidth: number, side: PanelSide): SideLayout {
  const panelWidth = panelWidthFor(viewportWidth);
  const needed = screenWidth + panelWidth + SIDE_GAP * 3;
  if (needed > viewportWidth) return { mode: 'overlay', shift: 0 };
  const margin = (viewportWidth - screenWidth) / 2;
  const shortfall = Math.max(0, panelWidth + SIDE_GAP * 2 - margin);
  const shift = Math.round(side === 'left' ? shortfall : -shortfall);
  const panelLeft = side === 'left' ? SIDE_GAP : viewportWidth - SIDE_GAP - panelWidth;
  return { mode: 'side', side, panelLeft, panelWidth, shift };
}

/** Objects left of the room's centre line open on the left; the rest on the right. */
export function sideForObject(hitboxCenterX: number, worldWidth: number): PanelSide {
  return hitboxCenterX < worldWidth / 2 ? 'left' : 'right';
}
