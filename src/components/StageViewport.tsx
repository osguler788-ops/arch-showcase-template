import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Coordinates } from '../types/project';

interface StageViewportProps {
  children: ReactNode;
  mobileFocusX?: number;
  isPortraitAsset?: boolean;
  setupMode?: boolean;
  onSetupPick?: (coords: Coordinates) => void;
}

export function StageViewport({
  children,
  mobileFocusX = 50,
  isPortraitAsset = false,
  setupMode = false,
  onSetupPick,
}: StageViewportProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<{
    width: number;
    height: number;
    isPortraitScroll: boolean;
  } | null>(null);

  useEffect(() => {
    const updateSize = () => {
      const el = outerRef.current;
      if (!el) return;
      const vw = el.clientWidth;
      const vh = el.clientHeight;
      if (vw <= 0 || vh <= 0) return;

      const containerRatio = vw / vh;

      if (containerRatio < 1.0 && isPortraitAsset) {
        const portraitRatio = 9 / 16;
        if (containerRatio >= portraitRatio) {
          setLayout({ width: Math.round(vh * portraitRatio), height: vh, isPortraitScroll: false });
        } else {
          setLayout({ width: vw, height: Math.round(vw / portraitRatio), isPortraitScroll: false });
        }
        return;
      }

      const targetRatio = 16 / 9;
      if (containerRatio < 1.0) {
        const height = Math.min(vh, Math.round(vw * 1.15));
        const width = Math.round(height * targetRatio);
        setLayout({ width, height, isPortraitScroll: width > vw + 4 });
      } else if (containerRatio >= targetRatio) {
        setLayout({ width: Math.round(vh * targetRatio), height: vh, isPortraitScroll: false });
      } else {
        setLayout({ width: vw, height: Math.round(vw / targetRatio), isPortraitScroll: false });
      }
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    if (outerRef.current) ro.observe(outerRef.current);
    window.addEventListener('resize', updateSize);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateSize);
    };
  }, [isPortraitAsset]);

  useEffect(() => {
    const el = outerRef.current;
    if (!el || !layout?.isPortraitScroll) return;
    const maxScroll = Math.max(0, layout.width - el.clientWidth);
    const targetScroll = layout.width * (mobileFocusX / 100) - el.clientWidth / 2;
    el.scrollLeft = Math.max(0, Math.min(maxScroll, targetScroll));
  }, [layout?.isPortraitScroll, layout?.width, mobileFocusX]);

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!setupMode || !onSetupPick) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Number((((e.clientX - rect.left) / rect.width) * 100).toFixed(1));
    const y = Number((((e.clientY - rect.top) / rect.height) * 100).toFixed(1));
    onSetupPick({ x, y });
  };

  return (
    <div
      ref={outerRef}
      className={`relative flex h-full w-full items-center bg-[var(--bg-obsidian)] ${
        layout?.isPortraitScroll
          ? 'justify-start overflow-x-auto overflow-y-hidden no-scrollbar'
          : 'justify-center overflow-hidden'
      }`}
    >
      <div
        onClick={handleClick}
        style={
          layout
            ? { width: `${layout.width}px`, height: `${layout.height}px` }
            : { width: '100%', aspectRatio: isPortraitAsset ? '9 / 16' : '16 / 9' }
        }
        className={`relative shrink-0 overflow-hidden ${setupMode ? 'cursor-crosshair ring-1 ring-[var(--accent-primary)]' : ''}`}
      >
        {children}
      </div>
    </div>
  );
}
