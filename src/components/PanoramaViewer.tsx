import { useCallback, useEffect, useRef, useState } from 'react';
import { Viewer } from '@photo-sphere-viewer/core';
import { ArrowCounterClockwise, Compass } from '@phosphor-icons/react';

interface PanoramaViewerProps {
  imageUrl: string;
  initialYawDeg?: number;
  title: string;
  dragHint: string;
}

function getCardinalLabel(deg: number): string {
  const dirs = ['K', 'KD', 'D', 'GD', 'G', 'GB', 'B', 'KB'];
  const idx = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  return dirs[idx];
}

export function PanoramaViewer({
  imageUrl,
  initialYawDeg = 0,
  title,
  dragHint,
}: PanoramaViewerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<Viewer | null>(null);
  const destroyedRef = useRef(false);
  const currentUrlRef = useRef<string>(imageUrl);
  const [yawDeg, setYawDeg] = useState(initialYawDeg);
  const [isReady, setIsReady] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadPanorama = useCallback((url: string, yaw: number) => {
    const viewer = viewerRef.current;
    if (!viewer || destroyedRef.current) return;
    setIsReady(false);
    setErrorMsg(null);
    currentUrlRef.current = url;
    viewer
      .setPanorama(url, {
        position: { yaw: `${yaw}deg`, pitch: '0deg' },
        zoom: 45,
        transition: true,
        showLoader: false,
      })
      .then(() => {
        if (!destroyedRef.current) {
          setIsReady(true);
          setYawDeg(((yaw % 360) + 360) % 360);
        }
      })
      .catch(() => {
        if (!destroyedRef.current) {
          setErrorMsg('360° görsel yüklenemedi.');
          setIsReady(true);
        }
      });
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    destroyedRef.current = false;
    setIsReady(false);
    setErrorMsg(null);
    currentUrlRef.current = imageUrl;

    let viewer: Viewer;
    try {
      viewer = new Viewer({
        container,
        panorama: imageUrl,
        defaultYaw: `${initialYawDeg}deg`,
        defaultPitch: '0deg',
        defaultZoomLvl: 45,
        navbar: false,
        mousewheelCtrlKey: false,
        touchmoveTwoFingers: false,
        loadingTxt: '',
      });
    } catch {
      setErrorMsg('WebGL 360° viewer unavailable.');
      setIsReady(true);
      return;
    }

    viewerRef.current = viewer;

    const handleReady = () => {
      if (!destroyedRef.current) setIsReady(true);
    };
    const handlePosition = (e: { position: { yaw: number } }) => {
      const deg = Math.round(((((e.position.yaw * 180) / Math.PI) % 360) + 360) % 360);
      setYawDeg(deg);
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
    canvas?.addEventListener('webglcontextlost', handleContextLost);

    return () => {
      destroyedRef.current = true;
      canvas?.removeEventListener('webglcontextlost', handleContextLost);
      viewer.removeEventListener('ready', handleReady);
      viewer.removeEventListener('position-updated', handlePosition as never);
      viewer.destroy();
      viewerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!viewerRef.current) return;
    if (currentUrlRef.current === imageUrl) return;
    loadPanorama(imageUrl, initialYawDeg);
  }, [imageUrl, initialYawDeg, loadPanorama]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[var(--bg-obsidian)]">
      <div ref={containerRef} className="h-full w-full" aria-label={`${title} 360°`} />

      {!isReady && !errorMsg && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/75 text-xs font-medium text-[var(--accent-bright)]">
          360°…
        </div>
      )}

      {errorMsg && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/90 p-4 text-center">
          <p className="text-sm text-[var(--text-primary)]">{errorMsg}</p>
          <button
            type="button"
            onClick={() => loadPanorama(imageUrl, initialYawDeg)}
            className="touch-target mono-btn-primary inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold"
          >
            <ArrowCounterClockwise className="h-4 w-4" />
            <span>Retry</span>
          </button>
        </div>
      )}

      <div className="pointer-events-none absolute top-3 right-3 z-10 flex items-center gap-1.5 rounded-full border border-white/14 bg-black/75 px-3 py-1 text-xs backdrop-blur-md">
        <Compass
          weight="duotone"
          style={{ transform: `rotate(${yawDeg}deg)` }}
          className="h-3.5 w-3.5 text-[var(--accent-primary)] transition-transform duration-100"
        />
        <span className="font-medium text-[var(--text-primary)] tabular-nums">
          {yawDeg.toString().padStart(3, '0')}°
        </span>
        <span className="text-[10px] font-semibold text-[var(--accent-bright)]">
          {getCardinalLabel(yawDeg)}
        </span>
      </div>

      <div className="pointer-events-none absolute bottom-3 left-3 z-10 rounded-full border border-white/12 bg-black/72 px-3 py-1 text-[11px] text-[var(--text-secondary)] backdrop-blur-md">
        {dragHint}
      </div>
    </div>
  );
}
