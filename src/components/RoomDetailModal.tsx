import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Compass, MagnifyingGlassPlus, X } from '@phosphor-icons/react';
import type { CutawayPin, MacroMaterialDetail, UiLabels } from '../types/project';
import { PanoramaViewer } from './PanoramaViewer';
import { DeepZoomViewer } from './DeepZoomViewer';

interface RoomDetailModalProps {
  pins: CutawayPin[];
  materials: MacroMaterialDetail[];
  ui: UiLabels;
  activePinId: string;
  initialTab: 'pano' | 'materials';
  onSelectPin: (pinId: string) => void;
  onClose: () => void;
}

export function RoomDetailModal({
  pins,
  materials,
  ui,
  activePinId,
  initialTab,
  onSelectPin,
  onClose,
}: RoomDetailModalProps) {
  const [tab, setTab] = useState<'pano' | 'materials'>(initialTab);

  const activePin = useMemo(
    () => pins.find((p) => p.id === activePinId) ?? pins[0],
    [pins, activePinId],
  );

  const roomMaterials = useMemo(() => {
    const filtered = materials.filter((m) => activePin.materialIds.includes(m.id));
    return filtered.length > 0 ? filtered : materials;
  }, [materials, activePin]);

  const [selectedMaterialId, setSelectedMaterialId] = useState<string>(
    roomMaterials[0]?.id ?? materials[0]?.id ?? '',
  );

  const activeMaterial = useMemo(
    () =>
      materials.find((m) => m.id === selectedMaterialId) ??
      roomMaterials[0] ??
      materials[0],
    [materials, roomMaterials, selectedMaterialId],
  );

  const handlePinChange = (pinId: string) => {
    onSelectPin(pinId);
    const nextPin = pins.find((p) => p.id === pinId);
    if (nextPin && nextPin.materialIds.length > 0) {
      setSelectedMaterialId(nextPin.materialIds[0]);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/86 backdrop-blur-md md:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={activePin.title}
    >
      <motion.div
        initial={{ scale: 0.98, y: 12 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.98, y: 12 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="mono-panel-strong safe-top safe-bottom flex h-full w-full flex-col overflow-hidden md:h-[90dvh] md:max-w-6xl md:rounded-2xl"
      >
        <header className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-4 py-2.5 md:px-6 md:py-3.5">
          <div className="min-w-0">
            <h2 className="font-display truncate text-xl font-semibold text-[var(--text-primary)] md:text-2xl">
              {activePin.shortLabel}
            </h2>
            <p className="hidden truncate text-xs text-[var(--text-secondary)] md:block">
              {activePin.title}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div className="flex items-center rounded-full border border-[var(--border-hairline)] bg-black/75 p-0.5">
              <button
                type="button"
                onClick={() => setTab('pano')}
                className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  tab === 'pano'
                    ? 'bg-[var(--accent-primary)] font-semibold text-[var(--bg-obsidian)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Compass weight="duotone" className="h-3.5 w-3.5" />
                <span>360°</span>
              </button>
              <button
                type="button"
                onClick={() => setTab('materials')}
                className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  tab === 'materials'
                    ? 'bg-[var(--accent-primary)] font-semibold text-[var(--bg-obsidian)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <MagnifyingGlassPlus weight="duotone" className="h-3.5 w-3.5" />
                <span>{ui.materials}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Kapat"
              className="touch-target mono-btn-ghost flex h-10 w-10 cursor-pointer items-center justify-center rounded-full"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>
        </header>

        <div className="flex shrink-0 items-center gap-1.5 overflow-x-auto border-b border-[var(--border-hairline)] bg-black/50 px-4 py-2 no-scrollbar md:px-6">
          {pins.map((pin) => {
            const isActive = pin.id === activePin.id;
            return (
              <button
                key={pin.id}
                type="button"
                onClick={() => handlePinChange(pin.id)}
                className={`inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs transition ${
                  isActive
                    ? 'border-[var(--accent-primary)] bg-[var(--surface-secondary)] font-semibold text-[var(--accent-bright)]'
                    : 'border-[var(--border-hairline)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]/45'
                }`}
              >
                <span className="tabular-nums opacity-80">{pin.number}</span>
                <span>{pin.shortLabel}</span>
              </button>
            );
          })}
        </div>

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden lg:grid lg:grid-cols-[1fr_340px]">
          <div className="relative h-[54dvh] shrink-0 overflow-hidden bg-[var(--bg-obsidian)] lg:h-full">
            {tab === 'pano' ? (
              <PanoramaViewer
                imageUrl={activePin.panoImage}
                initialYawDeg={activePin.initialYawDeg}
                title={activePin.title}
                dragHint={ui.dragHint360}
              />
            ) : (
              <DeepZoomViewer
                key={activeMaterial.id}
                imageUrl={activeMaterial.image}
                alt={activeMaterial.name}
                zoomHint={ui.zoomHint}
              />
            )}
          </div>

          <aside className="min-h-0 flex-1 overflow-y-auto border-t border-[var(--border-hairline)] bg-[#120F0D] p-4 arch-scroll lg:border-t-0 lg:border-l lg:p-5">
            {tab === 'pano' ? (
              <div className="space-y-4 text-xs leading-relaxed">
                <p className="text-[var(--text-primary)]/90">{activePin.summary}</p>
                <div className="mono-accent-card rounded-xl p-3.5">
                  <p className="text-[var(--text-primary)]/95">{activePin.lightingNote}</p>
                </div>

                <div className="space-y-2">
                  {roomMaterials.map((mat) => (
                    <button
                      key={mat.id}
                      type="button"
                      onClick={() => {
                        setSelectedMaterialId(mat.id);
                        setTab('materials');
                      }}
                      className="touch-target flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl border border-[var(--border-hairline)] bg-black/55 p-2 text-left transition hover:border-[var(--accent-primary)]"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <img
                          src={mat.image}
                          alt=""
                          className="h-10 w-10 shrink-0 rounded-lg object-cover"
                        />
                        <div className="min-w-0">
                          <div className="truncate font-medium text-[var(--text-primary)]">
                            {mat.name}
                          </div>
                          <div className="truncate text-[11px] text-[var(--text-secondary)]">
                            {mat.zone}
                          </div>
                        </div>
                      </div>
                      <MagnifyingGlassPlus className="mr-1 h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4 text-xs leading-relaxed">
                <div className="grid grid-cols-2 gap-1.5">
                  {materials.map((mat) => {
                    const active = mat.id === activeMaterial.id;
                    return (
                      <button
                        key={mat.id}
                        type="button"
                        onClick={() => setSelectedMaterialId(mat.id)}
                        className={`touch-target flex cursor-pointer items-center gap-2 rounded-xl border p-1.5 text-left transition ${
                          active
                            ? 'border-[var(--accent-primary)] bg-[var(--surface-secondary)] text-[var(--accent-bright)]'
                            : 'border-[var(--border-hairline)] bg-black/55 text-[var(--text-secondary)] hover:border-[var(--accent-primary)]/45'
                        }`}
                      >
                        <img
                          src={mat.image}
                          alt=""
                          className="h-8 w-8 shrink-0 rounded-lg object-cover"
                        />
                        <span className="line-clamp-2 text-[11px] font-medium leading-tight">
                          {mat.name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="border-t border-[var(--border-hairline)] pt-3">
                  <div className="text-[11px] font-medium text-[var(--accent-primary)]">
                    {activeMaterial.zone}
                  </div>
                  <h3 className="font-display mt-0.5 text-xl font-semibold text-[var(--text-primary)]">
                    {activeMaterial.name}
                  </h3>
                </div>

                <p className="text-[var(--text-primary)]/90">{activeMaterial.originNote}</p>
                <div className="rounded-xl border border-[var(--border-hairline)] bg-black/60 p-3">
                  <p className="text-[var(--text-secondary)]">{activeMaterial.finishSpec}</p>
                </div>
                <div className="mono-accent-card rounded-xl p-3">
                  <p className="text-[var(--text-primary)]/95">{activeMaterial.lightingInteraction}</p>
                </div>
              </div>
            )}
          </aside>
        </div>
      </motion.div>
    </motion.div>
  );
}
