import { QrCode } from '@phosphor-icons/react';
import type { PresentationStage, UiLabels } from '../types/project';

interface TopUtilityBarProps {
  brandName: string;
  ui: UiLabels;
  stage: PresentationStage;
  onNavigateStage: (stage: PresentationStage) => void;
  onOpenQrModal: () => void;
}

export function TopUtilityBar({
  brandName,
  ui,
  stage,
  onNavigateStage,
  onOpenQrModal,
}: TopUtilityBarProps) {
  const activeNav: PresentationStage = stage === 'transition' ? 'cutaway' : stage;

  const steps: Array<{ id: PresentationStage; num: string; label: string; shortLabel: string }> = [
    { id: 'overview', num: '1', label: ui.stepOverview, shortLabel: ui.stepOverviewShort },
    { id: 'cutaway', num: '2', label: ui.stepCutaway, shortLabel: ui.stepCutawayShort },
    { id: 'tour', num: '3', label: ui.stepTour, shortLabel: ui.stepTourShort },
  ];

  return (
    <header className="safe-top z-30 flex w-full shrink-0 items-center justify-between gap-1.5 border-b border-[var(--border-hairline)] bg-[var(--bg-obsidian)]/92 px-2.5 pb-2.5 backdrop-blur-xl sm:gap-2 sm:px-4 md:pointer-events-none md:fixed md:inset-x-0 md:top-0 md:gap-3 md:border-b-0 md:bg-transparent md:px-6 md:pt-4 md:pb-0 md:backdrop-blur-none">
      <button
        type="button"
        onClick={() => onNavigateStage('overview')}
        className="mono-panel pointer-events-auto inline-flex min-h-[38px] max-w-[130px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1.5 text-left transition hover:border-[var(--accent-primary)] sm:max-w-none sm:gap-2 sm:px-3.5 md:min-h-[42px] md:px-4"
        title={brandName}
      >
        <span
          className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-primary)] sm:h-2 sm:w-2"
          aria-hidden="true"
        />
        <span className="font-display truncate text-[13px] font-semibold tracking-[0.08em] text-[var(--text-primary)] sm:text-base sm:tracking-[0.14em] md:text-lg">
          {brandName}
        </span>
      </button>

      <nav
        aria-label="Stages"
        className="mono-panel pointer-events-auto flex min-w-0 items-center gap-0.5 rounded-full p-0.5 sm:p-1"
      >
        {steps.map((step) => {
          const isActive = activeNav === step.id;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => onNavigateStage(step.id)}
              aria-current={isActive ? 'step' : undefined}
              className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-full px-1.5 py-1 text-[10.5px] font-medium whitespace-nowrap transition sm:min-h-[36px] sm:gap-1.5 sm:px-3.5 sm:py-1.5 sm:text-xs ${
                isActive
                  ? 'bg-[var(--accent-primary)] font-semibold text-[var(--bg-obsidian)] shadow-sm'
                  : 'text-[var(--text-secondary)] hover:bg-white/5 hover:text-[var(--text-primary)]'
              }`}
            >
              <span
                className={`hidden text-[10px] font-bold tabular-nums sm:inline ${
                  isActive ? 'opacity-75' : 'text-[var(--accent-primary)]'
                }`}
              >
                {step.num}
              </span>
              <span className="sm:hidden">{step.shortLabel}</span>
              <span className="hidden sm:inline">{step.label}</span>
            </button>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={onOpenQrModal}
        aria-label={ui.share}
        title={ui.share}
        className="mono-panel pointer-events-auto inline-flex h-[38px] w-[38px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full p-0 text-xs font-medium text-[var(--accent-bright)] transition hover:border-[var(--accent-primary)] md:h-auto md:min-h-[42px] md:w-auto md:px-4 md:py-2"
      >
        <QrCode weight="duotone" className="h-[18px] w-[18px] text-[var(--accent-primary)]" />
        <span className="hidden md:inline">{ui.share}</span>
      </button>
    </header>
  );
}
