import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Compass, Info, Stack, X } from '@phosphor-icons/react';
import type { Coordinates, CutawayPin, UiLabels } from '../types/project';
import { StageViewport } from './StageViewport';

interface CutawayViewProps {
  projectName: string;
  ui: UiLabels;
  cutawayImage: string;
  cutawayPortraitImage?: string;
  hasPortraitCutaway?: boolean;
  manifestoTitle: string;
  manifestoLead: string;
  manifestoPillars: Array<{ label: string; text: string }>;
  pins: CutawayPin[];
  setupMode?: boolean;
  onSetupPick?: (coords: Coordinates) => void;
  onSelectPin: (pinId: string, initialTab?: 'pano' | 'materials') => void;
  onStartTour: () => void;
}

export function CutawayView({
  projectName,
  ui,
  cutawayImage,
  cutawayPortraitImage,
  hasPortraitCutaway = false,
  manifestoTitle,
  manifestoLead,
  manifestoPillars,
  pins,
  setupMode = false,
  onSetupPick,
  onSelectPin,
  onStartTour,
}: CutawayViewProps) {
  const [aboutOpen, setAboutOpen] = useState(false);
  const [isPortraitScreen, setIsPortraitScreen] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 767px) and (orientation: portrait)').matches
      : false,
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px) and (orientation: portrait)');
    const handler = (e: MediaQueryListEvent) => setIsPortraitScreen(e.matches);
    setIsPortraitScreen(mq.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const usePortraitMedia = Boolean(isPortraitScreen && hasPortraitCutaway && cutawayPortraitImage);
  const activeImage = usePortraitMedia && cutawayPortraitImage ? cutawayPortraitImage : cutawayImage;

  return (
    <div className="flex h-full w-full flex-col bg-[var(--bg-obsidian)] md:relative md:block">
      <div className="relative min-h-0 flex-1 md:h-full md:w-full">
        <StageViewport
          mobileFocusX={50}
          isPortraitAsset={usePortraitMedia}
          setupMode={setupMode}
          onSetupPick={onSetupPick}
        >
          <img
            src={activeImage}
            alt={projectName}
            className="h-full w-full object-cover select-none"
            draggable={false}
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,transparent_54%,rgba(0,0,0,0.48)_100%)]"
          />

          {pins.map((pin) => {
            const coords =
              usePortraitMedia && pin.portraitCoordinates ? pin.portraitCoordinates : pin.coordinates;
            return (
              <button
                key={pin.id}
                type="button"
                onClick={() => {
                  if (!setupMode) onSelectPin(pin.id, 'pano');
                }}
                style={{
                  left: `${coords.x}%`,
                  top: `${coords.y}%`,
                }}
                aria-label={`${pin.shortLabel} 360°`}
                className="group touch-target absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer focus:outline-none"
              >
                <span className="relative flex flex-col items-center">
                  <span className="relative flex h-9 w-9 items-center justify-center sm:h-10 sm:w-10">
                    <span className="hotspot-pulse absolute inset-0 rounded-full border border-[var(--accent-primary)] bg-[var(--accent-primary)]/20" />
                    <span className="relative flex h-8 w-8 items-center justify-center rounded-full border-[1.5px] border-[var(--accent-bright)] bg-black/90 text-xs font-bold text-[var(--accent-bright)] shadow-xl transition group-hover:scale-110 group-hover:bg-[var(--accent-primary)] group-hover:text-[var(--bg-obsidian)] tabular-nums">
                      {pin.number}
                    </span>
                  </span>
                  <span className="mt-1 inline-flex items-center gap-1 rounded-full border border-white/18 bg-black/86 px-2.5 py-0.5 text-[10px] font-medium text-[var(--text-primary)] whitespace-nowrap backdrop-blur-md transition group-hover:border-[var(--accent-primary)] group-hover:text-[var(--accent-bright)]">
                    <span>{pin.shortLabel}</span>
                    <span className="text-[9px] font-semibold text-[var(--accent-primary)]">360°</span>
                  </span>
                </span>
              </button>
            );
          })}
        </StageViewport>

        {!usePortraitMedia && (
          <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 rounded-full border border-white/15 bg-black/70 px-3 py-1 text-[11px] whitespace-nowrap text-[var(--text-secondary)] backdrop-blur-md md:hidden">
            {ui.swipeHintCutaway}
          </div>
        )}
      </div>

      <div className="safe-bottom z-20 w-full shrink-0 border-t border-[var(--border-hairline)] bg-[var(--bg-obsidian)] px-2.5 pt-2.5 pb-2.5 sm:px-4 md:pointer-events-none md:fixed md:inset-x-0 md:bottom-5 md:flex md:justify-center md:border-t-0 md:bg-transparent md:p-0">
        <div className="flex w-full max-w-full flex-col gap-2 md:pointer-events-auto md:w-auto md:flex-row md:items-center md:gap-2">
          <div className="flex w-full gap-1.5 overflow-x-auto pb-0.5 no-scrollbar md:hidden">
            {pins.map((pin) => (
              <button
                key={pin.id}
                type="button"
                onClick={() => onSelectPin(pin.id, 'pano')}
                className="mono-btn-ghost inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium"
              >
                <span className="font-semibold text-[var(--accent-primary)] tabular-nums">
                  {pin.number}
                </span>
                <span>{pin.shortLabel}</span>
                <span className="text-[10px] text-[var(--text-secondary)]">360°</span>
              </button>
            ))}
          </div>

          <div className="mono-panel-strong flex w-full max-w-full items-center gap-1.5 overflow-hidden rounded-full p-1.5 md:w-auto">
            <button
              type="button"
              onClick={onStartTour}
              className="mono-btn-primary inline-flex min-h-[42px] min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-semibold whitespace-nowrap md:flex-none md:px-6"
            >
              <Compass weight="bold" className="h-4 w-4 shrink-0" />
              <span>{ui.startTour}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const firstPin = pins[0];
                if (firstPin) onSelectPin(firstPin.id, 'materials');
              }}
              aria-label={ui.materials}
              title={ui.materials}
              className="mono-btn-ghost inline-flex h-[42px] w-[42px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full p-0 text-xs font-medium whitespace-nowrap sm:w-auto sm:px-4"
            >
              <Stack weight="duotone" className="h-4 w-4 text-[var(--accent-primary)]" />
              <span className="hidden sm:inline">{ui.materials}</span>
            </button>

            <button
              type="button"
              onClick={() => setAboutOpen(true)}
              aria-label={ui.about}
              title={ui.about}
              className="mono-btn-ghost inline-flex h-[42px] w-[42px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full p-0 text-xs font-medium whitespace-nowrap md:w-auto md:px-4"
            >
              <Info weight="duotone" className="h-4 w-4 text-[var(--accent-primary)]" />
              <span className="hidden md:inline">{ui.about}</span>
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {aboutOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setAboutOpen(false)}
            className="safe-top safe-bottom safe-x fixed inset-0 z-40 flex items-end justify-center bg-black/78 p-0 backdrop-blur-md md:items-center md:p-4"
            role="dialog"
            aria-modal="true"
            aria-label={ui.about}
          >
            <motion.div
              initial={{ y: 28, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 28, opacity: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="mono-panel-strong safe-bottom max-h-[82dvh] w-full max-w-lg overflow-y-auto rounded-t-2xl p-6 arch-scroll md:rounded-2xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-medium text-[var(--accent-primary)]">
                    {projectName}
                  </span>
                  <h2 className="font-display mt-1 text-2xl font-semibold text-[var(--text-primary)]">
                    {manifestoTitle}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setAboutOpen(false)}
                  aria-label="Kapat"
                  className="touch-target mono-btn-ghost flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[var(--text-primary)]/90">
                {manifestoLead}
              </p>

              <div className="mt-5 space-y-3">
                {manifestoPillars.map((pillar, idx) => (
                  <div
                    key={pillar.label}
                    className={`rounded-xl p-3.5 ${
                      idx === 1
                        ? 'mono-accent-card'
                        : 'border border-[var(--border-hairline)] bg-black/45'
                    }`}
                  >
                    <div className="text-xs font-semibold text-[var(--accent-bright)]">
                      {pillar.label}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {pillar.text}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
