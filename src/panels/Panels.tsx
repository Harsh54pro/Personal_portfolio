import { useEffect, useState } from 'react';
import { Empty, ExternalLink, PlaceholderBadge } from '../components/PanelModal';
import type { Activity, Book, Experience, GoalPeriod, Photo, PortfolioContent } from '../data/contentTypes';
import { INTRO_DIALOGUE, PROFESSOR_NAME } from '../data/dialogue';
import { ACTIVE_OBJECTS } from '../data/registry';
import { isSafePhotoFile, isSafeUrl, photoUrl, safeLinks } from '../data/validate';
import { AQI_SOURCE, AqiError, fetchDelhiAqi, formatIst, isStale, usAqiCategory, type AqiReading } from '../services/aqi';

type C = { content: PortfolioContent };

/* ── Computer: Resources (retro terminal) ─────────────────────────────── */
export function ResourcesPanel({ content }: C) {
  return (
    <div className="terminal">
      <p className="terminal__prompt">&gt; ls ./resources</p>
      {content.resources.length === 0 && <Empty>No resources added yet.</Empty>}
      <ul className="terminal__list">
        {content.resources.map((r, i) => (
          <li key={i}>
            <span className="terminal__label">
              {r.url && isSafeUrl(r.url) ? <ExternalLink href={r.url}>{r.label}</ExternalLink> : r.label}
            </span>{' '}
            <PlaceholderBadge show={r.placeholder} />
            {r.dates && <span className="terminal__dates">{r.dates}</span>}
            {r.description && <p className="terminal__desc">{r.description}</p>}
            {!!r.points?.length && (
              <ul className="terminal__points">
                {r.points.map((pt, j) => (
                  <li key={j}>{pt}</li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
      <p className="terminal__prompt terminal__cursor">&gt; _</p>
    </div>
  );
}

/* ── Orange devices: Milestones (timeline) ────────────────────────────── */
export function MilestonesPanel({ content }: C) {
  if (content.milestones.length === 0) return <Empty>No milestones added yet.</Empty>;
  return (
    <ol className="timeline">
      {content.milestones.map((m, i) => (
        <li key={i} className="timeline__item">
          <div className="timeline__date">{m.date ?? '—'}</div>
          <div>
            <h3 className="card__title">
              {m.title} <PlaceholderBadge show={m.placeholder} />
            </h3>
            {m.description && <p>{m.description}</p>}
            {m.evidence && isSafeUrl(m.evidence.url) && <ExternalLink href={m.evidence.url}>{m.evidence.label}</ExternalLink>}
          </div>
        </li>
      ))}
    </ol>
  );
}

/* ── Hanging notes: Current Goals (weekly / monthly) ─────────────────── */
const STATUS_TEXT = { 'not-started': 'Not started', 'in-progress': 'In progress', done: 'Done' } as const;

export function GoalsPanel({ content }: C) {
  const [period, setPeriod] = useState<GoalPeriod>('monthly');
  const items = content.goals.items.filter((g) => g.period === period);
  return (
    <div>
      <div className="tabs" role="tablist" aria-label="Goal period">
        {(['monthly', 'weekly'] as const).map((p) => (
          <button
            key={p}
            role="tab"
            type="button"
            aria-selected={period === p}
            className={`tab ${period === p ? 'tab--active' : ''}`}
            onClick={() => setPeriod(p)}
          >
            {p === 'weekly' ? 'This week' : 'This month'}
          </button>
        ))}
      </div>
      <p className="meta">Last updated: {content.goals.updatedAt}</p>
      {items.length === 0 ? (
        <Empty>No {period} goals set.</Empty>
      ) : (
        <ul className="note-list">
          {items.map((g, i) => (
            <li key={i} className={`note note--${g.status}`}>
              <span className="note__check" aria-hidden="true">
                {g.status === 'done' ? '☑' : '☐'}
              </span>
              <div>
                <strong>{g.title}</strong> <PlaceholderBadge show={g.placeholder} />
                <div className="meta">{STATUS_TEXT[g.status]}</div>
                {g.description && <p>{g.description}</p>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ── Window: Delhi AQI ────────────────────────────────────────────────── */
type AqiState = { kind: 'loading' } | { kind: 'ok'; reading: AqiReading } | { kind: 'error'; message: string };

export function AqiPanel() {
  const [state, setState] = useState<AqiState>({ kind: 'loading' });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setState({ kind: 'loading' });
    fetchDelhiAqi({ signal: controller.signal })
      .then((reading) => !controller.signal.aborted && setState({ kind: 'ok', reading }))
      .catch((e: unknown) => {
        if (controller.signal.aborted) return;
        setState({ kind: 'error', message: e instanceof AqiError ? e.message : 'Air-quality data is unavailable.' });
      });
    return () => controller.abort();
  }, [attempt]);

  return (
    <div className="aqi" aria-live="polite">
      <p className="meta">City: New Delhi, India (always — never your location)</p>
      {state.kind === 'loading' && <p className="aqi__loading">Looking out of the window…</p>}
      {state.kind === 'error' && (
        <div className="aqi__error">
          <p>
            <strong>AQI unavailable.</strong> {state.message}
          </p>
          <button type="button" className="btn" onClick={() => setAttempt((a) => a + 1)}>
            Try again
          </button>
        </div>
      )}
      {state.kind === 'ok' && <AqiReadingView reading={state.reading} />}
      <p className="meta">
        Source: <ExternalLink href={AQI_SOURCE.url}>Open-Meteo</ExternalLink> (CAMS / Copernicus model data, CC BY 4.0).
      </p>
    </div>
  );
}

function AqiReadingView({ reading }: { reading: AqiReading }) {
  const cat = usAqiCategory(reading.index);
  const stale = isStale(reading);
  return (
    <div>
      <div className="aqi__value" style={{ borderColor: cat.color }}>
        <span className="aqi__number">{reading.index}</span>
        <span className="aqi__category" style={{ background: cat.color }}>
          {reading.category}
        </span>
      </div>
      {stale && (
        <p className="aqi__stale" role="status">
          ⚠ Stale: this reading is more than 3 hours old.
        </p>
      )}
      <dl className="facts">
        <dt>Scale</dt>
        <dd>{reading.scale} — categories shown are US EPA categories</dd>
        <dt>Data time</dt>
        <dd>{formatIst(reading.observedAt)} (hourly model value)</dd>
        <dt>Fetched</dt>
        <dd>{formatIst(reading.fetchedAt)}</dd>
        {reading.pm25 !== undefined && (
          <>
            <dt>PM2.5</dt>
            <dd>{reading.pm25} µg/m³</dd>
          </>
        )}
        {reading.pm10 !== undefined && (
          <>
            <dt>PM10</dt>
            <dd>{reading.pm10} µg/m³</dd>
          </>
        )}
        <dt>Coverage</dt>
        <dd>{reading.coverage}</dd>
      </dl>
    </div>
  );
}

/* ── Bookshelves ──────────────────────────────────────────────────────── */
function BookItem({ b }: { b: Book }) {
  return (
    <li className="book">
      <div className="book__spine" aria-hidden="true" />
      <div>
        <strong>{b.title}</strong> <span className="meta">by {b.author}</span> <PlaceholderBadge show={b.placeholder} />
        {b.rating && (
          <div className="meta">
            Owner rating: {b.rating.value} / {b.rating.scale}
          </div>
        )}
        {b.recommendation && <p>Recommendation: {b.recommendation}</p>}
        {b.notes && <p className="meta">{b.notes}</p>}
      </div>
    </li>
  );
}

export function BooksReadPanel({ content }: C) {
  const read = content.books.filter((b) => b.status === 'read');
  return read.length === 0 ? (
    <Empty>No finished books listed yet.</Empty>
  ) : (
    <ul className="book-list">
      {read.map((b, i) => (
        <BookItem key={i} b={b} />
      ))}
    </ul>
  );
}

export function ReadingListPanel({ content }: C) {
  const reading = content.books.filter((b) => b.status === 'reading');
  const planned = content.books.filter((b) => b.status === 'planned');
  return (
    <div>
      <h3 className="section-title">Currently reading</h3>
      {reading.length === 0 ? (
        <Empty>Nothing in progress.</Empty>
      ) : (
        <ul className="book-list">
          {reading.map((b, i) => (
            <BookItem key={i} b={b} />
          ))}
        </ul>
      )}
      <h3 className="section-title">Up next</h3>
      {planned.length === 0 ? (
        <Empty>No planned books yet.</Empty>
      ) : (
        <ul className="book-list">
          {planned.map((b, i) => (
            <BookItem key={i} b={b} />
          ))}
        </ul>
      )}
    </div>
  );
}

/* ── Experience cards (internships, work experience) ─────────────────── */
export function ExperiencePanel({ items, kind, emptyText }: { items: Experience[]; kind: string; emptyText?: string }) {
  if (items.length === 0) return <Empty>{emptyText ?? `No ${kind} entries yet.`}</Empty>;
  return (
    <div className="cards">
      {items.map((e, i) => (
        <article key={i} className="card">
          <h3 className="card__title">
            {e.title} <PlaceholderBadge show={e.placeholder} />
          </h3>
          <p className="meta">
            {e.organization}
            {e.role ? ` · ${e.role}` : ''}
            {dateRange(e.start, e.end)}
          </p>
          {e.summary && <p>{e.summary}</p>}
          {!!e.contributions?.length && (
            <ul className="bullets">
              {e.contributions.map((c, j) => (
                <li key={j}>{c}</li>
              ))}
            </ul>
          )}
          {!!e.outcomes?.length && (
            <ul className="bullets bullets--outcomes">
              {e.outcomes.map((c, j) => (
                <li key={j}>{c}</li>
              ))}
            </ul>
          )}
          {!!e.tools?.length && <p className="chips">{e.tools.map((t) => <span key={t} className="chip">{t}</span>)}</p>}
          <LinkRow links={safeLinks(e.links)} />
        </article>
      ))}
    </div>
  );
}

export function ActivitiesPanel({ items }: { items: Activity[] }) {
  if (items.length === 0) return <Empty>No activities listed yet.</Empty>;
  return (
    <div className="cards">
      {items.map((a, i) => (
        <article key={i} className="card">
          <h3 className="card__title">
            {a.title} <PlaceholderBadge show={a.placeholder} />
          </h3>
          <p className="meta">{[a.role, a.dates].filter(Boolean).join(' · ')}</p>
          {a.description && <p>{a.description}</p>}
          {!!a.achievements?.length && (
            <ul className="bullets">
              {a.achievements.map((c, j) => (
                <li key={j}>{c}</li>
              ))}
            </ul>
          )}
          <PhotoStrip photos={a.photos} />
          <LinkRow links={safeLinks(a.links)} />
        </article>
      ))}
    </div>
  );
}

/** " · Jan 2026 – Mar 2026", or " · from Apr 2024" when no end date was supplied. */
function dateRange(start?: string, end?: string): string {
  if (start && end) return ` · ${start} – ${end}`;
  if (start) return ` · from ${start}`;
  return end ? ` · until ${end}` : '';
}

function PhotoStrip({ photos }: { photos?: Photo[] }) {
  const list = (photos ?? []).filter((p) => isSafePhotoFile(p.file));
  if (list.length === 0) return null;
  return (
    <div className="photos">
      {list.map((p) => (
        <figure key={p.file} className="photo">
          <img src={photoUrl(p.file)} alt={p.caption} loading="lazy" />
          <figcaption>{p.caption}</figcaption>
        </figure>
      ))}
    </div>
  );
}

function LinkRow({ links }: { links: { label: string; url: string }[] }) {
  if (links.length === 0) return null;
  return (
    <p className="link-row">
      {links.map((l) => (
        <ExternalLink key={l.url} href={l.url}>
          {l.label}
        </ExternalLink>
      ))}
    </p>
  );
}

/* ── Ball: Subject Stats ─────────────────────────────────────────────── */
export function SubjectStatsPanel({ content }: C) {
  if (content.subjects.length === 0) return <Empty>No subjects listed yet.</Empty>;
  return (
    <div className="stats">
      {content.subjects.map((s, i) => (
        <div key={i} className="stat">
          <div className="stat__head">
            <strong>{s.name}</strong> <PlaceholderBadge show={s.placeholder} />
            {s.stat && (
              <span className="stat__value">
                {s.stat.value}/{s.stat.scale}
              </span>
            )}
          </div>
          {s.stat ? (
            <>
              <div
                className="stat__bar"
                role="meter"
                aria-valuemin={0}
                aria-valuemax={s.stat.scale}
                aria-valuenow={s.stat.value}
                aria-label={`${s.name} stat`}
              >
                <span style={{ width: `${(s.stat.value / s.stat.scale) * 100}%` }} />
              </div>
              <p className="meta">Criteria: {s.stat.criteria}</p>
            </>
          ) : null}
          {!!s.topics?.length && <p className="chips">{s.topics.map((t) => <span key={t} className="chip">{t}</span>)}</p>}
          {s.evidence && <p>{s.evidence}</p>}
        </div>
      ))}
    </div>
  );
}

/* ── Hidden machine ───────────────────────────────────────────────────── */
export function EasterEggPanel({ content }: C) {
  return (
    <div className="egg">
      <p>
        {content.easterEgg.body} <PlaceholderBadge show={content.easterEgg.placeholder} />
      </p>
    </div>
  );
}

/* ── Lab assistant (owner's joke character) ──────────────────────────── */
export function AideChatPanel({ content }: C) {
  return (
    <div className="guide__speech">
      {content.labAide.lines.map((l, i) => (
        <p key={i}>{l}</p>
      ))}
      <PlaceholderBadge show={content.labAide.placeholder} />
    </div>
  );
}

/* ── Professor: Guide ─────────────────────────────────────────────────── */
export function GuidePanel() {
  const objects = ACTIVE_OBJECTS.filter((o) => o.visibility === 'after-intro' && o.id !== 'professor');
  return (
    <div className="guide">
      <div className="guide__speech">
        <span className="dialogue__speaker">{PROFESSOR_NAME}</span>
        {INTRO_DIALOGUE.map((l, i) => (
          <p key={i}>{l}</p>
        ))}
      </div>
      <h3 className="section-title">What's in the lab</h3>
      <ul className="guide__list">
        {objects.map((o) => (
          <li key={o.id}>
            <strong>{o.label}</strong> — {GUIDE_TEXT[o.id] ?? ''}
          </li>
        ))}
      </ul>
      <p className="meta">Tip: the Menu button lists every object if you prefer a list. Some things in the lab aren't labelled…</p>
    </div>
  );
}

const GUIDE_TEXT: Record<string, string> = {
  'books-read': 'the green bookshelf holds books already read, with recommendations.',
  computer: 'the blue computer holds GitHub and other links.',
  milestones: 'the orange device on the yellow table records milestones achieved so far.',
  'delhi-aqi': 'the first grey machine is an air sensor showing New Delhi’s air quality.',
  'books-planned': 'the blue cabinet holds what is being read now and what is next.',
  extracurriculars: 'the big capsule machine covers activities beyond the classroom.',
  internships: 'the left ball on the glass table: internships.',
  'work-experience': 'the middle ball: work experience.',
  'subject-stats': 'the right ball: subjects and skills.',
  goals: 'my assistant by the cabinets keeps this month’s and this week’s goals.',
};
