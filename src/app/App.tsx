import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { legsAt } from '../art/walkCycle';
import { AmbientBackdrop, GameCanvas, useScreenSize, type SpriteSpec } from '../components/GameCanvas';
import { sideForObject, sideLayout } from './sideLayout';
import { DialogueBox } from '../components/DialogueBox';
import { HOTSPOT_OBJECTS, Hotspots } from '../components/Hotspots';
import { PanelModal } from '../components/PanelModal';
import { content } from '../data/content';
import { INTRO_DIALOGUE } from '../data/dialogue';
import { EXTERIOR_NPCS, LAB_NPCS, WORLD, labGrid } from '../data/labMap';
import { labCameraY } from '../engine/camera';
import { getObject, type ObjectId } from '../data/registry';
import { DIALOGUE_LINES, introFrame, nextIntroProgress, progressForDialogue } from '../engine/introTimeline';
import { findRoute } from '../engine/pathfinding';
import { facingBetween, type Facing } from '../engine/types';
import { scrollProgress, scrollToProgress, useIntroScroll, useMediaQuery } from '../engine/useIntroScroll';
import { useRouteWalker } from '../engine/useRouteWalker';
import {
  ActivitiesPanel,
  AideChatPanel,
  AqiPanel,
  BooksReadPanel,
  EasterEggPanel,
  ExperiencePanel,
  GoalsPanel,
  GuidePanel,
  MilestonesPanel,
  ReadingListPanel,
  ResourcesPanel,
  SubjectStatsPanel,
} from '../panels/Panels';
import { gameReducer, initialState } from './stateMachine';

const ACK_DELAY_MS = 700;

export function App() {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const scroll = useIntroScroll(!state.unlocked);
  const frame = introFrame(scroll.progress, scroll.forward);
  const [announcement, setAnnouncement] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [busyFlash, setBusyFlash] = useState(false);
  const { screenWidth, viewportWidth } = useScreenSize();

  const hotspotRefs = useRef(new Map<ObjectId, HTMLButtonElement>());
  const originRef = useRef<HTMLElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const focusAfterUnlock = useRef(false);

  // Start every visit at the beginning of the story.
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
  }, []);

  // Intro phases follow scroll progress until exploration unlocks.
  useEffect(() => {
    if (!state.unlocked) dispatch({ type: 'INTRO_PHASE', phase: frame.phase });
  }, [frame.phase, state.unlocked]);

  const unlock = useCallback((moveFocus: boolean) => {
    focusAfterUnlock.current = moveFocus;
    dispatch({ type: 'UNLOCK' });
  }, []);

  useEffect(() => {
    if (!state.unlocked) return;
    setAnnouncement('Exploration unlocked. Select any marked object in the laboratory.');
    window.scrollTo(0, 0);
    if (focusAfterUnlock.current) hotspotRefs.current.get('professor')?.focus();
  }, [state.unlocked]);

  // Final dialogue acknowledgement by "scrolling once more" at the very end.
  const lastLineAt = useRef<number | null>(null);
  const onLastLine = !state.unlocked && frame.dialogueIndex === DIALOGUE_LINES - 1;
  useEffect(() => {
    if (!onLastLine) {
      lastLineAt.current = null;
      return;
    }
    lastLineAt.current ??= performance.now();
    const tryAck = () => {
      if (lastLineAt.current !== null && performance.now() - lastLineAt.current > ACK_DELAY_MS && scrollProgress() >= 0.995) {
        unlock(false);
      }
    };
    const onWheel = (e: WheelEvent) => e.deltaY > 0 && tryAck();
    const onKey = (e: KeyboardEvent) => ['ArrowDown', 'PageDown', 'End', ' '].includes(e.key) && tryAck();
    let touchY: number | null = null;
    const onTouchStart = (e: TouchEvent) => (touchY = e.touches[0]?.clientY ?? null);
    const onTouchMove = (e: TouchEvent) => {
      if (touchY !== null && touchY - (e.touches[0]?.clientY ?? touchY) > 40) {
        touchY = null;
        tryAck();
      }
    };
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('keydown', onKey);
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, [onLastLine, unlock]);

  const nextDialogue = useCallback(() => {
    const i = frame.dialogueIndex ?? 0;
    if (i >= DIALOGUE_LINES - 1) unlock(true);
    else scrollToProgress(progressForDialogue(i + 1), !reducedMotion);
  }, [frame.dialogueIndex, reducedMotion, unlock]);

  // Movement along routes.
  const walkerCallbacks = useMemo(
    () => ({
      onStep: (token: number, tile: { x: number; y: number }, facing: Facing) => dispatch({ type: 'STEP', token, tile, facing }),
      onArrive: (token: number) => dispatch({ type: 'ARRIVE', token }),
    }),
    [],
  );
  const { pose, nearestTile } = useRouteWalker(state.route, walkerCallbacks);

  const select = useCallback(
    (id: ObjectId, origin: HTMLElement | null) => {
      if (state.phase === 'WALKING_TO_OBJECT') {
        setBusyFlash(true);
        setTimeout(() => setBusyFlash(false), 400);
        return;
      }
      if (state.phase !== 'EXPLORATION_IDLE') return;
      originRef.current = origin;
      const obj = getObject(id);
      const route = findRoute(labGrid, state.trainer.tile, obj.interactionTiles);
      dispatch({ type: 'SELECT', objectId: id, route, instant: reducedMotion });
      setAnnouncement(route.ok ? `Walking to ${obj.label || 'the machine'}.` : `No path to ${obj.label || 'that object'}.`);
    },
    [state.phase, state.trainer.tile, reducedMotion],
  );

  const cancelWalk = useCallback(() => {
    const at = nearestTile();
    if (at) dispatch({ type: 'CANCEL_WALK', tile: at.tile, facing: at.facing });
    setAnnouncement('Walk cancelled.');
  }, [nearestTile]);

  useEffect(() => {
    if (state.phase !== 'WALKING_TO_OBJECT') return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && cancelWalk();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [state.phase, cancelWalk]);

  // Return focus to the originating object after a window closes.
  const prevPhase = useRef(state.phase);
  useEffect(() => {
    if (prevPhase.current === 'PANEL_OPEN' && state.phase === 'EXPLORATION_IDLE') {
      const el = originRef.current;
      if (el && document.contains(el)) el.focus();
    }
    prevPhase.current = state.phase;
  }, [state.phase]);

  const closePanel = useCallback(() => dispatch({ type: 'CLOSE_PANEL' }), []);

  // ── Rendering ──────────────────────────────────────────────────────────
  const scene = state.unlocked ? 'laboratory' : frame.scene;
  const walking = state.phase === 'WALKING_TO_OBJECT' && pose !== null;
  const trainer: SpriteSpec = state.unlocked
    ? walking
      ? { id: 'trainer', look: 'trainer', x: pose.x, y: pose.y, facing: pose.facing, legs: legsAt(pose.distance, true) }
      : { id: 'trainer', look: 'trainer', x: state.trainer.tile.x, y: state.trainer.tile.y, facing: state.trainer.facing, legs: 'stand' }
    : {
        id: 'trainer',
        look: 'trainer',
        x: frame.trainer.x,
        y: frame.trainer.y,
        facing: frame.trainer.facing,
        legs: legsAt(frame.trainer.distance, scroll.moving),
      };

  // NPCs turn to face the trainer while their window is open.
  const sprites: SpriteSpec[] =
    scene === 'laboratory'
      ? [
          ...LAB_NPCS.map((n) => ({
            id: n.id,
            look: n.look,
            x: n.tile.x,
            y: n.tile.y,
            facing: n.objectId && state.panel === n.objectId ? facingBetween(n.tile, state.trainer.tile) : n.facing,
            legs: 'stand' as const,
          })),
          trainer,
        ]
      : [...EXTERIOR_NPCS.map((n) => ({ ...n, legs: 'stand' as const })), trainer];

  const panelObject = state.panel ? getObject(state.panel) : null;
  const cameraY = scene === 'laboratory' ? labCameraY(trainer.y) : 0;
  const layout =
    state.phase === 'PANEL_OPEN' && panelObject
      ? sideLayout(viewportWidth, screenWidth, sideForObject(panelObject.hitbox.x + panelObject.hitbox.width / 2, WORLD.width))
      : null;

  return (
    <div className={`app ${state.unlocked ? 'app--explore' : 'app--intro'} ${reducedMotion ? 'app--reduced' : ''}`}>
      <div className="scroll-spacer" style={{ height: state.unlocked ? 0 : '1000vh' }} aria-hidden="true" />

      <main className="stage">
        <AmbientBackdrop scene={scene} />
        <h1 className="visually-hidden">Portfolio Laboratory — an interactive retro RPG portfolio</h1>
        <div className="device" style={{ width: screenWidth, transform: layout?.shift ? `translateX(${layout.shift}px)` : undefined }}>
        <section
          className={`screen ${walking ? 'screen--busy' : ''} ${busyFlash ? 'screen--flash' : ''}`}
          aria-label={state.unlocked ? 'Laboratory' : 'Introduction'}
          aria-busy={walking || undefined}
        >
          <GameCanvas scene={scene} sprites={sprites} label={sceneDescription(scene)} cameraY={cameraY} />

          {!state.unlocked && <div className="fade" style={{ opacity: frame.fade }} aria-hidden="true" />}

          {state.unlocked && (
            <Hotspots
              cameraY={cameraY}
              busy={walking}
              activeId={state.route?.objectId ?? state.panel}
              onSelect={select}
              registerRef={(id, el) => {
                if (el) hotspotRefs.current.set(id, el);
                else hotspotRefs.current.delete(id);
              }}
            />
          )}

          <div className="hud">
            {!state.unlocked && (
              <button type="button" className="btn btn--small" onClick={() => unlock(true)}>
                Skip intro ▶▶
              </button>
            )}
            {walking && (
              <span className="busy-pill">
                Walking… <button type="button" className="btn btn--tiny" onClick={cancelWalk}>Cancel</button>
              </span>
            )}
            {state.unlocked && (
              <ObjectMenu
                open={menuOpen}
                setOpen={setMenuOpen}
                buttonRef={menuButtonRef}
                onPick={(id) => {
                  setMenuOpen(false);
                  select(id, menuButtonRef.current);
                }}
              />
            )}
          </div>

          {state.notice && (
            <div className="notice" role="alert">
              <p>Your trainer can't find a path to {getObject(state.notice.objectId).label || 'that object'}.</p>
              <button type="button" className="btn btn--small" onClick={() => dispatch({ type: 'OPEN_DIRECT', objectId: state.notice!.objectId })}>
                Open it anyway
              </button>
              <button type="button" className="btn btn--small" onClick={() => dispatch({ type: 'DISMISS_NOTICE' })}>
                Dismiss
              </button>
            </div>
          )}
        </section>

        {/* Overlaid on the screen in landscape; flows below it on portrait phones. */}
        <div className="overlay-ui">
          {!state.unlocked && frame.dialogueIndex === null && (
            <div className="journey-controls">
              <span>{frame.scene === 'exterior' ? 'Outside the laboratory' : 'Inside the laboratory'}</span>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => scrollToProgress(nextIntroProgress(scroll.progress), !reducedMotion)}
              >
                {frame.scene === 'exterior' ? (scroll.progress < 0.28 ? 'Walk to the door' : 'Enter the lab') : 'Meet the professor'}
              </button>
            </div>
          )}
          {!state.unlocked && frame.showScrollHint && (
            <div className="scroll-hint">
              <span>Scroll to enter the lab</span>
              <span className="scroll-hint__arrow" aria-hidden="true">
                ▼
              </span>
            </div>
          )}
          {!state.unlocked && frame.dialogueIndex !== null && (
            <DialogueBox index={frame.dialogueIndex} lines={INTRO_DIALOGUE} onNext={nextDialogue} />
          )}
        </div>
        </div>
      </main>

      <p className="visually-hidden" aria-live="polite">
        {announcement}
      </p>

      {state.phase === 'PANEL_OPEN' && panelObject && (
        <PanelModal
          title={panelTitle(panelObject.id, panelObject.label)}
          variant={panelObject.id === 'computer' ? 'terminal' : panelObject.id === 'delhi-aqi' ? 'window' : 'default'}
          placement={layout?.mode === 'side' ? { side: layout.side, left: layout.panelLeft, width: layout.panelWidth } : undefined}
          onClose={closePanel}
        >
          {renderPanel(panelObject.id)}
        </PanelModal>
      )}
    </div>
  );
}

function sceneDescription(scene: string) {
  if (scene === 'exterior') return 'A grassy town with FireRed trees, fences and the yellow-brick laboratory. The red trainer walks towards its central door.';
  return 'The original FireRed laboratory: analysis machine and computer at the top left, two Pokedex devices, goal clipboards and a window at the top, two bookshelves at the top right, capsule machine on the left, three balls on the right, professor in the centre and assistants near the entrance.';
}

function panelTitle(id: ObjectId, label: string) {
  if (id === 'easter-egg') return content.easterEgg.title;
  if (id === 'professor') return 'Professor’s Guide';
  if (id === 'lab-aide') return content.labAide.name;
  if (id === 'delhi-aqi') return 'Delhi AQI';
  return label;
}

function renderPanel(id: ObjectId) {
  switch (id) {
    case 'computer':
      return <ResourcesPanel content={content} />;
    case 'milestones':
      return <MilestonesPanel content={content} />;
    case 'goals':
      return <GoalsPanel content={content} />;
    case 'delhi-aqi':
      return <AqiPanel />;
    case 'books-read':
      return <BooksReadPanel content={content} />;
    case 'books-planned':
      return <ReadingListPanel content={content} />;
    case 'extracurriculars':
      return <ActivitiesPanel items={content.extracurriculars} />;
    case 'internships':
      return <ExperiencePanel items={content.internships} kind="internship" />;
    case 'work-experience':
      return <ExperiencePanel items={content.workExperience} kind="work experience" emptyText="No full-time roles yet. See the left ball for internships, and the computer for projects." />;
    case 'subject-stats':
      return <SubjectStatsPanel content={content} />;
    case 'easter-egg':
      return <EasterEggPanel content={content} />;
    case 'professor':
      return <GuidePanel />;
    case 'lab-aide':
      return <AideChatPanel content={content} />;
    default:
      return null;
  }
}

function ObjectMenu({
  open,
  setOpen,
  buttonRef,
  onPick,
}: {
  open: boolean;
  setOpen: (v: boolean) => void;
  buttonRef: React.RefObject<HTMLButtonElement | null>;
  onPick: (id: ObjectId) => void;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector('button')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, setOpen, buttonRef]);

  const items = HOTSPOT_OBJECTS;
  return (
    <div className="menu">
      <button
        ref={buttonRef}
        type="button"
        className="btn btn--small"
        aria-expanded={open}
        aria-controls="object-menu"
        aria-label="Menu: list of laboratory objects"
        onClick={() => setOpen(!open)}
      >
        ☰<span className="menu__text"> Menu</span>
      </button>
      {open && (
        <div id="object-menu" ref={listRef} className="menu__list" aria-label="Laboratory objects">
          <ul>
            {items.map((o) => (
              <li key={o.id}>
                <button type="button" className="menu__item" onClick={() => onPick(o.id)}>
                  ▸ {o.label || o.accessibleName}
                </button>
              </li>
            ))}
          </ul>
          <p className="menu__note">
            FireRed game graphics. Not affiliated with or endorsed by Nintendo, Game Freak or The Pokémon Company.
          </p>
        </div>
      )}
    </div>
  );
}
