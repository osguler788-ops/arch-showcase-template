import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { FastForward } from '@phosphor-icons/react';
import type { Coordinates, UiLabels } from '../types/project';

interface TransitionPlayerProps {
  overviewImage: string;
  cutawayImage: string;
  focusOrigin: Coordinates;
  ui: UiLabels;
  onComplete: () => void;
}

export function TransitionPlayer({
  overviewImage,
  cutawayImage,
  focusOrigin,
  ui,
  onComplete,
}: TransitionPlayerProps) {
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(onComplete, prefersReduced ? 260 : 1550);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[var(--bg-obsidian)]">
      <motion.img
        src={overviewImage}
        alt=""
        aria-hidden="true"
        initial={{ scale: 1, opacity: 1 }}
        animate={{ scale: 2.65, opacity: 0.15 }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        style={{
          transformOrigin: `${focusOrigin.x}% ${focusOrigin.y}%`,
          willChange: 'transform, opacity',
        }}
        className="absolute inset-0 h-full w-full object-cover select-none"
        draggable={false}
      />

      <motion.img
        src={cutawayImage}
        alt=""
        initial={{ scale: 1.08, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.85, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
        style={{ willChange: 'transform, opacity' }}
        className="absolute inset-0 h-full w-full object-cover select-none md:object-contain"
        draggable={false}
      />

      <div className="safe-bottom safe-x pointer-events-none fixed inset-x-0 bottom-5 z-30 flex items-center justify-between gap-3">
        <div className="mono-panel rounded-full px-4 py-2 text-xs font-medium text-[var(--accent-bright)]">
          {ui.approaching}
        </div>
        <button
          type="button"
          onClick={onComplete}
          className="touch-target mono-btn-ghost pointer-events-auto inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium"
        >
          <span>{ui.skip}</span>
          <FastForward weight="fill" className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
        </button>
      </div>
    </div>
  );
}
