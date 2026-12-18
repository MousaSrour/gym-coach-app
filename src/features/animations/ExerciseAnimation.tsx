import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/Icon';
import { DEFAULT_LANGUAGE, isLanguage } from '@/i18n/languages';
import type { Motion } from './motion';
import { MUSCLE_COLORS, type WorkedMuscles } from './muscles';
import { Stage } from './stage';

const prefersStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const canShow3D = () => Boolean(document.createElement('canvas').getContext('webgl2'));

/** Plays one exercise on a 3D mannequin, with close-ups, cues and the muscles that work. */
export function ExerciseAnimation({ motion }: { motion: Motion }) {
  const { t, i18n } = useTranslation();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [view, setView] = useState(motion.views[0]);
  const [isPlaying, setIsPlaying] = useState(() => !prefersStill());
  const [isSlow, setIsSlow] = useState(false);
  const [isSupported] = useState(canShow3D);
  // Read by the drawing loop, so that a change does not rebuild the scene.
  const settings = useRef({ view, isPlaying, isSlow, turned: 0 });
  const dragFrom = useRef<{ x: number; turned: number } | null>(null);

  useEffect(() => {
    Object.assign(settings.current, { view, isPlaying, isSlow });
  }, [view, isPlaying, isSlow]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return; // This device can't show 3D.
    const stage = new Stage(canvas, motion);
    const jump = prefersStill();
    let seconds = 0;
    let last = performance.now();
    let frame = 0;

    const draw = (now: number) => {
      const passed = Math.min((now - last) / 1000, 0.1);
      last = now;
      const { view, isPlaying, isSlow, turned } = settings.current;
      if (isPlaying) seconds += passed * (isSlow ? 0.4 : 1);
      stage.render(seconds, view, { turned, glide: jump ? 1 : 1 - Math.exp(-passed * 6) });
      frame = requestAnimationFrame(draw);
    };

    const resizing = new ResizeObserver(() =>
      stage.resize(canvas.clientWidth, canvas.clientHeight),
    );
    resizing.observe(canvas);
    // Saves battery while the animation is scrolled out of sight.
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = performance.now();
      if (entry?.isIntersecting) frame = requestAnimationFrame(draw);
    });
    visibility.observe(canvas);

    return () => {
      cancelAnimationFrame(frame);
      resizing.disconnect();
      visibility.disconnect();
      stage.dispose();
    };
  }, [motion]);

  function startTurning(event: PointerEvent<HTMLCanvasElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragFrom.current = { x: event.clientX, turned: settings.current.turned };
  }
  function turn({ clientX }: PointerEvent) {
    if (!dragFrom.current) return;
    settings.current.turned = dragFrom.current.turned - (clientX - dragFrom.current.x) * 0.5;
  }
  const stopTurning = () => (dragFrom.current = null);

  const cue = view.cue[isLanguage(i18n.language) ? i18n.language : DEFAULT_LANGUAGE];

  if (!isSupported) return <p className="text-stone-600">{t('animation.unsupported')}</p>;

  return (
    <section aria-label={t('animation.label')}>
      <div className="relative overflow-hidden rounded-xl border border-stone-200">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={cue}
          onPointerDown={startTurning}
          onPointerMove={turn}
          onPointerUp={stopTurning}
          onPointerCancel={stopTurning}
          // Sideways turns the figure; up and down still scrolls the page.
          className="block aspect-square w-full cursor-grab touch-pan-y active:cursor-grabbing sm:aspect-4/3"
        />
        <div className="absolute inset-x-2 bottom-2 flex justify-between">
          <button
            type="button"
            aria-label={t(isPlaying ? 'animation.pause' : 'animation.play')}
            onClick={() => setIsPlaying(!isPlaying)}
            className="grid size-12 place-items-center rounded-full bg-white text-brand-700 shadow-sm outline-brand-700 focus-visible:outline-2"
          >
            <Icon name={isPlaying ? 'pause' : 'play'} />
          </button>
          <button
            type="button"
            aria-pressed={isSlow}
            onClick={() => setIsSlow(!isSlow)}
            className="min-h-12 rounded-full bg-white px-4 font-medium text-stone-700 shadow-sm outline-brand-700 focus-visible:outline-2 aria-pressed:bg-brand-700 aria-pressed:text-white"
          >
            {t('animation.slow')}
          </button>
        </div>
      </div>

      <div
        role="group"
        aria-label={t('animation.views')}
        className="mt-3 grid auto-cols-fr grid-flow-col gap-1 rounded-xl bg-stone-200 p-1"
      >
        {motion.views.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={option === view}
            onClick={() => {
              settings.current.turned = 0;
              setView(option);
            }}
            className="min-h-11 rounded-lg px-1 text-sm font-medium text-stone-700 outline-brand-700 focus-visible:outline-2 aria-pressed:bg-white aria-pressed:text-brand-800 sm:text-base"
          >
            {t(`animation.parts.${option.id}`)}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="mt-3 min-h-14 text-lg font-medium">
        {cue}
      </p>

      <dl className="mt-3 space-y-2 empty:hidden">
        <MuscleList kind="main" muscles={motion.muscles} />
        <MuscleList kind="helping" muscles={motion.muscles} />
      </dl>
      <p className="mt-3 text-sm text-stone-600">{t('animation.turnHint')}</p>
    </section>
  );
}

interface MuscleListProps {
  kind: keyof WorkedMuscles;
  muscles: WorkedMuscles;
}

function MuscleList({ kind, muscles }: MuscleListProps) {
  const { t } = useTranslation();
  // A stretch has none.
  if (muscles[kind].length === 0) return null;
  return (
    <div className="relative ps-6">
      <dt className="font-medium">
        <span
          aria-hidden
          className="absolute start-0 top-1 size-4 rounded-full"
          style={{ backgroundColor: MUSCLE_COLORS[kind] }}
        />
        {t(`animation.${kind}`)}
      </dt>
      <dd className="text-stone-600">
        {muscles[kind].map((muscle) => t(`animation.muscles.${muscle}`)).join(', ')}
      </dd>
    </div>
  );
}
