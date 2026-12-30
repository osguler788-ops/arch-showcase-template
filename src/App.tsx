import { Suspense, lazy, useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Crosshair } from '@phosphor-icons/react';
import rawProjectData from './data/projectData.json';
import type { Coordinates, PresentationStage, ProjectData } from './types/project';
import { TopUtilityBar } from './components/TopUtilityBar';
import { SiteOverview } from './components/SiteOverview';
import { TransitionPlayer } from './components/TransitionPlayer';
import { CutawayView } from './components/CutawayView';
import { QrShareModal } from './components/QrShareModal';

// Code-split heavy Three.js / Photo Sphere Viewer chunks for fast mobile first paint
const SpatialTourView = lazy(() => import('./components/SpatialTourView'));
const RoomDetailModal = lazy(() =>
  import('./components/RoomDetailModal').then((m) => ({ default: m.RoomDetailModal })),
);

const projectData = rawProjectData as ProjectData;

function SceneLoadingFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-[var(--bg-obsidian)] text-xs font-medium text-[var(--accent-bright)]">
      360°…
    </div>
  );
}

export function App() {
  const [stage, setStage] = useState<PresentationStage>('overview');
  const [tourStartNodeId, setTourStartNodeId] = useState<string>(
    projectData.tourNodes[0]?.id ?? '',
  );
  const [modalPinId, setModalPinId] = useState<string | null>(null);
  const [modalInitialTab, setModalInitialTab] = useState<'pano' | 'materials'>('pano');
  const [showQrModal, setShowQrModal] = useState(false);

  // Hidden developer coordinate picker — active ONLY when URL includes ?setup=1
  const [setupMode] = useState(() =>
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('setup') === '1'
      : false,
  );
  const [pickedCoord, setPickedCoord] = useState<{ label: string; coords: Coordinates } | null>(
    null,
  );

  // Inject runtime theme tokens from projectData.json
  useEffect(() => {
    const t = projectData.project.theme;
    const root = document.documentElement.style;
    root.setProperty('--bg-obsidian', t.background);
    root.setProperty('--surface-panel', t.panel);
    root.setProperty('--surface-panel-strong', t.panelStrong);
    root.setProperty('--surface-secondary', t.secondarySurface);
    root.setProperty('--accent-primary', t.accent);
    root.setProperty('--accent-bright', t.accentBright);
    root.setProperty('--text-primary', t.textPrimary);
    root.setProperty('--text-secondary', t.textSecondary);
    root.setProperty('--text-muted', t.textMuted);
    document.title = `${projectData.project.name} — ${projectData.project.subtitle}`;
  }, []);

  useEffect(() => {
    const img = new Image();
    img.src = projectData.media.cutawayImage;
  }, []);

  const targetBuilding = projectData.buildings.find((b) => b.isTarget);
  const transitionOrigin = targetBuilding?.coordinates ?? { x: 50, y: 50 };

  const handleSetupPick = (label: string, coords: Coordinates) => {
    setPickedCoord({ label, coords });
    const snippet = `{ "x": ${coords.x}, "y": ${coords.y} }`;
    navigator.clipboard?.writeText(snippet).catch(() => {});
  };

  const handleNavigateStage = (nextStage: PresentationStage) => {
    setModalPinId(null);
    if (nextStage === 'cutaway' && stage === 'overview') {
      setStage('transition');
      return;
    }
    setStage(nextStage);
  };

  return (
    <main className="relative flex h-[100dvh] w-screen flex-col overflow-hidden bg-[var(--bg-obsidian)] text-[var(--text-primary)]">
      <TopUtilityBar
        brandName={projectData.project.name}
        ui={projectData.ui}
        stage={stage}
        onNavigateStage={handleNavigateStage}
        onOpenQrModal={() => setShowQrModal(true)}
      />

      <div className="relative min-h-0 flex-1 overflow-hidden">
        {stage === 'overview' && (
          <SiteOverview
            projectTitle={projectData.project.siteTitle}
            projectDescription={projectData.project.siteDescription}
            ui={projectData.ui}
            overviewImage={projectData.media.overviewImage}
            overviewPortraitImage={projectData.media.overviewPortraitImage}
            hasPortraitOverview={projectData.media.hasPortraitOverview}
            buildings={projectData.buildings}
            setupMode={setupMode}
            onSetupPick={(c) => handleSetupPick('Overview', c)}
            onEnterTarget={() => setStage('transition')}
          />
        )}

        {stage === 'transition' && (
          <TransitionPlayer
            overviewImage={projectData.media.overviewImage}
            cutawayImage={projectData.media.cutawayImage}
            focusOrigin={transitionOrigin}
            ui={projectData.ui}
            onComplete={() => setStage('cutaway')}
          />
        )}

        {stage === 'cutaway' && (
          <CutawayView
            projectName={projectData.project.name}
            ui={projectData.ui}
            cutawayImage={projectData.media.cutawayImage}
            cutawayPortraitImage={projectData.media.cutawayPortraitImage}
            hasPortraitCutaway={projectData.media.hasPortraitCutaway}
            manifestoTitle={projectData.project.manifestoTitle}
            manifestoLead={projectData.project.manifestoLead}
            manifestoPillars={projectData.project.manifestoPillars}
            pins={projectData.pins}
            setupMode={setupMode}
            onSetupPick={(c) => handleSetupPick('Cutaway', c)}
            onSelectPin={(pinId, initialTab = 'pano') => {
              setModalInitialTab(initialTab);
              setModalPinId(pinId);
            }}
            onStartTour={() => {
              setModalPinId(null);
              const firstReady = projectData.tourNodes.find((n) => n.isReady);
              setTourStartNodeId(firstReady?.id ?? projectData.tourNodes[0]?.id ?? '');
              setStage('tour');
            }}
          />
        )}

        {stage === 'tour' && (
          <Suspense fallback={<SceneLoadingFallback />}>
            <SpatialTourView
              nodes={projectData.tourNodes}
              categories={projectData.tourCategories}
              floorplanImage={projectData.media.floorplanImage}
              ui={projectData.ui}
              initialNodeId={tourStartNodeId}
              setupMode={setupMode}
              onSetupPick={(c) => handleSetupPick('Floorplan', c)}
              onBackToCutaway={() => setStage('cutaway')}
            />
          </Suspense>
        )}
      </div>

      {/* Hidden ?setup=1 Coordinate Authoring Toast */}
      {setupMode && (
        <div className="pointer-events-none fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[var(--accent-primary)] bg-[var(--panelStrong,rgba(14,12,10,0.95))] px-4 py-1.5 text-xs font-medium text-[var(--accent-bright)] shadow-2xl">
          <span className="inline-flex items-center gap-1.5">
            <Crosshair className="h-3.5 w-3.5" />
            {pickedCoord
              ? `${pickedCoord.label}: { "x": ${pickedCoord.coords.x}, "y": ${pickedCoord.coords.y} } (copied)`
              : 'SETUP MODE (?setup=1): Click image or floorplan to copy coordinates'}
          </span>
        </div>
      )}

      <AnimatePresence>
        {modalPinId && (
          <Suspense fallback={<SceneLoadingFallback />}>
            <RoomDetailModal
              pins={projectData.pins}
              materials={projectData.macroDetails}
              ui={projectData.ui}
              activePinId={modalPinId}
              initialTab={modalInitialTab}
              onSelectPin={setModalPinId}
              onClose={() => setModalPinId(null)}
            />
          </Suspense>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showQrModal && (
          <QrShareModal
            ui={projectData.ui}
            onClose={() => setShowQrModal(false)}
          />
        )}
      </AnimatePresence>
    </main>
  );
}

export default App;
