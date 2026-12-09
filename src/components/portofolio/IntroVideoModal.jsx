// IntroVideoModal — luxury double-bezel video lightbox for the portfolio intro.
// Rendered through a portal because HeroSection clips overflow (overflow-x-clip),
// which would otherwise cut the backdrop at the hero's bounds.
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X, Play } from 'lucide-react';
import { useLanguage } from '@/lib/LanguageContext';

const VIDEO_SRC = '/media/intro/qoidlab-intro-720.mp4';
const VIDEO_FULL_SRC = '/media/intro/qoidlab-intro.mp4';
const VIDEO_POSTER = '/media/intro/qoidlab-intro-poster.webp';

const COPY = {
  en: {
    eyebrow: 'QoidLab · Intro',
    title: 'Portfolio Introduction',
    dialog: 'Portfolio introduction video',
    close: 'Close video',
    quality: '720p',
    duration: '1:44',
    hint: 'Esc to close · Space to play or pause',
    error: 'Video could not be loaded.',
    errorLink: 'Open the full-quality version',
  },
  id: {
    eyebrow: 'QoidLab · Intro',
    title: 'Perkenalan Portofolio',
    dialog: 'Video perkenalan portofolio',
    close: 'Tutup video',
    quality: '720p',
    duration: '1:44',
    hint: 'Esc untuk menutup · Spasi untuk putar atau jeda',
    error: 'Video gagal dimuat.',
    errorLink: 'Buka versi kualitas penuh',
  },
};

const EASE = [0.16, 1, 0.3, 1];

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.28, ease: EASE } },
  exit: { opacity: 0, transition: { duration: 0.18, ease: EASE } },
};

const panelVariants = {
  hidden: { opacity: 0, scale: 0.96, y: 18 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: 'spring', damping: 30, stiffness: 320, mass: 0.7 },
  },
  exit: { opacity: 0, scale: 0.97, y: 10, transition: { duration: 0.18, ease: EASE } },
};

export default function IntroVideoModal({ open, onClose }) {
  const { lang } = useLanguage();
  const c = COPY[lang] || COPY.en;
  const shouldReduceMotion = useReducedMotion();

  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const videoRef = useRef(null);
  const [failed, setFailed] = useState(false);

  // Reset the error flag each time the modal is reopened.
  useEffect(() => {
    if (open) setFailed(false);
  }, [open]);

  // Keyboard: Escape closes, Tab stays inside the panel.
  useEffect(() => {
    if (!open) return undefined;

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== 'Tab') return;

      const panel = panelRef.current;
      if (!panel) return;
      const focusable = panel.querySelectorAll(
        'button, video[controls], a[href], [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  // Focus management + scroll lock. Restores both on close.
  useEffect(() => {
    if (!open) return undefined;

    const previouslyFocused = document.activeElement;
    const focusTimer = setTimeout(() => closeRef.current?.focus(), 50);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // Mark the lock so post-intro scroll-restore timers in App.jsx leave it alone.
    document.body.dataset.scrollLockedBy = 'intro-video-modal';

    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      delete document.body.dataset.scrollLockedBy;
      const video = videoRef.current;
      if (video) {
        video.pause();
        video.currentTime = 0;
      }
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, [open]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="intro-video-backdrop"
          variants={backdropVariants}
          initial={shouldReduceMotion ? false : 'hidden'}
          animate="visible"
          exit="exit"
          className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6 bg-zinc-950/85 backdrop-blur-xl"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={c.dialog}
        >
          {/* Ambient accent glow behind the sheet — the only colour on screen */}
          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
            aria-hidden="true"
          >
            <div className="h-[60vmin] w-[60vmin] rounded-full bg-accent-web/10 blur-[120px]" />
          </div>

          {/* Double bezel: 1px gradient rim wrapping an opaque dark sheet */}
          <motion.div
            key="intro-video-panel"
            ref={panelRef}
            variants={panelVariants}
            initial={shouldReduceMotion ? false : 'hidden'}
            animate="visible"
            exit="exit"
            className="relative w-full max-w-5xl rounded-[1.75rem] p-px bg-gradient-to-b from-white/15 via-white/[0.06] to-white/[0.03] shadow-2xl shadow-black/60"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="rounded-[calc(1.75rem-1px)] bg-zinc-950/95 overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between gap-4 px-5 sm:px-7 pt-5 pb-4">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-zinc-500">
                    {c.eyebrow}
                  </p>
                  <h2 className="mt-1 truncate text-base sm:text-lg font-bold text-white">
                    {c.title}
                  </h2>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                    {c.quality}
                    <span className="text-zinc-700" aria-hidden="true">·</span>
                    {c.duration}
                  </span>
                  <button
                    ref={closeRef}
                    type="button"
                    onClick={onClose}
                    className="lg-control flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-zinc-400 transition-colors hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-web"
                    aria-label={c.close}
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Video stage */}
              <div className="relative mx-5 sm:mx-7 aspect-video overflow-hidden rounded-xl border border-white/[0.06] bg-black">
                {failed ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
                    <Play className="h-7 w-7 text-zinc-600" aria-hidden="true" />
                    <p className="text-sm text-zinc-400">
                      {c.error}{' '}
                      <a
                        href={VIDEO_FULL_SRC}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-accent-web underline underline-offset-4"
                      >
                        {c.errorLink}
                      </a>
                    </p>
                  </div>
                ) : (
                  <video
                    ref={videoRef}
                    className="absolute inset-0 h-full w-full object-contain"
                    src={VIDEO_SRC}
                    poster={VIDEO_POSTER}
                    controls
                    autoPlay
                    muted
                    playsInline
                    preload="auto"
                    aria-label={c.title}
                    onError={() => setFailed(true)}
                  />
                )}
              </div>

              {/* Footer hint */}
              <div className="flex items-center justify-between gap-3 px-5 sm:px-7 py-3.5">
                <p className="text-[11px] text-zinc-500">{c.hint}</p>
                <span className="sm:hidden text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  {c.quality} · {c.duration}
                </span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
