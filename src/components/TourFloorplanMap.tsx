import { useMemo, useState } from 'react';
import { CaretDown, CaretUp, MapTrifold } from '@phosphor-icons/react';
import type { Coordinates, TourNode, UiLabels } from '../types/project';
import { normalizeLink } from '../utils/tourGeometry';

interface TourFloorplanMapProps {
  floorplanImage: string;
  nodes: TourNode[];
  activeNodeId: string;
  liveYawDeg: number;
  ui: UiLabels;
  setupMode?: boolean;
  onSetupPick?: (coords: Coordinates) => void;
  onSelectNode: (nodeId: string) => void;
}

/**
 * Universal image-based floorplan radar.
 * Works with ANY user-supplied SVG/PNG/WebP floorplan using simple 0–100% coordinates —
 * zero Blender or Python exports required.
 */
export function TourFloorplanMap({
  floorplanImage,
  nodes,
  activeNodeId,
  liveYawDeg,
  ui,
  setupMode = false,
  onSetupPick,
  onSelectNode,
}: TourFloorplanMapProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const nodeMap = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);

  const edges = useMemo(() => {
    const seen = new Set<string>();
    const list: Array<{ from: TourNode; to: TourNode }> = [];
    for (const n of nodes) {
      for (const raw of n.links) {
        const lk = normalizeLink(raw);
        const key = [n.id, lk.nodeId].sort().join('__');
        if (seen.has(key)) continue;
        const target = nodeMap.get(lk.nodeId);
        if (target) {
          seen.add(key);
          list.push({ from: n, to: target });
        }
      }
    }
    return list;
  }, [nodes, nodeMap]);

  const activeNode = nodeMap.get(activeNodeId) ?? nodes[0];

  const conePath = useMemo(() => {
    const cx = activeNode.planPos.x;
    const cy = activeNode.planPos.y;
    const r = 14;
    const halfFov = 32;
    const centerRad = ((liveYawDeg - 90) * Math.PI) / 180;
    const a1 = centerRad - (halfFov * Math.PI) / 180;
    const a2 = centerRad + (halfFov * Math.PI) / 180;
    const x1 = cx + Math.cos(a1) * r;
    const y1 = cy + Math.sin(a1) * r;
    const x2 = cx + Math.cos(a2) * r;
    const y2 = cy + Math.sin(a2) * r;
    return `M ${cx.toFixed(1)} ${cy.toFixed(1)} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z`;
  }, [activeNode.planPos.x, activeNode.planPos.y, liveYawDeg]);

  const handlePlanClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!setupMode || !onSetupPick) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Number((((e.clientX - rect.left) / rect.width) * 100).toFixed(1));
    const y = Number((((e.clientY - rect.top) / rect.height) * 100).toFixed(1));
    onSetupPick({ x, y });
  };

  return (
    <div className="pointer-events-none fixed top-[116px] right-2.5 z-20 flex flex-col items-end sm:right-4 md:top-[126px] md:right-6">
      <button
        type="button"
        onClick={() => setMobileOpen((v) => !v)}
        className="mono-panel pointer-events-auto mb-1.5 inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium text-[var(--accent-bright)] md:hidden"
      >
        <MapTrifold weight="duotone" className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
        <span>Plan</span>
        {mobileOpen ? <CaretUp className="h-3 w-3" /> : <CaretDown className="h-3 w-3" />}
      </button>

      <div
        className={`mono-panel-strong pointer-events-auto overflow-hidden rounded-2xl p-3 ${
          mobileOpen ? 'block w-[248px]' : 'hidden w-[248px] md:block md:w-[276px]'
        }`}
      >
        <div className="mb-2 flex items-center justify-between text-[11px] font-medium text-[var(--accent-bright)]">
          <span>{ui.planTitle}</span>
          <span className="text-[var(--text-secondary)] tabular-nums">
            {activeNode.number}/{nodes.length.toString().padStart(2, '0')}
          </span>
        </div>

        <div
          onClick={handlePlanClick}
          className={`relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-obsidian)] ${
            setupMode ? 'cursor-crosshair ring-1 ring-[var(--accent-primary)]' : ''
          }`}
        >
          <img
            src={floorplanImage}
            alt={ui.planTitle}
            className="h-full w-full object-contain select-none"
            draggable={false}
          />

          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <defs>
              <radialGradient id="archPlanFov" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="var(--accent-bright)" stopOpacity="0.58" />
                <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0.02" />
              </radialGradient>
            </defs>

            <g stroke="var(--accent-primary)" strokeOpacity="0.38" strokeWidth="0.6" strokeDasharray="1.8 1.5">
              {edges.map(({ from, to }) => (
                <line
                  key={`${from.id}-${to.id}`}
                  x1={from.planPos.x}
                  y1={from.planPos.y}
                  x2={to.planPos.x}
                  y2={to.planPos.y}
                />
              ))}
            </g>

            <path d={conePath} fill="url(#archPlanFov)" />
          </svg>

          {nodes.map((node) => {
            const isActive = node.id === activeNodeId;
            return (
              <button
                key={node.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (setupMode) return;
                  onSelectNode(node.id);
                  setMobileOpen(false);
                }}
                style={{ left: `${node.planPos.x}%`, top: `${node.planPos.y}%` }}
                aria-label={node.name}
                title={node.name}
                className={`absolute flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border text-[9px] font-bold transition tabular-nums ${
                  isActive
                    ? 'scale-110 border-white bg-[var(--accent-primary)] text-[var(--bg-obsidian)] shadow-md'
                    : node.isReady
                    ? 'border-[var(--accent-bright)] bg-[var(--surface-secondary)] text-[var(--text-primary)] hover:scale-110'
                    : 'border-white/40 bg-black/75 text-[var(--text-secondary)]'
                }`}
              >
                {Number(node.number)}
              </button>
            );
          })}
        </div>

        <p className="mt-2 text-[10px] text-[var(--text-muted)]">{ui.planHint}</p>
      </div>
    </div>
  );
}
