import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import QRCode from 'qrcode';
import { Check, Copy, X } from '@phosphor-icons/react';
import type { UiLabels } from '../types/project';

interface QrShareModalProps {
  ui: UiLabels;
  onClose: () => void;
}

/**
 * Fully dynamic client-side QR generator using `window.location.origin`.
 * Zero hardcoded domains or server URLs — works on any static host or LAN.
 */
export function QrShareModal({ ui, onClose }: QrShareModalProps) {
  const [shareUrl] = useState(() =>
    typeof window !== 'undefined' ? window.location.origin : '',
  );
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!shareUrl) return;
    let active = true;
    QRCode.toDataURL(shareUrl, {
      width: 512,
      margin: 2,
      errorCorrectionLevel: 'H',
      color: {
        dark: '#0D0B0A',
        light: '#F4EFE6',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [shareUrl]);

  const handleCopy = () => {
    navigator.clipboard
      ?.writeText(shareUrl)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {});
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
      className="safe-top safe-bottom safe-x fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={ui.qrTitle}
    >
      <motion.div
        initial={{ scale: 0.96, y: 12 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.96, y: 12 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="mono-panel-strong w-full max-w-sm rounded-2xl p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
              {ui.qrTitle}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{ui.qrSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="touch-target mono-btn-ghost flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 flex flex-col items-center">
          <div className="overflow-hidden rounded-xl border border-[var(--accent-primary)]/45 bg-[#F4EFE6] p-3 shadow-2xl">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt="QR Code"
                className="h-52 w-52 select-none"
                draggable={false}
              />
            ) : (
              <div className="flex h-52 w-52 items-center justify-center text-xs text-black/60">
                QR…
              </div>
            )}
          </div>

          <div className="mt-4 flex w-full items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-black/75 px-3 py-2">
            <span className="min-w-0 flex-1 truncate text-xs font-medium text-[var(--accent-bright)]">
              {shareUrl}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="mono-btn-ghost inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-medium"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[var(--accent-bright)]" />
                  <span>{ui.copied}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                  <span>{ui.copy}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
