import { useState, useEffect, lazy, Suspense } from 'react';
import { ArrowUp, Search as SearchIcon, TerminalSquare, Palette, Sparkles } from 'lucide-react';
import { motion, AnimatePresence, useScroll, useSpring, useReducedMotion } from 'framer-motion';
import { navLinks, socials, profile } from '@/lib/profile-data';
import OptimizedImage from '@/components/OptimizedImage';
const CommandPalette = lazy(() => import('@/components/CommandPalette'));
import { InsetTrayNavbar } from '@/components/ui/inset-tray-navbar';
import SectionErrorBoundary from '@/components/SectionErrorBoundary';
const TerminalEasterEgg = lazy(() => import('@/components/TerminalEasterEgg'));
const NaraWidget = lazy(() => import('@/components/nara/NaraWidget'));
import { useTheme, THEMES, MATERIALS } from '@/lib/ThemeContext';
import { useLanguage } from '@/lib/LanguageContext';

/**
 * Progressive SVG displacement filter for Chromium desktop Liquid Glass lensing.
 * Rendered only when Liquid Glass is active and reduced-motion is off.
 */
function LiquidGlassFilter() {
  return (
    <svg
      width="0"
      height="0"
      aria-hidden="true"
      className="pointer-events-none fixed opacity-0"
    >
      <defs>
        <filter id="lg-refract" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.012" numOctaves="2" seed="3" result="noise" />
          <feGaussianBlur in="noise" stdDeviation="2.5" result="softNoise" />
          <feDisplacementMap in="SourceGraphic" in2="softNoise" scale="10" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}

const NAV_TRANSLATIONS = {
  en: { Home: 'Home', About: 'About', Journey: 'Journey', Projects: 'Projects', Skills: 'Skills', Gallery: 'Gallery', GitHub: 'GitHub', Contact: 'Contact' },
  id: { Home: 'Beranda', About: 'Tentang', Journey: 'Jejak', Projects: 'Proyek', Skills: 'Keahlian', Gallery: 'Galeri', GitHub: 'GitHub', Contact: 'Kontak' },
};
export default function Layout({ children }) {
  const { cycleTheme, setTheme, currentTheme, material, isLiquidGlass, setMaterial, toggleMaterial } = useTheme();
  const { lang, setLang } = useLanguage();
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const [showScrollTop, setShowScrollTop] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  useEffect(() => {
    const handleScroll = () => {
      const scrollPos = window.scrollY;
      setIsScrolled(scrollPos > 10);
      setShowScrollTop(scrollPos > 500);
      
      const sections = navLinks.map(link => link.href.replace('#', ''));
      const scrollMargin = 120;

      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const offsetTop = element.offsetTop - scrollMargin;
          const offsetBottom = offsetTop + element.offsetHeight;

          if (scrollPos >= offsetTop && scrollPos < offsetBottom) {
            setActiveSection(section);
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    // Sync immediately so the navbar/scroll-spy state is correct when the
    // page loads already scrolled (reload mid-page, anchor navigation)
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (href) => {
    const element = document.querySelector(href);
    if (element) {
      const offsetTop = element.offsetTop - 80;
      window.scrollTo({
        top: offsetTop,
        behavior: shouldReduceMotion ? 'auto' : 'smooth'
      });
    }
  };

  return (
    <div className="lg-canvas min-h-screen bg-zinc-950 text-white font-inter">
      {/* Chromium desktop progressive SVG refraction filter (Liquid Glass only) */}
      {isLiquidGlass && !shouldReduceMotion && <LiquidGlassFilter />}

      {/* Background gradient mesh — elevated luminous aurora in Liquid Glass mode */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {isLiquidGlass ? (
          <>
            <div
              className="absolute -top-24 left-1/4 rounded-full opacity-25"
              style={{
                width: '36rem',
                height: '36rem',
                filter: 'blur(120px)',
                background: 'radial-gradient(circle, hsl(var(--accent-web)) 0%, transparent 70%)',
                animation: shouldReduceMotion ? 'none' : 'bgBreathe2 14s ease-in-out infinite',
              }}
            />
            <div
              className="absolute bottom-1/4 rounded-full opacity-20"
              style={{
                right: '20%',
                width: '34rem',
                height: '34rem',
                filter: 'blur(130px)',
                background: 'radial-gradient(circle, hsl(var(--accent-ai)) 0%, transparent 70%)',
                animation: shouldReduceMotion ? 'none' : 'bgBreathe3 18s ease-in-out infinite',
              }}
            />
            <div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-15"
              style={{
                width: '42rem',
                height: '28rem',
                filter: 'blur(140px)',
                background: 'radial-gradient(ellipse, rgba(186,230,253,0.45) 0%, hsl(var(--accent-web) / 0.25) 45%, transparent 75%)',
              }}
            />
          </>
        ) : (
          <>
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-accent-web/10 rounded-full blur-3xl" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent-ai/5 rounded-full blur-3xl" />
          </>
        )}
      </div>

      {/* Navbar — Inset-Tray Navbar with smooth sliding raised pill & mobile tray drawer */}
      <InsetTrayNavbar
        align="center"
        maxWidth={1280}
        height={isScrolled ? 56 : 64}
        className={isScrolled ? 'lg-scroll-edge' : ''}
        menuLabel={lang === 'id' ? 'Menu navigasi' : 'Navigation menu'}
        closeMenuLabel={lang === 'id' ? 'Tutup menu navigasi' : 'Close navigation menu'}
        navStyle={{
          transition: 'background 400ms cubic-bezier(0.22, 1, 0.36, 1), backdrop-filter 400ms cubic-bezier(0.22, 1, 0.36, 1), border-color 400ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 400ms cubic-bezier(0.22, 1, 0.36, 1), padding 400ms cubic-bezier(0.22, 1, 0.36, 1)',
          paddingTop: 'env(safe-area-inset-top, 0px)',
          background: isScrolled
            ? isLiquidGlass
              ? 'linear-gradient(180deg, rgba(15, 23, 42, 0.56) 0%, rgba(7, 11, 24, 0.42) 100%)'
              : 'rgba(9, 9, 11, 0.82)'
            : 'transparent',
          backdropFilter: isScrolled
            ? isLiquidGlass
              ? 'blur(24px) saturate(200%) brightness(1.05)'
              : 'blur(16px) saturate(180%)'
            : 'none',
          WebkitBackdropFilter: isScrolled
            ? isLiquidGlass
              ? 'blur(24px) saturate(200%) brightness(1.05)'
              : 'blur(16px) saturate(180%)'
            : 'none',
          borderBottom: isScrolled
            ? isLiquidGlass
              ? '1px solid rgba(255,255,255,0.16)'
              : '1px solid rgba(255,255,255,0.06)'
            : '1px solid transparent',
          boxShadow: isScrolled
            ? isLiquidGlass
              ? 'inset 0 -1px 0 rgba(255,255,255,0.08), 0 8px 36px rgba(2,6,23,0.45)'
              : '0 1px 40px rgba(0,0,0,0.3)'
            : 'none',
        }}
        topSlot={
          <motion.div
            className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-accent-web to-transparent origin-left"
            style={{ scaleX }}
          />
        }
        logo={
          <motion.a
            href="#hero"
            onClick={(e) => { e.preventDefault(); scrollToSection('#hero'); }}
            className="flex items-center gap-2 group"
            whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
          >
            <div className="relative">
              <div className="absolute -inset-1 bg-gradient-to-r from-accent-web to-accent-ai rounded-full blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
              <OptimizedImage src={profile.brand.dark} alt="QoidLab Logo" loading="eager" className="relative h-8 sm:h-9 w-auto" />
            </div>
          </motion.a>
        }
        items={navLinks.map((link) => ({
          name: link.name,
          label: NAV_TRANSLATIONS[lang]?.[link.name] || link.name,
          href: link.href,
          active: activeSection === link.href.replace('#', ''),
        }))}
        onSelect={scrollToSection}
        rightSlot={
          <div className="hidden lg:flex items-center gap-2">
            {/* Language Selector */}
            <div className="lg-control flex items-center p-0.5 rounded-full bg-white/5 border border-border-soft text-xs font-mono">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2.5 py-1.5 rounded-full transition-all ${
                  lang === 'en'
                    ? 'bg-accent-web text-accent-web-foreground font-bold shadow-sm'
                    : 'text-zinc-400 hover:text-white'
                }`}
                aria-label="Switch language to English"
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('id')}
                className={`px-2.5 py-1.5 rounded-full transition-all ${
                  lang === 'id'
                    ? 'bg-accent-web text-accent-web-foreground font-bold shadow-sm'
                    : 'text-zinc-400 hover:text-white'
                }`}
                aria-label="Ganti bahasa ke Bahasa Indonesia"
              >
                ID
              </button>
            </div>

            {/* Theme Accent Toggle */}
            <motion.button
              onClick={cycleTheme}
              className="lg-control flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/5 border border-border-soft text-text-muted hover:text-white hover:bg-white/10 transition-colors group relative"
              whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.95 }}
              aria-label={lang === 'id' ? `Tema aktif: ${currentTheme.label}. Klik untuk mengganti.` : `Current theme: ${currentTheme.label}. Click to cycle.`}
              title={lang === 'id' ? `Tema: ${currentTheme.label}. Klik untuk mengganti.` : `Theme: ${currentTheme.label}. Click to cycle.`}
            >
              <Palette className="w-4 h-4" aria-hidden="true" />
              <div className="flex -space-x-1">
                {THEMES.slice(0, 3).map(t => (
                  <div
                    key={t.id}
                    className="w-2 h-2 rounded-full border border-zinc-800"
                    style={{ backgroundColor: t.primary }}
                  />
                ))}
              </div>
            </motion.button>

            {/* Surface Material Toggle — Standard ↔ Liquid Glass */}
            <motion.button
              type="button"
              onClick={toggleMaterial}
              aria-pressed={isLiquidGlass}
              className={`lg-control flex items-center justify-center p-2 rounded-full border transition-colors ${
                isLiquidGlass
                  ? 'border-white/30 text-white bg-white/15'
                  : 'bg-white/5 border-border-soft text-text-muted hover:text-white hover:bg-white/10'
              }`}
              whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.95 }}
              aria-label={
                lang === 'id'
                  ? `Mode tampilan: ${isLiquidGlass ? 'Liquid Glass' : 'Standard'}. Klik untuk mengganti.`
                  : `Surface mode: ${isLiquidGlass ? 'Liquid Glass' : 'Standard'}. Click to toggle.`
              }
              title={
                lang === 'id'
                  ? `Tampilan: ${isLiquidGlass ? 'Liquid Glass' : 'Standard'} (Ctrl+Shift+G)`
                  : `Surface: ${isLiquidGlass ? 'Liquid Glass' : 'Standard'} (Ctrl+Shift+G)`
              }
            >
              <Sparkles className={`w-4 h-4 ${isLiquidGlass ? 'text-accent-web' : ''}`} aria-hidden="true" />
            </motion.button>

            <motion.button
              onClick={() => window.dispatchEvent(new CustomEvent('open-command-palette'))}
              className="lg-control flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/5 border border-border-soft text-text-muted text-xs font-medium hover:bg-white/10 hover:text-white transition-colors"
              whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.95 }}
              aria-label={lang === 'id' ? 'Buka palet perintah' : 'Open command palette'}
            >
              <SearchIcon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{lang === 'id' ? 'Cari' : 'Search'}</span>
              <kbd className="ml-0.5 px-1.5 py-0.5 rounded-full bg-white/10 text-[10px] font-mono text-text-muted">⌘K</kbd>
            </motion.button>

            <motion.a
              href="#contact"
              onClick={(e) => { e.preventDefault(); scrollToSection('#contact'); }}
              className="lg-cta relative inline-flex items-center justify-center px-5 py-2 overflow-hidden text-xs font-semibold text-white transition-all duration-300 bg-[hsl(var(--accent-web-btn))] rounded-full hover:brightness-110 group whitespace-nowrap"
              whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.95 }}
            >
              <span className="absolute w-0 h-0 transition-all duration-500 ease-out bg-white rounded-full group-hover:w-56 group-hover:h-56 opacity-10"></span>
              <span className="relative">{lang === 'id' ? 'Mari Bicara' : "Let's Talk"}</span>
            </motion.a>
          </div>
        }
        mobileFooter={
          <>
            {/* Theme toggle — mobile drawer */}
            <div className="flex items-center justify-between px-3 py-1.5">
              <div className="flex items-center gap-2 text-zinc-400 text-xs font-medium">
                <Palette className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lang === 'id' ? 'Tema' : 'Theme'}</span>
              </div>
              <div className="flex items-center gap-1">
                {THEMES.map(t => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTheme(t.id)}
                    className="w-9 h-9 flex items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-white"
                    aria-label={lang === 'id' ? `Ganti ke tema ${t.label}` : `Switch to ${t.label} theme`}
                    title={t.label}
                  >
                    <span
                      className={`w-5 h-5 rounded-full border-2 transition-all duration-200 block ${
                        currentTheme.id === t.id ? 'border-white scale-110' : 'border-transparent opacity-55 hover:opacity-85'
                      }`}
                      style={{ backgroundColor: t.primary }}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Surface material toggle — mobile drawer */}
            <div className="flex items-center justify-between px-3 py-1.5 border-t border-white/5">
              <div className="flex items-center gap-2 text-zinc-400 text-xs font-medium">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lang === 'id' ? 'Tampilan' : 'Surface'}</span>
              </div>
              <div className="lg-control flex items-center p-0.5 rounded-full bg-white/5 border border-border-soft text-[11px] font-medium">
                {MATERIALS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMaterial(m.id)}
                    aria-pressed={material === m.id}
                    className={`px-2.5 py-1 rounded-full transition-all ${
                      material === m.id
                        ? 'lg-pill bg-accent-web text-accent-web-foreground font-semibold'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Language switcher — mobile drawer */}
            <div className="flex items-center justify-between px-3 py-1.5 border-t border-white/5">
              <span className="text-zinc-400 text-xs font-medium">
                {lang === 'id' ? 'Bahasa' : 'Language'}
              </span>
              <div className="lg-control flex items-center p-0.5 rounded-full bg-white/5 border border-border-soft text-xs font-mono">
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`px-3 py-1 rounded-full transition-all ${
                    lang === 'en'
                      ? 'bg-accent-web text-accent-web-foreground font-bold'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLang('id')}
                  className={`px-3 py-1 rounded-full transition-all ${
                    lang === 'id'
                      ? 'bg-accent-web text-accent-web-foreground font-bold'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  ID
                </button>
              </div>
            </div>

            {/* Primary CTA — mobile drawer */}
            <a
              href="#contact"
              data-close-drawer=""
              onClick={(e) => { e.preventDefault(); scrollToSection('#contact'); }}
              className="lg-cta block mt-1 px-4 py-2.5 bg-[hsl(var(--accent-web-btn))] hover:brightness-110 rounded-xl text-sm font-semibold text-center text-white transition-all"
            >
              {lang === 'id' ? 'Mari Bicara' : "Let's Talk"}
            </a>
          </>
        }
      />

      {/* Main Content — renders immediately at full opacity for fast LCP and valid skip-link target */}
      <main id="main-content" tabIndex={-1} className="relative outline-none">
        {children}
      </main>

      {/* Scroll to Top */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.8, y: 20 }}
            onClick={() => window.scrollTo({ top: 0, behavior: shouldReduceMotion ? 'auto' : 'smooth' })}
            // Positioned above the NARA avatar bubble (bottom-5/6, h-20/24) so
            // the two never overlap on mobile or desktop — the avatar sits at the same corner.
            className="lg-control lg-refract fixed bottom-[8.5rem] right-4 z-40 p-4 rounded-2xl bg-accent-web text-white shadow-glow-web hover:brightness-110 transition-colors group sm:bottom-36 sm:right-7"
            aria-label={lang === 'id' ? 'Kembali ke atas' : 'Scroll to top'}
            whileHover={shouldReduceMotion ? undefined : { y: -5 }}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.9 }}
          >
            <ArrowUp className="w-6 h-6 group-hover:animate-bounce" aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Footer */}
      {/* Command Palette — lazy-loaded so projects-data & cmdk stay off the LCP bundle */}
      <Suspense fallback={null}>
        <CommandPalette />
      </Suspense>

      {/* NARA — floating portfolio guide. Lazy: the widget chunk is fetched
          only after the intro completes and the widget is actually revealed.
          A failed chunk load degrades to nothing, never a white screen. */}
      <SectionErrorBoundary scope="NARA" fallback={null}>
        <Suspense fallback={null}>
          <NaraWidget activeSection={activeSection} />
        </Suspense>
      </SectionErrorBoundary>

      {/* Terminal Easter Egg — Ctrl+` / Cmd+` */}
      <Suspense fallback={null}>
        <TerminalEasterEgg />
      </Suspense>
      <footer className="lg-sheet relative border-t border-border-soft bg-zinc-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 items-center text-center md:text-left">
            <div className="space-y-4">
              <motion.div 
                className="flex flex-col items-center md:items-start gap-2"
                whileHover={shouldReduceMotion ? undefined : { scale: 1.02 }}
              >
                <OptimizedImage src={profile.brand.primary} alt="QoidLab — Build. Innovate. Inspire." className="h-11 w-auto" />
                <p className="text-text-body text-sm font-medium tracking-wide">{profile.role}</p>
              </motion.div>
              <p className="text-text-muted text-sm max-w-xs mx-auto md:mx-0">
                {lang === 'id'
                  ? 'Membangun aplikasi web end-to-end dan pengalaman digital yang cerdas.'
                  : 'Building end-to-end web applications and intelligent digital experiences.'}
              </p>
            </div>
            
            <div className="flex flex-col items-center gap-4">
              <div className="flex items-center gap-6">
                {navLinks.slice(0, 3).map(link => (
                  <a key={link.name} href={link.href} onClick={(e) => { e.preventDefault(); scrollToSection(link.href); }} className="text-text-muted hover:text-white text-sm transition-colors">
                    {NAV_TRANSLATIONS[lang]?.[link.name] || link.name}
                  </a>
                ))}
              </div>
              <p className="text-text-muted text-xs font-medium uppercase tracking-widest">
                © {new Date().getFullYear()} QoidLab · {profile.name}. {lang === 'id' ? 'Hak cipta dilindungi.' : 'All rights reserved.'}
              </p>
            </div>
            
            <div className="flex flex-col items-center md:items-end gap-6">
              {/* Social links + Terminal */}
              <div className="flex items-center gap-3">
                {socials.map((social) => (
                  <motion.a
                    key={social.name}
                    href={social.href}
                    aria-label={social.name}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="lg-pill p-3 rounded-xl bg-white/5 border border-border-soft text-text-muted hover:text-white hover:border-border-soft-strong transition-all"
                    whileHover={shouldReduceMotion ? undefined : { scale: 1.1, y: -2 }}
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.9 }}
                  >
                    <social.icon className="w-5 h-5" aria-hidden="true" />
                  </motion.a>
                ))}
                <motion.button
                  onClick={() => window.dispatchEvent(new CustomEvent('open-terminal'))}
                  aria-label={lang === 'id' ? 'Buka terminal interaktif (Ctrl+`)' : 'Open interactive terminal (Ctrl+`)'}
                  title={lang === 'id' ? 'Terminal interaktif — Ctrl+`' : 'Interactive terminal — Ctrl+`'}
                  className="lg-pill p-3 rounded-xl bg-white/5 border border-border-soft text-text-muted hover:text-white hover:border-border-soft-strong transition-all"
                  whileHover={shouldReduceMotion ? undefined : { scale: 1.1, y: -2 }}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.9 }}
                >
                  <TerminalSquare className="w-5 h-5" aria-hidden="true" />
                </motion.button>
              </div>

              {/* Theme picker — footer */}
              <div className="w-full pt-4 border-t border-white/[0.04]">
                <div className="flex flex-col items-center md:items-end gap-2.5">
                  <span className="text-[10px] font-bold text-text-muted uppercase tracking-[0.15em]">
                    {lang === 'id' ? 'Tema Aksen' : 'Accent Theme'}
                  </span>
                  <div className="flex items-center gap-2">
                    {THEMES.map(t => (
                      <motion.button
                        key={t.id}
                        onClick={() => setTheme(t.id)}
                        className="w-11 h-11 flex items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-white"
                        whileHover={shouldReduceMotion ? undefined : { scale: 1.15 }}
                        whileTap={shouldReduceMotion ? undefined : { scale: 0.9 }}
                        aria-label={lang === 'id' ? `Ganti ke tema ${t.label}` : `Switch to ${t.label} theme`}
                        title={t.label}
                      >
                        <span
                          className={`relative rounded-full transition-all duration-300 block ${
                            currentTheme.id === t.id
                              ? 'w-7 h-7 shadow-lg'
                              : 'w-5 h-5 opacity-40 hover:opacity-80'
                          }`}
                          style={{ backgroundColor: t.primary }}
                        >
                          {currentTheme.id === t.id && (
                            <motion.span
                              layoutId="footerThemeDot"
                              className="absolute inset-0 rounded-full border border-white/40"
                              transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
                            />
                          )}
                        </span>
                      </motion.button>
                    ))}
                  </div>
                  <span className="text-[9px] font-medium text-text-muted">
                    {currentTheme.label}
                  </span>

                  {/* Surface material toggle — footer */}
                  <div className="pt-2 flex flex-col items-center md:items-end gap-1.5">
                    <span className="text-[10px] font-bold text-text-muted uppercase tracking-[0.15em]">
                      {lang === 'id' ? 'Mode Permukaan' : 'Surface Mode'}
                    </span>
                    <div className="lg-control inline-flex items-center p-1 rounded-full bg-white/5 border border-border-soft text-[11px] font-medium">
                      {MATERIALS.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setMaterial(m.id)}
                          aria-pressed={material === m.id}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full transition-all ${
                            material === m.id
                              ? 'lg-pill bg-accent-web text-accent-web-foreground font-semibold'
                              : 'text-zinc-400 hover:text-white'
                          }`}
                        >
                          {m.id === 'liquid-glass' && <Sparkles className="w-3 h-3" aria-hidden="true" />}
                          <span>{m.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}
