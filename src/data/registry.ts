import type { InteractionTarget } from '../engine/pathfinding';
import type { Rect } from '../engine/types';

/**
 * The single source of truth for laboratory objects: IDs, labels, hitboxes,
 * interaction tiles and panel identifiers (AGENTS.md §4 and §7.2).
 * Positions follow the owner's annotated FireRed reference
 * and the original Oak laboratory map. Hitboxes and tiles are in world
 * tiles (15 × 12), never in screen pixels.
 */
export type ObjectId =
  | 'easter-egg'
  | 'computer'
  | 'milestones'
  | 'goals'
  | 'delhi-aqi'
  | 'books-read'
  | 'books-planned'
  | 'extracurriculars'
  | 'internships'
  | 'work-experience'
  | 'subject-stats'
  | 'professor'
  | 'lab-aide';

export type PanelId =
  | 'easter-egg'
  | 'resources'
  | 'milestones'
  | 'goals'
  | 'aqi'
  | 'books-read'
  | 'books-planned'
  | 'extracurriculars'
  | 'internships'
  | 'work-experience'
  | 'subject-stats'
  | 'guide'
  | 'aide-chat';

export interface InteractiveObject {
  id: ObjectId;
  sceneId: 'laboratory';
  label: string;
  /** Compact label for narrow screens (falls back to `label`). */
  shortLabel?: string;
  /** Accessible name for the hotspot (hidden items use a non-spoiling name). */
  accessibleName: string;
  hitbox: Rect;
  interactionTiles: InteractionTarget[];
  panelId: PanelId;
  visibility: 'after-intro' | 'hidden-cue';
  /** Where the visible label sits relative to the hitbox. */
  labelPlacement?: { side: 'above' | 'below'; dx?: number; dy?: number };
}

const up = (x: number, y = 2): InteractionTarget => ({ tile: { x, y }, facing: 'up' });
const down = (x: number, y: number): InteractionTarget => ({ tile: { x, y }, facing: 'down' });
const left = (x: number, y: number): InteractionTarget => ({ tile: { x, y }, facing: 'left' });
const right = (x: number, y: number): InteractionTarget => ({ tile: { x, y }, facing: 'right' });

export const OBJECTS: InteractiveObject[] = [
  {
    id: 'books-read',
    sceneId: 'laboratory',
    label: 'Books Read',
    shortLabel: 'Read',
    accessibleName: 'Left top-right bookshelf: Books Read and recommendations',
    hitbox: { x: 9.05, y: 0.35, width: 1.9, height: 1.6 },
    interactionTiles: [up(9, 2), up(10, 2)],
    panelId: 'books-read',
    visibility: 'after-intro',
    labelPlacement: { side: 'above' },
  },
  {
    id: 'computer',
    sceneId: 'laboratory',
    label: 'Resources',
    shortLabel: 'Links',
    accessibleName: 'Computer: GitHub and resources',
    hitbox: { x: 2.05, y: 0.65, width: 1.9, height: 1.3 },
    interactionTiles: [up(2, 2), up(3, 2)],
    panelId: 'resources',
    visibility: 'after-intro',
    labelPlacement: { side: 'above' },
  },
  {
    id: 'milestones',
    sceneId: 'laboratory',
    label: 'Milestones',
    shortLabel: 'Milestones',
    accessibleName: 'Two Pokedex devices: Milestones',
    hitbox: { x: 4.05, y: 0.9, width: 1.9, height: 1.05 },
    interactionTiles: [up(4, 2), up(5, 2)],
    panelId: 'milestones',
    visibility: 'after-intro',
    labelPlacement: { side: 'above' },
  },
  {
    // Easter egg: the window shows New Delhi's live air quality. Unlabelled.
    id: 'delhi-aqi',
    sceneId: 'laboratory',
    label: '',
    accessibleName: 'Lab window',
    hitbox: { x: 8.05, y: 0.25, width: 0.9, height: 1.7 },
    interactionTiles: [up(8, 2)],
    panelId: 'aqi',
    visibility: 'hidden-cue',
  },
  {
    id: 'books-planned',
    sceneId: 'laboratory',
    label: 'Reading List',
    shortLabel: 'To read',
    accessibleName: 'Right top-right bookshelf: Reading List',
    hitbox: { x: 11.05, y: 0.35, width: 1.9, height: 1.6 },
    interactionTiles: [up(11, 2), up(12, 2)],
    panelId: 'books-planned',
    visibility: 'after-intro',
    labelPlacement: { side: 'above' },
  },
  {
    id: 'extracurriculars',
    sceneId: 'laboratory',
    label: 'Extracurriculars',
    shortLabel: 'Activities',
    accessibleName: 'Capsule machine: Extracurriculars',
    hitbox: { x: 1.05, y: 2.95, width: 1.9, height: 2.75 },
    interactionTiles: [up(1, 6), up(2, 6), left(3, 4), left(3, 5)],
    panelId: 'extracurriculars',
    visibility: 'after-intro',
    labelPlacement: { side: 'below', dx: 0.25 },
  },
  {
    id: 'internships',
    sceneId: 'laboratory',
    label: 'Internships',
    shortLabel: 'Intern',
    accessibleName: 'Left ball: Internships',
    hitbox: { x: 8.05, y: 3.9, width: 0.9, height: 1.05 },
    interactionTiles: [up(8, 5), down(8, 3)],
    panelId: 'internships',
    visibility: 'after-intro',
    labelPlacement: { side: 'above', dx: -0.3 },
  },
  {
    id: 'work-experience',
    sceneId: 'laboratory',
    label: 'Work Experience',
    shortLabel: 'Work',
    accessibleName: 'Middle ball: Work Experience',
    hitbox: { x: 9.05, y: 3.9, width: 0.9, height: 1.05 },
    interactionTiles: [up(9, 5), down(9, 3)],
    panelId: 'work-experience',
    visibility: 'after-intro',
    labelPlacement: { side: 'below', dy: 1.0 },
  },
  {
    id: 'subject-stats',
    sceneId: 'laboratory',
    label: 'Subject Stats',
    shortLabel: 'Stats',
    accessibleName: 'Right ball: Subject Stats',
    hitbox: { x: 10.05, y: 3.9, width: 0.9, height: 1.05 },
    interactionTiles: [up(10, 5), down(10, 3)],
    panelId: 'subject-stats',
    visibility: 'after-intro',
    labelPlacement: { side: 'above', dx: 0.6 },
  },
  {
    id: 'professor',
    sceneId: 'laboratory',
    label: 'Guide',
    shortLabel: 'Guide',
    accessibleName: 'Professor: Guide',
    hitbox: { x: 6.05, y: 2.4, width: 0.9, height: 1.55 },
    interactionTiles: [up(6, 4), right(5, 3), left(7, 3), down(6, 2)],
    panelId: 'guide',
    visibility: 'after-intro',
    labelPlacement: { side: 'above' },
  },
  {
    id: 'goals',
    sceneId: 'laboratory',
    label: 'Current Goals',
    shortLabel: 'Goals',
    accessibleName: 'Clipboards: Current Goals',
    hitbox: { x: 6.05, y: 0.35, width: 1.9, height: 1.6 },
    interactionTiles: [up(6, 2), up(7, 2)],
    panelId: 'goals',
    visibility: 'after-intro',
    labelPlacement: { side: 'above' },
  },
  {
    // Owner's joke character. Unlabelled so the line stays a surprise.
    id: 'lab-aide',
    sceneId: 'laboratory',
    label: '',
    accessibleName: 'Lab assistant',
    hitbox: { x: 2.05, y: 9.4, width: 0.9, height: 1.55 },
    interactionTiles: [up(2, 11), right(1, 10), left(3, 10)],
    panelId: 'aide-chat',
    visibility: 'hidden-cue',
  },
  {
    // The original left-wall analysis machine. Unlabelled; content still to come.
    id: 'easter-egg',
    sceneId: 'laboratory',
    label: '',
    accessibleName: 'Lab analysis machine',
    hitbox: { x: 0.05, y: 0.1, width: 1.9, height: 1.85 },
    interactionTiles: [up(0, 2), up(1, 2)],
    panelId: 'easter-egg',
    visibility: 'hidden-cue',
  },
];

export const ACTIVE_OBJECTS = OBJECTS;

export function getObject(id: ObjectId): InteractiveObject {
  const o = OBJECTS.find((x) => x.id === id);
  if (!o) throw new Error(`Unknown object ${id}`);
  return o;
}
