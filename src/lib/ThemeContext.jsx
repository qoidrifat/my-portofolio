import { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { toast } from '@/components/ui/use-toast';

/**
 * ThemeContext — orthogonal Accent Color + Surface Material theming.
 *
 * Accent themes ([data-accent]):
 *   blue    → Ocean (blue/emerald) — default
 *   purple  → Royal (purple/pink)
 *   amber   → Sunset (amber/red)
 *   emerald → Forest (emerald/blue)
 *   rose    → Bloom (rose/purple)
 *
 * Surface materials ([data-material]):
 *   standard     → Classic obsidian matte surfaces — default
 *   liquid-glass → Apple-inspired optical Liquid Glass (refraction, specular rims,
 *                  vibrant backdrop blur, adaptive accent aurora)
 */

export const THEMES = [
  { id: 'blue',    label: 'Ocean',   primary: '#3b82f6', secondary: '#10b981' },
  { id: 'purple',  label: 'Royal',   primary: '#8b5cf6', secondary: '#ec4899' },
  { id: 'amber',   label: 'Sunset',  primary: '#f59e0b', secondary: '#ef4444' },
  { id: 'emerald', label: 'Forest',  primary: '#10b981', secondary: '#3b82f6' },
  { id: 'rose',    label: 'Bloom',   primary: '#f43f5e', secondary: '#a855f7' },
];

export const MATERIALS = [
  { id: 'standard',     label: 'Standard' },
  { id: 'liquid-glass', label: 'Liquid Glass' },
];

const THEME_STORAGE_KEY = 'portfolio-accent-theme';
const MATERIAL_STORAGE_KEY = 'portfolio-surface-material';
const DEFAULT_THEME = 'blue';
const DEFAULT_MATERIAL = 'standard';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [themeId, setThemeId] = useState(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return THEMES.some((t) => t.id === saved) ? saved : DEFAULT_THEME;
    } catch {
      return DEFAULT_THEME;
    }
  });

  const [materialId, setMaterialId] = useState(() => {
    try {
      const saved = localStorage.getItem(MATERIAL_STORAGE_KEY);
      return MATERIALS.some((m) => m.id === saved) ? saved : DEFAULT_MATERIAL;
    } catch {
      return DEFAULT_MATERIAL;
    }
  });

  const currentTheme = useMemo(
    () => THEMES.find((t) => t.id === themeId) || THEMES[0],
    [themeId],
  );

  const currentMaterial = useMemo(
    () => MATERIALS.find((m) => m.id === materialId) || MATERIALS[0],
    [materialId],
  );

  const isLiquidGlass = materialId === 'liquid-glass';

  // Track previous values — only show toast on actual user-driven changes
  const prevThemeRef = useRef(themeId);
  const prevMaterialRef = useRef(materialId);

  // Apply data-accent to <html> whenever accent theme changes
  useEffect(() => {
    document.documentElement.setAttribute('data-accent', themeId);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, themeId);
    } catch {
      /* private browsing */
    }

    if (prevThemeRef.current !== themeId) {
      const theme = currentTheme;
      toast({
        title: (
          <span className="flex items-center gap-2">
            <span
              className="inline-block w-3 h-3 rounded-full"
              style={{ backgroundColor: theme.primary }}
            />
            <span>{theme.label}</span>
            <span className="text-zinc-400 font-normal">theme</span>
          </span>
        ),
        duration: 2500,
      });
    }
    prevThemeRef.current = themeId;
  }, [themeId, currentTheme]);

  // Apply data-material to <html> & sync theme-color meta whenever material changes
  useEffect(() => {
    document.documentElement.setAttribute('data-material', materialId);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', materialId === 'liquid-glass' ? '#050814' : '#09090b');
    }
    try {
      localStorage.setItem(MATERIAL_STORAGE_KEY, materialId);
    } catch {
      /* private browsing */
    }

    if (prevMaterialRef.current !== materialId) {
      const mat = currentMaterial;
      const isGlass = mat.id === 'liquid-glass';
      toast({
        title: (
          <span className="flex items-center gap-2">
            <span
              className="inline-block w-3.5 h-3.5 rounded-full border border-white/40"
              style={{
                background: isGlass
                  ? 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.9), hsl(var(--accent-web) / 0.7) 55%, hsl(var(--accent-ai) / 0.85))'
                  : '#27272a',
              }}
            />
            <span>{mat.label}</span>
            <span className="text-zinc-400 font-normal">surface</span>
          </span>
        ),
        duration: 2500,
      });
    }
    prevMaterialRef.current = materialId;
  }, [materialId, currentMaterial]);

  const setTheme = useCallback((id) => {
    if (THEMES.some((t) => t.id === id)) {
      setThemeId(id);
    }
  }, []);

  const cycleTheme = useCallback(() => {
    setThemeId((prev) => {
      const idx = THEMES.findIndex((t) => t.id === prev);
      return THEMES[(idx + 1) % THEMES.length].id;
    });
  }, []);

  const setMaterial = useCallback((id) => {
    if (MATERIALS.some((m) => m.id === id)) {
      setMaterialId(id);
    }
  }, []);

  const toggleMaterial = useCallback(() => {
    setMaterialId((prev) => (prev === 'liquid-glass' ? 'standard' : 'liquid-glass'));
  }, []);

  // Keyboard shortcuts: Ctrl+Shift+T (cycle accent), Ctrl+Shift+G (toggle Liquid Glass)
  const cycleRef = useRef(cycleTheme);
  const toggleMatRef = useRef(toggleMaterial);
  useEffect(() => { cycleRef.current = cycleTheme; }, [cycleTheme]);
  useEffect(() => { toggleMatRef.current = toggleMaterial; }, [toggleMaterial]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target?.tagName === 'INPUT' || e.target?.tagName === 'TEXTAREA') return;
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'T') {
        e.preventDefault();
        cycleRef.current();
      } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'G') {
        e.preventDefault();
        toggleMatRef.current();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const value = useMemo(
    () => ({
      theme: themeId,
      currentTheme,
      themes: THEMES,
      setTheme,
      cycleTheme,
      material: materialId,
      currentMaterial,
      materials: MATERIALS,
      isLiquidGlass,
      setMaterial,
      toggleMaterial,
    }),
    [themeId, currentTheme, setTheme, cycleTheme, materialId, currentMaterial, isLiquidGlass, setMaterial, toggleMaterial],
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
