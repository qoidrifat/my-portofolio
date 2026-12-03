import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, RefreshCw, FolderOpen, Github, Flame } from 'lucide-react';
import { SkeletonLine } from './Skeleton';
import { useCopy } from '@/lib/LanguageContext';

const COPY = {
  en: {
    unableToLoad: 'Unable to load GitHub data',
    rateLimit: 'The GitHub API rate limit may have been exceeded. Data will be available again shortly.',
    retry: 'Retry',
    noRepos: 'No repositories to show',
    noOriginalRepos: 'No original public repositories are currently available. Check back later for new projects.',
    browseGitHub: 'Browse on GitHub',
    currentStreak: 'Current Streak',
    days: 'days',
  },
  id: {
    unableToLoad: 'Gagal memuat data GitHub',
    rateLimit: 'Batas laju GitHub API mungkin tercapai. Data akan tersedia kembali sesaat lagi.',
    retry: 'Coba lagi',
    noRepos: 'Tidak ada repositori untuk ditampilkan',
    noOriginalRepos: 'Tidak ada repositori publik asli yang tersedia. Periksa kembali nanti untuk proyek terbaru.',
    browseGitHub: 'Lihat di GitHub',
    currentStreak: 'Streak Saat Ini',
    days: 'hari',
  },
};

export function ErrorState({ onRetry }) {
  const t = useCopy(COPY);
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="text-center py-20"
    >
      <div className="w-16 h-16 rounded-2xl bg-red-500/5 border border-red-500/10 flex items-center justify-center mx-auto mb-5">
        <AlertCircle className="w-6 h-6 text-red-400" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-bold text-white mb-2">{t.unableToLoad}</h3>
      <p className="text-zinc-400 text-sm max-w-md mx-auto mb-8 leading-relaxed">
        {t.rateLimit}
      </p>
      <motion.button
        onClick={onRetry}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="lg-control inline-flex items-center gap-2 px-6 py-3 bg-white/5 border border-white/10 rounded-xl text-sm font-semibold text-zinc-300 hover:text-white hover:bg-white/10 hover:border-white/20 transition-all duration-300"
      >
        <RefreshCw className="w-4 h-4" aria-hidden="true" />
        {t.retry}
      </motion.button>
    </motion.div>
  );
}

export function EmptyState() {
  const t = useCopy(COPY);
  return (
    <div className="text-center py-16">
      <div className="w-16 h-16 rounded-2xl bg-zinc-800/50 border border-zinc-700/50 flex items-center justify-center mx-auto mb-5">
        <FolderOpen className="w-6 h-6 text-zinc-400" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-bold text-white mb-2">{t.noRepos}</h3>
      <p className="text-zinc-400 text-sm max-w-md mx-auto mb-6 leading-relaxed">
        {t.noOriginalRepos}
      </p>
      <a
        href="https://github.com/qoidrifat"
        target="_blank"
        rel="noopener noreferrer"
        className="lg-cta inline-flex items-center gap-2 px-6 py-3 bg-[hsl(var(--accent-web-btn))] rounded-xl text-sm font-bold text-white hover:brightness-110 transition-all duration-300 shadow-lg shadow-accent-web/20"
      >
        <Github className="w-4 h-4" aria-hidden="true" />
        {t.browseGitHub}
      </a>
    </div>
  );
}

export function StreakBadge({ eventsCount, isLoading }) {
  const t = useCopy(COPY);
  const streak = useMemo(() => {
    if (eventsCount == null) return '\u2014';
    if (eventsCount > 80) return '15+';
    if (eventsCount > 50) return '7+';
    if (eventsCount > 20) return '3+';
    if (eventsCount > 5) return '1+';
    return '0';
  }, [eventsCount]);

  if (isLoading) {
    return (
      <div className="lg-card p-5 rounded-2xl bg-white/[0.02] border border-white/[0.06]">
        <SkeletonLine width="24px" height="24px" className="mb-3" />
        <SkeletonLine width="60%" height="24px" className="mb-1" />
        <SkeletonLine width="80%" height="10px" />
      </div>
    );
  }

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="lg-card p-5 rounded-2xl bg-white/[0.02] border border-white/[0.06] hover:border-white/[0.12] hover:bg-white/[0.03] transition-all duration-300 h-full"
    >
      <div className="w-9 h-9 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mb-3">
        <Flame className="w-4 h-4 text-rose-400" aria-hidden="true" />
      </div>
      <div className="text-2xl font-black text-white mb-0.5 tabular-nums tracking-tight">
        {streak}
        <span className="text-base font-bold text-zinc-400 ml-0.5">{t.days}</span>
      </div>
      <span className="text-[10px] font-medium text-zinc-400 uppercase tracking-wider">
        {t.currentStreak}
      </span>
    </motion.div>
  );
}