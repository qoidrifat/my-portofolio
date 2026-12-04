// @ts-check
// Segmented navigation control — mechanics ported from the reference
// segmented-control.html.
//
// The reference does not swap state at a threshold. It keeps one continuous
// position value `x` (0..n-1), moves it with a normalised spring, and derives
// everything from it:
//   - the indicator offset: left = pad + x * segmentWidth
//   - the active weight of each label: |x - i| < 0.5
// The result is a glide instead of a jump, and the label weight crossfades
// during the travel rather than at the end.

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { spring, clamp } from '@/lib/motion/curves';

/** Seconds for the indicator to travel one segment. */
const TRAVEL_S = 0.62;

/**
 * Continuous position that eases toward `target` with the reference spring.
 * Returns a fractional index; the caller derives geometry from it.
 *
 * @param {number} target
 * @param {boolean} reduced
 * @returns {number}
 */
function useGlide(target, reduced) {
  const [x, setX] = useState(target);
  const fromRef = useRef(target);
  const startRef = useRef(0);
  const rafRef = useRef(0);

  useEffect(() => {
    if (reduced) {
      setX(target);
      return undefined;
    }
    cancelAnimationFrame(rafRef.current);
    fromRef.current = x;
    startRef.current = performance.now();

    const tick = (/** @type {number} */ now) => {
      const p = clamp((now - startRef.current) / (TRAVEL_S * 1000));
      // Distance-scaling: a two-segment jump should still feel like one gesture,
      // so the spring eases the whole move rather than per-segment.
      const next = fromRef.current + (target - fromRef.current) * spring(p);
      setX(next);
      if (p < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
     
    // gesture start on purpose; depending on it would restart every frame.
  }, [target, reduced]);

  return x;
}

/**
 * @typedef {{ name: string, label: string, href: string, active: boolean }} SegmentItem
 */

/**
 * @param {{
 *   items: SegmentItem[],
 *   onSelect: (href: string) => void,
 *   className?: string,
 * }} props
 */
export default function SegmentedNav({ items, onSelect, className = '' }) {
  const reduced = useReducedMotion() ?? false;
  const activeIndex = Math.max(0, items.findIndex((it) => it.active));
  const x = useGlide(activeIndex, reduced);
  const n = items.length;
  const trackRef = useRef(/** @type {HTMLDivElement|null} */ (null));
  /** @type {[{left: number, width: number}[], (r: {left: number, width: number}[]) => void]} */
  const [rects, setRects] = useState([]);

  // Labels vary in width and per language, so segments are NOT uniform —
  // an equal-division indicator (trackWidth / n) drifted 3–10px and sat
  // narrower than its button on most items. Measure every button instead.
  // useLayoutEffect so the first paint already shows a correctly placed pill.
  useLayoutEffect(() => {
    const el = trackRef.current;
    if (!el) return undefined;
    const measure = () =>
      setRects(
        Array.from(el.querySelectorAll('button')).map((b) => ({
          left: b.offsetLeft,
          width: b.offsetWidth,
        })),
      );
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    el.querySelectorAll('button').forEach((b) => ro.observe(b));
    return () => ro.disconnect();
  }, [items]);

  const pad = 3;
  // Interpolate the pill between the two segment rects the glide sits
  // between; at integer x it lands exactly on that button's rect.
  const i0 = Math.min(n - 1, Math.max(0, Math.floor(x)));
  const i1 = Math.min(n - 1, i0 + 1);
  const t = x - i0;
  const a = rects[i0] ?? { left: 0, width: 0 };
  const b = rects[i1] ?? a;
  const indicatorLeft = pad + a.left + (b.left - a.left) * t;
  const indicatorW = Math.max(0, a.width + (b.width - a.width) * t - 2 * pad);

  return (
    <div
      className={
        'lg-control relative rounded-[12px] p-[3px] ' +
        'bg-white/[0.04] border border-white/10 backdrop-blur-md ' + className
      }
    >
      <div ref={trackRef} className="relative flex items-stretch">
        {/* Indicator: one continuous left offset, never a width animation. */}
        <span
          aria-hidden="true"
          data-nara-indicator=""
          className="lg-pill pointer-events-none absolute top-0 h-full rounded-[9px] bg-white/[0.10]"
          style={{
            left: indicatorLeft,
            width: indicatorW,
            boxShadow: '0 1px 2px rgba(0,0,0,.18), 0 3px 10px rgba(0,0,0,.16)',
          }}
        />
        {items.map((it, i) => {
          // Weight follows distance from the continuous position, exactly like
          // the reference. Static Inter files can't tween font-weight (it
          // snaps), so the bold state is a second aria-hidden layer that
          // crossfades via opacity — compositor-only, no mid-glide pop.
          const near = Math.abs(x - i) < 0.5;
          return (
            <button
              key={it.href}
              type="button"
              onClick={() => onSelect(it.href)}
              aria-current={it.active ? 'page' : undefined}
              className="relative z-10 flex-1 whitespace-nowrap rounded-[9px] px-3 py-2 text-sm hover:bg-white/[0.06]"
              style={{
                fontWeight: 500,
                color: near ? 'var(--seg-active, #FFFFFF)' : 'var(--seg-idle, rgba(161,161,170,0.9))',
                transition: 'color 260ms ease-out, background-color 200ms ease-out',
              }}
            >
              {it.label}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center px-3"
                style={{
                  fontWeight: 600,
                  color: 'var(--seg-active, #FFFFFF)',
                  opacity: near ? 1 : 0,
                  transition: 'opacity 300ms ease-out',
                }}
              >
                {it.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
