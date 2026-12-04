"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";

export interface InsetTrayNavItem {
  name: string;
  label: string;
  href: string;
  active: boolean;
}

export interface InsetTrayNavbarProps {
  items: InsetTrayNavItem[];
  onSelect: (href: string) => void;
  logo?: React.ReactNode;
  rightSlot?: React.ReactNode;
  mobileFooter?: React.ReactNode;
  align?: "left" | "center" | "right";
  surface?: boolean;
  hoverGhost?: boolean;
  maxWidth?: number;
  height?: number;
  menuLabel?: string;
  closeMenuLabel?: string;
  className?: string;
  navStyle?: React.CSSProperties;
  topSlot?: React.ReactNode;
}

/** Exact Smooth spring preset matching Inset-Tray Navbar physics. */
const SPRING = { type: "spring" as const, stiffness: 360, damping: 30 };
const DRAWER_SPRING = { type: "spring" as const, stiffness: 380, damping: 32 };

export function InsetTrayNavbar({
  items,
  onSelect,
  logo,
  rightSlot,
  mobileFooter,
  align = "center",
  surface = false,
  hoverGhost = true,
  maxWidth = 1280,
  height = 64,
  menuLabel = "Navigation menu",
  closeMenuLabel = "Close navigation menu",
  className = "",
  navStyle,
  topSlot,
}: InsetTrayNavbarProps) {
  const reduced = useReducedMotion() ?? false;
  const drawerId = useId();
  const headerRef = useRef<HTMLElement>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const selected = items.find((it) => it.active)?.name ?? items[0]?.name ?? "";

  // Close mobile drawer on Escape or pointerdown outside the header.
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    const onDown = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) setMobileOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [mobileOpen]);

  const handleSelect = (item: InsetTrayNavItem) => {
    onSelect(item.href);
    setMobileOpen(false);
  };

  const trayNode = (
    <LayoutGroup id="inset-tray-nav">
      <div
        aria-label="Primary Navigation"
        onMouseLeave={() => setHovered(null)}
        className="lg-control lg-refract hidden lg:inline-flex relative items-center p-1 rounded-full bg-zinc-900/95 border border-zinc-800/90 shadow-[inset_0_1px_2px_rgba(0,0,0,0.65)]"
      >
        {items.map((item) => {
          const isSelected = selected === item.name;
          const isHovered = hoverGhost && hovered === item.name;

          return (
            <button
              key={item.href}
              type="button"
              aria-current={isSelected ? "page" : undefined}
              onMouseEnter={() => setHovered(item.name)}
              onFocus={() => setHovered(item.name)}
              onClick={() => handleSelect(item)}
              className={`relative px-3.5 py-1.5 rounded-full text-xs whitespace-nowrap select-none transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-web ${
                isSelected
                  ? "font-semibold text-zinc-100"
                  : "font-medium text-zinc-400 hover:text-zinc-100"
              }`}
            >
              <AnimatePresence>
                {isHovered && (
                  <motion.span
                    layoutId="tray-hover-pill"
                    aria-hidden="true"
                    initial={reduced ? { opacity: isSelected ? 0.35 : 1 } : { opacity: 0 }}
                    animate={{ opacity: isSelected ? 0.35 : 1 }}
                    exit={reduced ? { opacity: 0 } : { opacity: 0 }}
                    transition={reduced ? { duration: 0 } : { ...SPRING, opacity: { duration: 0.16 } }}
                    className="lg-nav-hover pointer-events-none absolute inset-0 z-0 rounded-full bg-white/10"
                  />
                )}
              </AnimatePresence>

              {isSelected && (
                <motion.span
                  layoutId="tray-active-pill"
                  data-nara-indicator=""
                  aria-hidden="true"
                  transition={reduced ? { duration: 0 } : SPRING}
                  className="lg-pill pointer-events-none absolute inset-0 z-[1] rounded-full bg-zinc-800 border border-zinc-700/80 shadow-[0_1px_3px_rgba(0,0,0,0.5),0_1px_0_rgba(255,255,255,0.06)_inset]"
                />
              )}

              <span className="relative z-10">{item.label}</span>
            </button>
          );
        })}
      </div>
    </LayoutGroup>
  );

  const mobileToggleNode = (
    <button
      type="button"
      aria-label={mobileOpen ? closeMenuLabel : menuLabel}
      aria-expanded={mobileOpen}
      aria-controls={drawerId}
      aria-haspopup="menu"
      onClick={() => setMobileOpen((prev) => !prev)}
      className="lg-control lg-menu-btn inline-flex lg:hidden items-center justify-center w-11 h-11 rounded-full border border-zinc-800 bg-[#09090b] text-zinc-200 hover:bg-zinc-800/80 transition-colors touch-manipulation select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-web"
    >
      <span aria-hidden="true" className="relative w-5 h-5 flex items-center justify-center pointer-events-none">
        <motion.span
          animate={mobileOpen ? { y: 0, rotate: 45 } : { y: -4, rotate: 0 }}
          transition={reduced ? { duration: 0 } : SPRING}
          className="absolute block w-[18px] h-[2px] rounded-full bg-current"
        />
        <motion.span
          animate={mobileOpen ? { y: 0, rotate: -45 } : { y: 4, rotate: 0 }}
          transition={reduced ? { duration: 0 } : SPRING}
          className="absolute block w-[18px] h-[2px] rounded-full bg-current"
        />
      </span>
    </button>
  );

  return (
    <nav
      ref={headerRef}
      style={navStyle}
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-200 ${
        surface ? "bg-zinc-950/85 backdrop-blur-md border-b border-zinc-800" : ""
      } ${className}`}
    >
      {topSlot}

      <div
        style={{ maxWidth }}
        className="mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div
          style={{
            height: `${height}px`,
            transition: "height 400ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className={
            align === "center"
              ? "flex items-center justify-between gap-4 lg:grid lg:grid-cols-[1fr_auto_1fr]"
              : "flex items-center justify-between gap-4"
          }
        >
          {align === "center" && (
            <>
              <div className="flex items-center justify-start">{logo}</div>
              <div className="hidden lg:flex items-center justify-center">{trayNode}</div>
              <div className="flex items-center justify-end gap-2">
                {rightSlot}
                {mobileToggleNode}
              </div>
            </>
          )}

          {align === "left" && (
            <>
              <div className="flex items-center gap-6">
                {logo}
                {trayNode}
              </div>
              <div className="flex items-center gap-2">
                {rightSlot}
                {mobileToggleNode}
              </div>
            </>
          )}

          {align === "right" && (
            <>
              <div className="flex items-center">{logo}</div>
              <div className="flex items-center gap-3">
                {trayNode}
                {rightSlot}
                {mobileToggleNode}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Mobile Dropdown Drawer — smooth spring entrance matching Inset-Tray Navbar */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id={drawerId}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
            transition={reduced ? { duration: 0.1 } : DRAWER_SPRING}
            className="lg:hidden px-4 pb-4 pt-1 origin-top"
          >
            <div className="lg-sheet rounded-2xl p-2 border border-zinc-800 bg-[#09090b] shadow-2xl">
              <LayoutGroup id="mobile-inset-tray">
                <div role="menu" aria-label={menuLabel} className="flex flex-col gap-1">
                  {items.map((item) => {
                    const isActive = selected === item.name;
                    return (
                      <button
                        key={item.href}
                        type="button"
                        role="menuitem"
                        aria-current={isActive ? "page" : undefined}
                        onClick={() => handleSelect(item)}
                        className={`relative w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium touch-manipulation transition-colors ${
                          isActive
                            ? "font-semibold text-zinc-100"
                            : "text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-100"
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="mobile-tray-active-pill"
                            data-nara-indicator=""
                            aria-hidden="true"
                            transition={reduced ? { duration: 0 } : SPRING}
                            className="lg-pill pointer-events-none absolute inset-0 rounded-xl bg-zinc-800 border border-zinc-700/70 shadow-sm"
                          />
                        )}
                        <span className="relative z-10">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </LayoutGroup>

              {mobileFooter && (
                <div
                  className="mt-2 pt-2 border-t border-zinc-800 flex flex-col gap-2"
                  onClick={(e) => {
                    if ((e.target as HTMLElement).closest("[data-close-drawer]")) {
                      setMobileOpen(false);
                    }
                  }}
                >
                  {mobileFooter}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
