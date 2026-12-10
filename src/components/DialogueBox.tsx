import { PROFESSOR_NAME } from '../data/dialogue';

interface Props {
  index: number;
  lines: string[];
  onNext: () => void;
}

/** Bottom-aligned retro dialogue box used during the professor introduction. */
export function DialogueBox({ index, lines, onNext }: Props) {
  const last = index >= lines.length - 1;
  return (
    <div className="dialogue" role="region" aria-label="Professor dialogue">
      <p className="dialogue__speaker">{PROFESSOR_NAME}</p>
      <p className="dialogue__text" aria-live="polite">
        {lines[index]}
      </p>
      <div className="dialogue__controls">
        <span className="dialogue__progress" aria-hidden="true">
          {index + 1}/{lines.length}
        </span>
        <span className="dialogue__hint">{last ? 'Scroll once more or press' : 'Scroll or press'}</span>
        <button type="button" className="btn btn--primary" onClick={onNext}>
          {last ? 'Start exploring ▶' : 'Next ▼'}
        </button>
      </div>
    </div>
  );
}
