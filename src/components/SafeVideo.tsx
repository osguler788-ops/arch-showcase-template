import { useEffect, useRef } from 'react';

interface SafeVideoProps {
  src: string;
  poster?: string;
  className?: string;
  autoPlay?: boolean;
  loop?: boolean;
  muted?: boolean;
  onEnded?: () => void;
  onError?: () => void;
  onAutoplayBlocked?: () => void;
}

export function SafeVideo({
  src,
  poster,
  className = '',
  autoPlay = true,
  loop = false,
  muted = true,
  onEnded,
  onError,
  onAutoplayBlocked,
}: SafeVideoProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.setAttribute('webkit-playsinline', 'true');
    el.setAttribute('playsinline', 'true');
    el.muted = true;
    if (autoPlay) {
      el.play().catch(() => {
        onAutoplayBlocked?.();
      });
    }
    return () => {
      el.pause();
      el.removeAttribute('src');
      el.load();
    };
  }, [src, autoPlay, onAutoplayBlocked]);

  return (
    <video
      ref={videoRef}
      src={src}
      poster={poster}
      className={className}
      autoPlay={autoPlay}
      loop={loop}
      muted={muted}
      playsInline
      preload="auto"
      onEnded={onEnded}
      onError={onError}
    />
  );
}
