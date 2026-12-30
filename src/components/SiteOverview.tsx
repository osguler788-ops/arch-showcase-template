import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, MapPin, X } from '@phosphor-icons/react';
import type { Coordinates, SiteBuilding, UiLabels } from '../types/project';
import { StageViewport } from './StageViewport';
import { SafeVideo } from './SafeVideo';

interface SiteOverviewProps {
  projectTitle: string;
  projectDescription: string;
  ui: UiLabels;
  overviewImage: string;
  overviewPortraitImage?: string;
  hasPortraitOverview?: boolean;
  buildings: SiteBuilding[];
  setupMode?: boolean;
  onSetupPick?: (coords: Coordinates) => void;
  onEnterTarget: () => void;
}

export function SiteOverview({
  projectTitle,
  projectDescription,
  ui,
  overviewImage,
  overviewPortraitImage,
  hasPortraitOverview = false,
  buildings,
  setupMode = false,
  onSetupPick,
  onEnterTarget,
}: SiteOverviewProps) {
  const [selectedBuilding, setSelectedBuilding] = useState<SiteBuilding | null>(null);
  const [playingZoom, setPlayingZoom] = useState(false);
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

  const usePortraitMedia = Boolean(isPortraitScreen && hasPortraitOverview && overviewPortraitImage);
  const activeImage = usePortraitMedia && overviewPortraitImage ? overviewPortraitImage : overviewImage;

  const contextBuildings = buildings.filter((b) => !b.isTarget);
  const targetBuilding = buildings.find((b) => b.isTarget);
  const focusX = targetBuilding?.coordinates.x ?? 50;

  const handleSelectBuilding = (b: SiteBuilding) => {
    if (setupMode) return;
    if (b.isTarget) {
      onEnterTarget();
      return;
    }
    setSelectedBuilding(b);
    setPlayingZoom(!usePortraitMedia && Boolean(b.zoomVideo));
  };

  const handleCloseCard = () => {
    setSelectedBuilding(null);
    setPlayingZoom(false);
  };

  return (
    <div className="flex h-full w-full flex-col bg-[var(--bg-obsidian)] md:relative md:block">
      <div className="relative min-h-0 flex-1 md:h-full md:w-full">
        <StageViewport
          mobileFocusX={focusX}
          isPortraitAsset={usePortraitMedia}
          setupMode={setupMode}
          onSetupPick={onSetupPick}
        >
          <img
            src={activeImage}
            alt={projectTitle}
            className="h-full w-full object-cover select-none"
            draggable={false}
          />

          {selectedBuilding?.zoomVideo && playingZoom && (
            <SafeVideo
              key={selectedBuilding.id}
              src={selectedBuilding.zoomVideo}
              poster={activeImage}
              className="absolute inset-0 h-full w-full object-cover"
              autoPlay
              loop={false}
              onAutoplayBlocked={() => setPlayingZoom(false)}
              onError={() => setPlayingZoom(false)}
            />
          )}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30"
          />

          {!playingZoom &&
            buildings.map((b) => {
              const isActive = selectedBuilding?.id === b.id;
              const coords =
                usePortraitMedia && b.portraitCoordinates ? b.portraitCoordinates : b.coordinates;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => handleSelectBuilding(b)}
                  style={{
                    left: `${coords.x}%`,
                    top: `${coords.y}%`,
                  }}
                  aria-label={b.name}
                  className="group touch-target absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer focus:outline-none"
                >
                  <span className="relative flex flex-col items-center">
                    <span className="relative flex items-center justify-center">
                      {b.isTarget && (
                        <span className="hotspot-pulse absolute h-11 w-11 rounded-full border border-[var(--accent-primary)] bg-[var(--accent-primary)]/20" />
                      )}
                      <span
                        className={`relative flex items-center justify-center rounded-full border transition-all duration-200 ${
                          b.isTarget
                            ? 'h-9 w-9 border-[var(--accent-bright)] bg-[var(--accent-primary)] text-[var(--bg-obsidian)] shadow-xl group-hover:scale-110'
                            : isActive
                            ? 'h-7 w-7 border-[var(--accent-bright)] bg-[var(--surface-secondary)] text-[var(--accent-bright)]'
                            : 'h-7 w-7 border-[var(--text-primary)]/65 bg-black/80 text-[var(--text-primary)] group-hover:scale-110 group-hover:border-[var(--accent-primary)]'
                        }`}
                      >
                        {b.isTarget ? (
                          <ArrowRight weight="bold" className="h-4 w-4" />
                        ) : (
                          <MapPin weight="fill" className="h-3.5 w-3.5" />
                        )}
                      </span>
                    </span>

                    <span
                      className={`pointer-events-none mt-1.5 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap backdrop-blur-md transition ${
                        b.isTarget
                          ? 'inline-flex border border-[var(--accent-bright)]/70 bg-black/88 font-semibold text-[var(--accent-bright)] shadow-lg'
                          : 'hidden border border-white/20 bg-black/78 text-[var(--text-primary)] group-hover:border-[var(--accent-primary)] md:inline-flex'
                      }`}
                    >
                      {b.name}
                    </span>
                  </span>
                </button>
              );
            })}
        </StageViewport>

        {!usePortraitMedia && (
          <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 rounded-full border border-white/15 bg-black/70 px-3 py-1 text-[11px] whitespace-nowrap text-[var(--text-secondary)] backdrop-blur-md md:hidden">
            {ui.swipeHintOverview}
          </div>
        )}
      </div>

      {!selectedBuilding && (
        <div className="safe-bottom safe-x z-20 shrink-0 border-t border-[var(--border-hairline)] bg-[var(--bg-obsidian)] pt-3 pb-3 md:pointer-events-none md:fixed md:inset-x-0 md:bottom-5 md:border-t-0 md:bg-transparent md:p-0">
          <div className="mx-auto flex max-w-6xl flex-col gap-2.5 md:flex-row md:items-end md:justify-between md:px-6">
            <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar md:hidden">
              {contextBuildings.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => handleSelectBuilding(b)}
                  className="mono-btn-ghost inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium"
                >
                  <MapPin weight="fill" className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                  <span>{b.name}</span>
                </button>
              ))}
            </div>

            <div className="mono-panel pointer-events-auto hidden max-w-md rounded-2xl px-5 py-4 md:block">
              <h1 className="font-display text-3xl font-semibold leading-tight text-[var(--text-primary)]">
                {projectTitle}
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                {projectDescription}
              </p>
            </div>

            <button
              type="button"
              onClick={onEnterTarget}
              className="touch-target mono-btn-primary pointer-events-auto inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold md:w-auto"
            >
              <span>{ui.enterBuilding}</span>
              <ArrowRight weight="bold" className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <AnimatePresence>
        {selectedBuilding && (
          <motion.aside
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="safe-bottom safe-x mono-panel-strong fixed inset-x-0 bottom-0 z-30 max-h-[62dvh] overflow-y-auto rounded-t-2xl p-5 arch-scroll md:inset-x-auto md:top-20 md:right-6 md:bottom-6 md:w-[360px] md:max-h-none md:rounded-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-block rounded-full bg-[var(--surface-secondary)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent-bright)]">
                  {selectedBuilding.category ?? ui.stepOverview}
                </span>
                <h2 className="font-display mt-2 text-2xl font-semibold text-[var(--text-primary)]">
                  {selectedBuilding.name}
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">{selectedBuilding.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={handleCloseCard}
                aria-label="Kapat"
                className="touch-target mono-btn-ghost flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3.5 border-t border-[var(--border-hairline)] pt-4 text-xs leading-relaxed">
              {selectedBuilding.functionDesc && (
                <p className="text-[var(--text-primary)]/90">{selectedBuilding.functionDesc}</p>
              )}
              {selectedBuilding.materiality && (
                <p className="text-[var(--text-secondary)]">{selectedBuilding.materiality}</p>
              )}
              {selectedBuilding.relationToTarget && (
                <div className="mono-accent-card rounded-xl p-3.5">
                  <p className="text-[var(--text-primary)]/95">{selectedBuilding.relationToTarget}</p>
                </div>
              )}
            </div>

            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={handleCloseCard}
                className="touch-target mono-btn-ghost flex-1 cursor-pointer rounded-full px-4 py-2.5 text-xs font-medium"
              >
                {ui.backShort}
              </button>
              <button
                type="button"
                onClick={onEnterTarget}
                className="touch-target mono-btn-primary inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold"
              >
                <span>{ui.enterBuilding}</span>
                <ArrowRight weight="bold" className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}
