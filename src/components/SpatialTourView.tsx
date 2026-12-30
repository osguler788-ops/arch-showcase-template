import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Viewer } from '@photo-sphere-viewer/core';
import { MarkersPlugin } from '@photo-sphere-viewer/markers-plugin';
import { VirtualTourPlugin, type VirtualTourNode } from '@photo-sphere-viewer/virtual-tour-plugin';
import {
  ArrowCounterClockwise,
  ArrowLeft,
  ArrowRight,
  CaretDown,
  CaretUp,
  Clock,
  Compass,
} from '@phosphor-icons/react';
import type { Coordinates, TourCategoryDef, TourNode, UiLabels } from '../types/project';
import { resolveNodeLinks } from '../utils/tourGeometry';
import { TourFloorplanMap } from './TourFloorplanMap';

interface SpatialTourViewProps {
  nodes: TourNode[];
  categories: TourCategoryDef[];
  floorplanImage: string;
  ui: UiLabels;
  initialNodeId?: string;
  setupMode?: boolean;
  onSetupPick?: (coords: Coordinates) => void;
  onBackToCutaway: () => void;
}

function createArrowElement(): HTMLElement {
  const el = document.createElement('div');
  el.style.width = '54px';
  el.style.height = '54px';
  el.style.display = 'flex';
  el.style.alignItems = 'center';
  el.style.justifyContent = 'center';
  el.innerHTML = `
    <svg viewBox="0 0 64 64" width="54" height="54" xmlns="http://www.w3.org/2000/svg">
      <circle cx="32" cy="32" r="24" fill="rgba(13,11,10,0.72)" stroke="#E5C27F" stroke-width="2.5"/>
      <path d="M22 36 L32 22 L42 36" fill="none" stroke="#E5C27F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="32" cy="40" r="2.6" fill="#C89B54"/>
    </svg>
  `;
  return el;
}

function getCardinalLabel(deg: number): string {
  const dirs = ['K', 'KD', 'D', 'GD', 'G', 'GB', 'B', 'KB'];
  const idx = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  return dirs[idx];
}

export function SpatialTourView({
  nodes,
  categories,
  floorplanImage,
  ui,
  initialNodeId,
  setupMode = false,
  onSetupPick,
  onBackToCutaway,
}: SpatialTourViewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<Viewer | null>(null);
  const tourRef = useRef<VirtualTourPlugin | null>(null);
  const destroyedRef = useRef(false);

  const nodeMap = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);

  const startId = useMemo(() => {
    if (initialNodeId && nodeMap.has(initialNodeId)) return initialNodeId;
    return nodes.find((n) => n.isReady)?.id ?? nodes[0]?.id ?? '';
  }, [initialNodeId, nodeMap, nodes]);

  const [activeNodeId, setActiveNodeId] = useState(startId);
  const [liveYawDeg, setLiveYawDeg] = useState(0);
  const [categoryFilter, setCategoryFilter] = useState<string>(categories[0]?.id ?? 'all');
  const [isReady, setIsReady] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [mobileNodesOpen, setMobileNodesOpen] = useState(false);

  const activeNode = nodeMap.get(activeNodeId) ?? nodes[0];

  const filteredNodes = useMemo(() => {
    if (categoryFilter === 'all') return nodes;
    return nodes.filter((n) => n.category === categoryFilter);
  }, [nodes, categoryFilter]);

  // Auto-calculate 3D arrow angles from floorplan `planPos` (overrideable via explicit `yawDeg`)
  const vtNodes: VirtualTourNode[] = useMemo(
    () =>
      nodes.map((node) => ({
        id: node.id,
        panorama: node.panoImage,
        name: `${node.number} · ${node.shortName}`,
        caption: node.summary,
        links: resolveNodeLinks(node, nodeMap).map((lk) => ({
          nodeId: lk.nodeId,
          position: {
            yaw: `${lk.yawDeg}deg`,
            pitch: `${lk.pitchDeg}deg`,
          },
        })),
      })),
    [nodes, nodeMap],
  );

  const jumpToNode = useCallback((nodeId: string) => {
    const tour = tourRef.current;
    if (!tour || destroyedRef.current) return;
    setErrorMsg(null);
    setActiveNodeId(nodeId);
    setMobileNodesOpen(false);
    try {
      tour.setCurrentNode(nodeId);
    } catch {
      setErrorMsg('Node transition failed.');
    }
  }, []);

  const stepRelative = (delta: number) => {
    const idx = nodes.findIndex((n) => n.id === activeNodeId);
    const nextIdx = (((idx + delta) % nodes.length) + nodes.length) % nodes.length;
    jumpToNode(nodes[nextIdx].id);
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container || vtNodes.length === 0) return;
    destroyedRef.current = false;
    setIsReady(false);
    setErrorMsg(null);

    let viewer: Viewer;
    try {
      viewer = new Viewer({
        container,
        navbar: false,
        mousewheelCtrlKey: false,
        touchmoveTwoFingers: false,
        loadingTxt: '',
        defaultZoomLvl: 45,
        plugins: [
          MarkersPlugin,
          [
            VirtualTourPlugin,
            {
              positionMode: 'manual',
              renderMode: '3d',
              nodes: vtNodes,
              startNodeId: startId,
              preload: true,
              showLinkTooltip: true,
              arrowStyle: {
                element: createArrowElement,
                size: { width: 54, height: 54 },
                className: 'psv-virtual-tour-arrow',
              },
              transitionOptions: {
                showLoader: false,
                speed: '22rpm',
                effect: 'fade',
                rotation: true,
              },
            },
          ],
        ],
      });
    } catch {
      setErrorMsg('WebGL 360° viewer failed to initialize.');
      setIsReady(true);
      return;
    }

    viewerRef.current = viewer;
    const tour = viewer.getPlugin(VirtualTourPlugin) as VirtualTourPlugin;
    tourRef.current = tour;

    const handleReady = () => {
      if (!destroyedRef.current) setIsReady(true);
    };
    const handleNodeChanged = (e: { node: VirtualTourNode }) => {
      if (destroyedRef.current) return;
      setActiveNodeId(e.node.id);
      setIsReady(true);
      setErrorMsg(null);
      const targetMeta = nodeMap.get(e.node.id);
      if (targetMeta && typeof targetMeta.defaultYawDeg === 'number') {
        setLiveYawDeg(((targetMeta.defaultYawDeg % 360) + 360) % 360);
      }
    };
    const handlePosition = (e: { position: { yaw: number } }) => {
      const deg = Math.round(((((e.position.yaw * 180) / Math.PI) % 360) + 360) % 360);
      setLiveYawDeg(deg);
    };

    const canvas = container.querySelector('canvas');
    const handleContextLost = (ev: Event) => {
      ev.preventDefault();
      if (!destroyedRef.current) {
        setErrorMsg('WebGL context lost.');
        setIsReady(true);
      }
    };

    viewer.addEventListener('ready', handleReady);
    viewer.addEventListener('position-updated', handlePosition as never);
    tour.addEventListener('node-changed', handleNodeChanged as never);
    canvas?.addEventListener('webglcontextlost', handleContextLost);

    return () => {
      destroyedRef.current = true;
      canvas?.removeEventListener('webglcontextlost', handleContextLost);
      viewer.removeEventListener('ready', handleReady);
      viewer.removeEventListener('position-updated', handlePosition as never);
      tour.removeEventListener('node-changed', handleNodeChanged as never);
      viewer.destroy();
      viewerRef.current = null;
      tourRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex h-full w-full flex-col bg-[var(--bg-obsidian)] md:relative md:block">
      <div className="z-20 flex w-full shrink-0 items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-obsidian)] px-2.5 py-2 sm:px-4 md:pointer-events-none md:fixed md:inset-x-0 md:top-[72px] md:border-b-0 md:bg-transparent md:px-6 md:py-0">
        <button
          type="button"
          onClick={onBackToCutaway}
          className="mono-panel pointer-events-auto inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--accent-primary)] sm:px-3.5"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
          <span className="sm:hidden">{ui.backShort}</span>
          <span className="hidden sm:inline">{ui.backToCutaway}</span>
        </button>

        {categories.length > 1 && (
          <div className="mono-panel pointer-events-auto flex shrink-0 items-center gap-0.5 rounded-full p-0.5">
            {categories.map((cat) => {
              const active = categoryFilter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`inline-flex min-h-[34px] cursor-pointer items-center rounded-full px-2.5 py-1 text-[11px] font-medium transition sm:px-3 sm:text-xs ${
                    active
                      ? 'bg-[var(--accent-primary)] font-semibold text-[var(--bg-obsidian)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="relative min-h-0 flex-1 overflow-hidden bg-[var(--bg-obsidian)] md:h-full md:w-full">
        <div
          ref={containerRef}
          className="h-full w-full"
          aria-label={`${activeNode.name} 360°`}
        />

        <div className="pointer-events-none absolute top-3 left-3 z-10 flex items-center gap-1.5 rounded-full border border-white/14 bg-black/76 px-2.5 py-1 text-[11px] backdrop-blur-md md:top-[126px] md:left-6">
          <Compass
            weight="duotone"
            style={{ transform: `rotate(${liveYawDeg}deg)` }}
            className="h-3.5 w-3.5 text-[var(--accent-primary)] transition-transform duration-100"
          />
          <span className="font-medium text-[var(--text-primary)] tabular-nums">
            {liveYawDeg.toString().padStart(3, '0')}°
          </span>
          <span className="text-[10px] font-semibold text-[var(--accent-bright)]">
            {getCardinalLabel(liveYawDeg)}
          </span>
        </div>

        {!activeNode.isReady && (
          <div className="pointer-events-none absolute top-12 left-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-primary)]/45 bg-[var(--surface-secondary)]/92 px-3 py-1 text-[11px] font-medium text-[var(--accent-bright)] backdrop-blur-md md:top-[166px] md:left-6">
            <Clock className="h-3.5 w-3.5" />
            <span>{ui.previewBadge}</span>
          </div>
        )}

        {!isReady && !errorMsg && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/75 text-xs font-medium text-[var(--accent-bright)]">
            360°…
          </div>
        )}

        {errorMsg && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-black/90 p-4 text-center">
            <p className="text-sm text-[var(--text-primary)]">{errorMsg}</p>
            <button
              type="button"
              onClick={() => jumpToNode(activeNode.id)}
              className="touch-target mono-btn-primary inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold"
            >
              <ArrowCounterClockwise className="h-4 w-4" />
              <span>Retry</span>
            </button>
          </div>
        )}
      </div>

      <TourFloorplanMap
        floorplanImage={floorplanImage}
        nodes={nodes}
        activeNodeId={activeNodeId}
        liveYawDeg={liveYawDeg}
        ui={ui}
        setupMode={setupMode}
        onSetupPick={onSetupPick}
        onSelectNode={jumpToNode}
      />

      <div className="safe-bottom z-20 w-full shrink-0 border-t border-[var(--border-hairline)] bg-[var(--bg-obsidian)] px-2.5 pt-2.5 pb-2.5 sm:px-4 md:pointer-events-none md:fixed md:inset-x-0 md:bottom-5 md:flex md:justify-center md:border-t-0 md:bg-transparent md:p-0">
        <div className="mono-panel-strong pointer-events-auto w-full max-w-6xl rounded-2xl p-3 md:p-3.5">
          <div className="flex items-center justify-between gap-2.5">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-[11px] font-medium text-[var(--accent-primary)]">
                <span className="tabular-nums">
                  {activeNode.number} / {nodes.length.toString().padStart(2, '0')}
                </span>
              </div>
              <h2 className="font-display truncate text-lg font-semibold text-[var(--text-primary)] md:text-xl">
                {activeNode.name}
              </h2>
              <p className="mt-0.5 hidden truncate text-xs text-[var(--text-secondary)] md:block">
                {activeNode.summary}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMobileNodesOpen((v) => !v)}
                className="mono-btn-ghost inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-full px-2.5 text-[11px] font-medium md:hidden"
              >
                <span>{ui.nodesToggle}</span>
                {mobileNodesOpen ? (
                  <CaretUp className="h-3.5 w-3.5" />
                ) : (
                  <CaretDown className="h-3.5 w-3.5" />
                )}
              </button>

              <button
                type="button"
                onClick={() => stepRelative(-1)}
                aria-label="Önceki"
                className="mono-btn-ghost flex h-10 w-10 cursor-pointer items-center justify-center rounded-full"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => stepRelative(1)}
                aria-label="Sonraki"
                className="mono-btn-primary flex h-10 w-10 cursor-pointer items-center justify-center rounded-full"
              >
                <ArrowRight weight="bold" className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div
            className={`mt-2.5 gap-1.5 overflow-x-auto pb-0.5 no-scrollbar ${
              mobileNodesOpen ? 'flex flex-wrap' : 'hidden md:flex'
            }`}
          >
            {filteredNodes.map((node) => {
              const isCurrent = node.id === activeNodeId;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => jumpToNode(node.id)}
                  className={`inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] transition lg:px-3 lg:text-xs ${
                    isCurrent
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] font-semibold text-[var(--bg-obsidian)]'
                      : node.isReady
                      ? 'border-[var(--accent-primary)]/35 bg-[var(--surface-secondary)]/80 text-[var(--text-primary)] hover:border-[var(--accent-bright)]'
                      : 'border-[var(--border-hairline)] bg-black/55 text-[var(--text-secondary)] hover:border-[var(--accent-primary)]/50'
                  }`}
                >
                  <span className="text-[10px] font-bold tabular-nums opacity-85">
                    {node.number}
                  </span>
                  <span className="whitespace-nowrap">{node.shortName}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SpatialTourView;
