import { useLocation } from 'react-router-dom';
import { profile } from '@/lib/profile-data';
import { useCopy } from '@/lib/LanguageContext';
import { useTheme } from '@/lib/ThemeContext';

const COPY = {
  en: {
    title: 'Page Not Found',
    descPre: 'The page',
    descPost: 'could not be found in this application.',
    goHome: 'Go Home',
  },
  id: {
    title: 'Halaman Tidak Ditemukan',
    descPre: 'Halaman',
    descPost: 'tidak ditemukan di aplikasi ini.',
    goHome: 'Kembali ke Beranda',
  },
};

export default function PageNotFound() {
  const location = useLocation();
  const pageName = location.pathname.substring(1);
  const t = useCopy(COPY);
  const { isLiquidGlass } = useTheme();

  return (
    <div
      className={
        isLiquidGlass
          ? 'lg-canvas min-h-screen flex items-center justify-center p-6 bg-zinc-950'
          : 'min-h-screen flex items-center justify-center p-6 bg-slate-50'
      }
    >
      <div className={isLiquidGlass ? 'lg-sheet rounded-3xl p-8 max-w-md w-full' : 'max-w-md w-full'}>
        <div className="text-center space-y-6">
          <div className="flex justify-center">
            <img
              src={isLiquidGlass ? profile.brand.dark : profile.brand.light}
              alt="QoidLab"
              className="h-10 w-auto"
            />
          </div>

          {/* 404 Error Code */}
          <div className="space-y-2">
            <h1 className={isLiquidGlass ? 'text-7xl font-light text-white/30' : 'text-7xl font-light text-slate-300'}>
              404
            </h1>
            <div className={isLiquidGlass ? 'h-0.5 w-16 bg-white/15 mx-auto' : 'h-0.5 w-16 bg-slate-200 mx-auto'}></div>
          </div>

          {/* Main Message */}
          <div className="space-y-3">
            <h2 className={isLiquidGlass ? 'text-2xl font-medium text-white' : 'text-2xl font-medium text-slate-800'}>
              {t.title}
            </h2>
            <p className={isLiquidGlass ? 'text-zinc-300 leading-relaxed' : 'text-slate-600 leading-relaxed'}>
              {t.descPre}{' '}
              <span className={isLiquidGlass ? 'font-medium text-white' : 'font-medium text-slate-700'}>
                &ldquo;{pageName}&rdquo;
              </span>{' '}
              {t.descPost}
            </p>
          </div>

          {/* Action Button */}
          <div className="pt-6">
            <button
              onClick={() => (window.location.href = '/')}
              className={
                isLiquidGlass
                  ? 'lg-cta inline-flex items-center px-5 py-2.5 text-sm font-semibold text-white bg-[hsl(var(--accent-web-btn))] rounded-xl hover:brightness-110 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent-web'
                  : 'inline-flex items-center px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:border-slate-300 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500'
              }
            >
              <svg
                className="w-4 h-4 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                />
              </svg>
              {t.goHome}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
