import { useEffect, useCallback, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Command as CommandPrimitive } from 'cmdk';
import { Search } from 'lucide-react';
import {
  Home,
  User,
  Code2,
  Image,
  Mail,
  Download,
  Github,
  Linkedin,
  MessageCircle,
  Brain,
  Sparkles,
  Palette,
} from 'lucide-react';
import { profile, navLinks, socials } from '@/lib/profile-data';
import { projects } from '@/lib/projects-data';
import { useLanguage } from '@/lib/LanguageContext';
import { useTheme } from '@/lib/ThemeContext';

const SECTION_LABELS = {
  en: { Home: 'Home', About: 'About', Journey: 'Journey', Projects: 'Projects', Skills: 'Skills', Gallery: 'Gallery', GitHub: 'GitHub', Contact: 'Contact' },
  id: { Home: 'Beranda', About: 'Tentang', Journey: 'Jejak', Projects: 'Proyek', Skills: 'Keahlian', Gallery: 'Galeri', GitHub: 'GitHub', Contact: 'Kontak' },
};

const ICON_MAP = {
  Home,
  About: User,
  Skills: Code2,
  Projects: Brain,
  Gallery: Image,
  Contact: Mail,
};

const PALETTE_COPY = {
  en: {
    ariaLabel: 'Command palette',
    placeholder: 'Search pages, projects, actions...',
    empty: 'No results found.',
    quickActions: 'Quick Actions',
    sections: 'Sections',
    projects: 'Projects',
    scrollTo: (name) => `Scroll to ${name} section`,
    downloadResume: 'Download Resume',
    downloadResumeDesc: `Download ${profile.name}'s resume (PDF)`,
    openGithub: 'Open GitHub',
    openGithubDesc: 'View source code and repositories',
    openLinkedin: 'Open LinkedIn',
    openLinkedinDesc: 'Connect on LinkedIn',
    contactWhatsapp: 'Contact via WhatsApp',
    contactWhatsappDesc: 'Send a message directly',
    toggleGlass: (isGlass) => (isGlass ? 'Switch to Standard Surface' : 'Enable Liquid Glass Surface'),
    toggleGlassDesc: 'Toggle Apple-inspired optical glass mode (Ctrl+Shift+G)',
    cycleAccent: 'Cycle Accent Theme',
    cycleAccentDesc: 'Switch between Ocean, Royal, Sunset, Forest & Bloom (Ctrl+Shift+T)',
    navHint: 'Navigate',
    openHint: 'Open',
    closeHint: 'Close',
  },
  id: {
    ariaLabel: 'Palet perintah',
    placeholder: 'Cari halaman, proyek, aksi...',
    empty: 'Tidak ada hasil ditemukan.',
    quickActions: 'Aksi Cepat',
    sections: 'Bagian Halaman',
    projects: 'Proyek',
    scrollTo: (name) => `Gulir ke bagian ${name}`,
    downloadResume: 'Unduh CV',
    downloadResumeDesc: `Unduh CV ${profile.name} (PDF)`,
    openGithub: 'Buka GitHub',
    openGithubDesc: 'Lihat kode sumber dan repositori',
    openLinkedin: 'Buka LinkedIn',
    openLinkedinDesc: 'Terhubung di LinkedIn',
    contactWhatsapp: 'Hubungi via WhatsApp',
    contactWhatsappDesc: 'Kirim pesan secara langsung',
    toggleGlass: (isGlass) => (isGlass ? 'Ganti ke Tampilan Standard' : 'Aktifkan Mode Liquid Glass'),
    toggleGlassDesc: 'Ganti efek permukaan kaca optik (Ctrl+Shift+G)',
    cycleAccent: 'Ganti Tema Aksen',
    cycleAccentDesc: 'Pilih antara Ocean, Royal, Sunset, Forest & Bloom (Ctrl+Shift+T)',
    navHint: 'Navigasi',
    openHint: 'Buka',
    closeHint: 'Tutup',
  },
};

export default function CommandPalette() {
  const { lang } = useLanguage();
  const { isLiquidGlass, toggleMaterial, cycleTheme } = useTheme();
  const t = PALETTE_COPY[lang] || PALETTE_COPY.en;
  const labels = SECTION_LABELS[lang] || SECTION_LABELS.en;
  const [open, setOpen] = useState(false);

  const sectionActions = navLinks.map(link => {
    const label = labels[link.name] || link.name;
    return {
      id: `section-${link.name.toLowerCase()}`,
      label,
      description: t.scrollTo(label),
      icon: ICON_MAP[link.name] || Search,
      action: 'scroll',
      href: link.href,
    };
  });

  const quickActions = [
    {
      id: 'toggle-liquid-glass',
      label: t.toggleGlass(isLiquidGlass),
      description: t.toggleGlassDesc,
      icon: Sparkles,
      action: 'toggle-material',
    },
    {
      id: 'cycle-accent-theme',
      label: t.cycleAccent,
      description: t.cycleAccentDesc,
      icon: Palette,
      action: 'cycle-theme',
    },
    {
      id: 'download-resume',
      label: t.downloadResume,
      description: t.downloadResumeDesc,
      icon: Download,
      action: 'link',
      href: profile.resumeUrl,
    },
    {
      id: 'open-github',
      label: t.openGithub,
      description: t.openGithubDesc,
      icon: Github,
      action: 'link',
      href: socials.find(s => s.name === 'GitHub')?.href || '#',
    },
    {
      id: 'open-linkedin',
      label: t.openLinkedin,
      description: t.openLinkedinDesc,
      icon: Linkedin,
      action: 'link',
      href: socials.find(s => s.name === 'LinkedIn')?.href || '#',
    },
    {
      id: 'contact-whatsapp',
      label: t.contactWhatsapp,
      description: t.contactWhatsappDesc,
      icon: MessageCircle,
      action: 'link',
      href: 'https://wa.me/6282337753394',
    },
  ];

  const projectActions = projects.map(p => ({
    id: `project-${p.id}`,
    label: p.title,
    description: p.category,
    icon: p.icon || Brain,
    action: 'project',
    project: p,
  }));
  // Mirror of `open` for global key handlers (avoids re-binding per toggle)
  const openRef = useRef(false);
  useEffect(() => { openRef.current = open; }, [open]);

  // ── Keyboard shortcut: Cmd+K / Ctrl+K ──
  useEffect(() => {
    const down = (e) => {
      // Ignore shortcuts while the intro overlay is up — the palette would
      // open invisibly underneath it (intro z-index 9999 > palette 9998)
      if (document.querySelector('[data-intro-overlay]')) return;
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
      // Only consume Escape when the palette is actually open, so other
      // overlays (modal, lightbox, terminal) don't all close at once
      if (e.key === 'Escape' && openRef.current) {
        e.stopImmediatePropagation();
        setOpen(false);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  // ── External trigger — navbar Search button dispatches this event ──
  useEffect(() => {
    const openPalette = () => setOpen(true);
    window.addEventListener('open-command-palette', openPalette);
    return () => window.removeEventListener('open-command-palette', openPalette);
  }, []);

  // ── Handle item selection ──
  const handleSelect = useCallback((item) => {
    setOpen(false);

    if (item.action === 'toggle-material') {
      toggleMaterial();
      return;
    }
    if (item.action === 'cycle-theme') {
      cycleTheme();
      return;
    }
    if (item.action === 'scroll' && item.href) {
      const element = document.querySelector(item.href);
      if (element) {
        const offset = element.offsetTop - 80;
        window.scrollTo({ top: offset, behavior: 'smooth' });
      }
    } else if (item.action === 'link' && item.href) {
      if (item.id === 'download-resume') {
        // Trigger download
        const a = document.createElement('a');
        a.href = item.href;
        a.download = 'Qoid-Rifat-CV.pdf';
        a.click();
      } else {
        window.open(item.href, '_blank', 'noopener noreferrer');
      }
    } else if (item.action === 'project' && item.project) {
      // Scroll to projects section and store for modal
      const projectsSection = document.getElementById('projects');
      if (projectsSection) {
        const offset = projectsSection.offsetTop - 80;
        window.scrollTo({ top: offset, behavior: 'smooth' });
        // Brief delay then open project modal if available
        setTimeout(() => {
          // Dispatch a custom event that ProjectSection can listen for
          window.dispatchEvent(
            new CustomEvent('open-project', { detail: item.project })
          );
        }, 600);
      }
    }
  }, [toggleMaterial, cycleTheme]);

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-[9998]"
          >
            {/* Backdrop — click closes; ESC key is handled separately in the parent's useEffect (lines 100-106) so keyboard users have a real close affordance. */}
            {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- Backdrop is decorative dismiss region; ESC and Cmd-K toggles remain available keyboard paths. */}
            <div
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              onClick={() => setOpen(false)}
            />

            {/* Command Dialog — centered floating card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -10 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="absolute top-[12vh] left-1/2 -translate-x-1/2 w-full max-w-lg px-4"
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-label={t.ariaLabel}
                className="lg-sheet relative overflow-hidden rounded-2xl border border-white/[0.08] shadow-2xl"
                style={
                  isLiquidGlass
                    ? undefined
                    : {
                        background: 'rgba(9, 9, 11, 0.92)',
                        backdropFilter: 'blur(32px) saturate(180%)',
                        WebkitBackdropFilter: 'blur(32px) saturate(180%)',
                      }
                }
              >
                <CommandPrimitive className="bg-transparent">
                  <div className="flex items-center border-b border-white/[0.06] px-4">
                    <Search className="mr-3 h-4 w-4 shrink-0 text-zinc-500" />
                    <CommandPrimitive.Input
                      id="cmd-palette-search"
                      name="cmd-palette-search"
                      autoComplete="off"
                      // eslint-disable-next-line jsx-a11y/no-autofocus -- intentional: focus search input on dialog open (ARIA dialog pattern; user just invoked palette via Cmd-K)
                      autoFocus
                      placeholder={t.placeholder}
                      className="flex h-14 w-full rounded-md bg-transparent py-3 text-base text-white outline-none placeholder:text-zinc-500"
                    />
                  </div>
                  <CommandPrimitive.List className="max-h-[360px] overflow-y-auto p-2">
                    <CommandPrimitive.Empty className="py-10 text-center text-sm text-zinc-500">
                      {t.empty}
                    </CommandPrimitive.Empty>

                    {/* Quick Actions */}
                    <CommandPrimitive.Group heading={t.quickActions}>
                      {quickActions.map((item) => (
                        <CommandPrimitive.Item
                          key={item.id}
                          value={item.label}
                          onSelect={() => handleSelect(item)}
                          className="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer text-zinc-300 aria-selected:bg-white/[0.06] aria-selected:text-white data-[selected=true]:bg-white/[0.06] data-[selected=true]:text-white transition-colors"
                        >
                          <div className="w-8 h-8 rounded-lg bg-white/[0.06] border border-white/[0.06] flex items-center justify-center shrink-0">
                            <item.icon className="w-4 h-4 text-accent-web" />
                          </div>
                          <div className="flex flex-col flex-1 min-w-0">
                            <span className="text-sm font-medium truncate">{item.label}</span>
                            <span className="text-xs text-zinc-400 truncate">{item.description}</span>
                          </div>
                        </CommandPrimitive.Item>
                      ))}
                    </CommandPrimitive.Group>

                    <CommandPrimitive.Separator className="h-px bg-white/[0.06] mx-2 my-1" />

                    {/* Sections */}
                    <CommandPrimitive.Group heading={t.sections}>
                      {sectionActions.map((item) => (
                        <CommandPrimitive.Item
                          key={item.id}
                          value={item.label}
                          onSelect={() => handleSelect(item)}
                          className="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer text-zinc-300 aria-selected:bg-white/[0.06] aria-selected:text-white data-[selected=true]:bg-white/[0.06] data-[selected=true]:text-white transition-colors"
                        >
                          <div className="w-8 h-8 rounded-lg bg-white/[0.06] border border-white/[0.06] flex items-center justify-center shrink-0">
                            <item.icon className="w-4 h-4 text-zinc-400" />
                          </div>
                          <div className="flex flex-col flex-1 min-w-0">
                            <span className="text-sm font-medium truncate">{item.label}</span>
                            <span className="text-xs text-zinc-400 truncate">{item.description}</span>
                          </div>
                        </CommandPrimitive.Item>
                      ))}
                    </CommandPrimitive.Group>

                    <CommandPrimitive.Separator className="h-px bg-white/[0.06] mx-2 my-1" />

                    {/* Projects */}
                    <CommandPrimitive.Group heading={t.projects}>
                      {projectActions.map((item) => (
                        <CommandPrimitive.Item
                          key={item.id}
                          value={item.label}
                          onSelect={() => handleSelect(item)}
                          className="flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer text-zinc-300 aria-selected:bg-white/[0.06] aria-selected:text-white data-[selected=true]:bg-white/[0.06] data-[selected=true]:text-white transition-colors"
                        >
                          <div className="w-8 h-8 rounded-lg bg-white/[0.06] border border-white/[0.06] flex items-center justify-center shrink-0">
                            <item.icon className="w-4 h-4 text-accent-web" />
                          </div>
                          <div className="flex flex-col flex-1 min-w-0">
                            <span className="text-sm font-medium truncate">{item.label}</span>
                            <span className="text-xs text-zinc-400 truncate">{item.description}</span>
                          </div>
                        </CommandPrimitive.Item>
                      ))}
                    </CommandPrimitive.Group>

                    {/* Footer hint */}
                    <div className="px-4 py-2.5 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-zinc-400">
                      <div className="flex items-center gap-3">
                        <span><kbd className="px-1 py-0.5 rounded bg-white/[0.06] font-mono">↑↓</kbd> {t.navHint}</span>
                        <span><kbd className="px-1 py-0.5 rounded bg-white/[0.06] font-mono">↵</kbd> {t.openHint}</span>
                      </div>
                      <span><kbd className="px-1 py-0.5 rounded bg-white/[0.06] font-mono">Esc</kbd> {t.closeHint}</span>
                    </div>
                  </CommandPrimitive.List>
                </CommandPrimitive>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
