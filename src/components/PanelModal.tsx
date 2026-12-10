import { useEffect, useRef, type ReactNode } from 'react';

interface Props {
  title: string;
  /** Wide screens: dock the window in the page margin beside the room. */
  placement?: { side: 'left' | 'right'; left: number; width: number };
  variant?: 'default' | 'terminal' | 'window';
  onClose: () => void;
  children: ReactNode;
}

/**
 * In-scene mini-window built on the native <dialog> element: modal semantics,
 * inert background, focus containment and Escape-to-close come from the platform.
 * The parent restores focus to the originating object after close.
 */
export function PanelModal({ title, variant = 'default', placement, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = `panel-title-${title.replace(/\W+/g, '-').toLowerCase()}`;

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (!d.open) d.showModal();
    const onCancel = (e: Event) => {
      e.preventDefault();
      onClose();
    };
    d.addEventListener('cancel', onCancel);
    return () => {
      d.removeEventListener('cancel', onCancel);
      if (d.open) d.close();
    };
  }, [onClose]);

  return (
    <dialog
      ref={ref}
      className={`panel panel--${variant} ${placement ? `panel--side panel--side-${placement.side}` : ''}`}
      style={placement ? { left: placement.left, width: placement.width } : undefined}
      aria-labelledby={titleId}
      onClick={(e) => {
        // Clicking the backdrop (the dialog element itself, outside the window) closes it.
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="panel__window">
        <header className="panel__header">
          <h2 id={titleId} className="panel__title">
            {title}
          </h2>
          <button type="button" className="panel__close" onClick={onClose} aria-label="Close window">
            ✕
          </button>
        </header>
        <div className="panel__body">{children}</div>
        <footer className="panel__footer">
          <button type="button" className="btn" onClick={onClose}>
            ◀ Back to lab
          </button>
        </footer>
      </div>
    </dialog>
  );
}

export function PlaceholderBadge({ show }: { show?: boolean }) {
  if (!show) return null;
  return (
    <span className="badge badge--placeholder" title="Development placeholder — replace in src/data/content.ts">
      PLACEHOLDER
    </span>
  );
}

export function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="ext-link" href={href} target="_blank" rel="noopener noreferrer">
      {children} <span aria-hidden="true">↗</span>
      <span className="visually-hidden"> (opens in a new tab)</span>
    </a>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="empty">{children}</p>;
}
