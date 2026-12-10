import type { CSSProperties } from 'react';
import { WORLD } from '../data/labMap';
import { ACTIVE_OBJECTS, type InteractiveObject, type ObjectId } from '../data/registry';
import type { Rect } from '../engine/types';
import { NATIVE_H, NATIVE_W, T } from '../art/manifest';

/** Converts a world-tile rect into percentages of the screen: the one camera transform. */
export function rectStyle(r: Rect, cameraY = 0): CSSProperties {
  return {
    left: `${(r.x * T / NATIVE_W) * 100}%`,
    top: `${((r.y * T - cameraY) / NATIVE_H) * 100}%`,
    width: `${(r.width * T / NATIVE_W) * 100}%`,
    height: `${(r.height * T / NATIVE_H) * 100}%`,
  };
}

// Professor first so keyboard users meet the guide first; unlabelled surprises last.
const ORDER: ObjectId[] = [
  'professor',
  'computer',
  'milestones',
  'goals',
  'delhi-aqi',
  'books-read',
  'books-planned',
  'extracurriculars',
  'internships',
  'work-experience',
  'subject-stats',
  'lab-aide',
  'easter-egg',
];
export const HOTSPOT_OBJECTS: InteractiveObject[] = ORDER.map((id) => ACTIVE_OBJECTS.find((o) => o.id === id)!).filter(Boolean);

interface Props {
  cameraY: number;
  busy: boolean;
  activeId: ObjectId | null;
  onSelect: (id: ObjectId, el: HTMLElement) => void;
  registerRef: (id: ObjectId, el: HTMLButtonElement | null) => void;
}

export function Hotspots({ cameraY, busy, activeId, onSelect, registerRef }: Props) {
  return (
    <div className={`hotspots ${busy ? 'hotspots--busy' : ''}`}>
      {HOTSPOT_OBJECTS.map((o) => (
        <button
          key={o.id}
          ref={(el) => registerRef(o.id, el)}
          type="button"
          className={`hotspot hotspot--${o.visibility} ${activeId === o.id ? 'hotspot--active' : ''}`}
          style={{ ...rectStyle(o.hitbox, cameraY), display: o.hitbox.y * T >= cameraY + NATIVE_H || (o.hitbox.y + o.hitbox.height) * T <= cameraY ? 'none' : undefined }}
          aria-label={o.accessibleName}
          aria-disabled={busy || undefined}
          data-object-id={o.id}
          onClick={(e) => onSelect(o.id, e.currentTarget)}
        />
      ))}
      {HOTSPOT_OBJECTS.filter((o) => o.label && o.labelPlacement).map((o) => {
        const { side, dx = 0, dy = 0 } = o.labelPlacement!;
        const cx = o.hitbox.x + o.hitbox.width / 2 + dx;
        let y = (side === 'above' ? o.hitbox.y : o.hitbox.y + o.hitbox.height) + dy - cameraY / T;
        if ((o.hitbox.y + o.hitbox.height) * T <= cameraY || o.hitbox.y * T >= cameraY + NATIVE_H) return null;
        // Objects against the back wall: a label above them would leave the screen, so it hangs just inside the top edge.
        const atTopEdge = side === 'above' && y < 1;
        if (atTopEdge) y = 0.1;
        return (
          <span
            key={`label-${o.id}`}
            className={`obj-label obj-label--${atTopEdge ? 'below' : side} ${cx > WORLD.width - 2 ? 'obj-label--right-edge' : ''}`}
            aria-hidden="true"
            style={{ left: `${(cx * T / NATIVE_W) * 100}%`, top: `${(y * T / NATIVE_H) * 100}%` }}
          >
            <span className="obj-label__full">{o.label}</span>
            <span className="obj-label__short">{o.shortLabel ?? o.label}</span>
          </span>
        );
      })}
    </div>
  );
}
