import { useEffect, useRef, useState } from 'react';
import {
  ArrowCounterClockwise,
  MagnifyingGlassMinus,
  MagnifyingGlassPlus,
} from '@phosphor-icons/react';

interface DeepZoomViewerProps {
  imageUrl: string;
  alt: string;
  zoomHint: string;
}

const MIN_SCALE = 1;
const MAX_SCALE = 5;

export function DeepZoomViewer({ imageUrl, alt, zoomHint }: DeepZoomViewerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const scaleRef = useRef(1);
  scaleRef.current = scale;

  const dragRef = useRef({ active: false, startX: 0, startY: 0, originX: 0, originY: 0 });
  const pinchRef = useRef({ active: false, startDist: 0, startScale: 1 });

  const clampOffset = (nextX: number, nextY: number, nextScale: number) => {
    const el = containerRef.current;
    if (!el || nextScale <= 1) return { x: 0, y: 0 };
    const maxX = ((nextScale - 1) * el.clientWidth) / 2;
    const maxY = ((nextScale - 1) * el.clientHeight) / 2;
    return {
      x: Math.max(-maxX, Math.min(maxX, nextX)),
      y: Math.max(-maxY, Math.min(maxY, nextY)),
    };
  };

  const applyScale = (next: number) => {
    const clamped = Math.max(MIN_SCALE, Math.min(MAX_SCALE, Number(next.toFixed(2))));
    setScale(clamped);
    setOffset((prev) => clampOffset(prev.x, prev.y, clamped));
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      applyScale(scaleRef.current + (e.deltaY < 0 ? 0.35 : -0.35));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button') || pinchRef.current.active) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      originX: offset.x,
      originY: offset.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || pinchRef.current.active || scale <= 1) return;
    setOffset(
      clampOffset(
        dragRef.current.originX + (e.clientX - dragRef.current.startX),
        dragRef.current.originY + (e.clientY - dragRef.current.startY),
        scale,
      ),
    );
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    if (e.touches.length === 2) {
      pinchRef.current = {
        active: true,
        startDist: Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY,
        ),
        startScale: scale,
      };
      dragRef.current.active = false;
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchRef.current.active && pinchRef.current.startDist > 0) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY,
      );
      applyScale(pinchRef.current.startScale * (dist / pinchRef.current.startDist));
    }
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={() => {
        dragRef.current.active = false;
      }}
      onPointerCancel={() => {
        dragRef.current.active = false;
      }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={(e) => {
        if (e.touches.length < 2) pinchRef.current.active = false;
      }}
      onDoubleClick={(e) => {
        if ((e.target as HTMLElement).closest('button')) return;
        applyScale(scale > 1.2 ? 1 : 2.5);
      }}
      className="relative h-full w-full touch-none overflow-hidden bg-[var(--bg-obsidian)] select-none"
    >
      <div
        style={{
          transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`,
          transition:
            dragRef.current.active || pinchRef.current.active ? 'none' : 'transform 180ms ease-out',
        }}
        className={`flex h-full w-full items-center justify-center ${
          scale > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'
        }`}
      >
        <img src={imageUrl} alt={alt} className="h-full w-full object-cover" draggable={false} />
      </div>

      <div
        onPointerDown={(e) => e.stopPropagation()}
        className="mono-panel absolute top-3 right-3 z-10 flex items-center gap-0.5 rounded-full p-1"
      >
        <button
          type="button"
          onClick={() => applyScale(scale - 0.5)}
          aria-label="Zoom out"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[var(--text-primary)] transition hover:bg-white/10"
        >
          <MagnifyingGlassMinus className="h-4 w-4" />
        </button>
        <span className="min-w-[40px] text-center text-xs font-semibold text-[var(--accent-bright)] tabular-nums">
          {scale.toFixed(1)}×
        </span>
        <button
          type="button"
          onClick={() => applyScale(scale + 0.5)}
          aria-label="Zoom in"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[var(--text-primary)] transition hover:bg-white/10"
        >
          <MagnifyingGlassPlus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => applyScale(1)}
          aria-label="Reset zoom"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[var(--text-secondary)] transition hover:bg-white/10"
        >
          <ArrowCounterClockwise className="h-4 w-4" />
        </button>
      </div>

      <div className="pointer-events-none absolute bottom-3 left-3 z-10 rounded-full border border-white/12 bg-black/75 px-3 py-1 text-[11px] text-[var(--text-secondary)] backdrop-blur-md">
        {zoomHint}
      </div>
    </div>
  );
}
