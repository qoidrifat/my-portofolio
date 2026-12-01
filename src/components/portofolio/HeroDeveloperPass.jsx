// @ts-check
// HeroDeveloperPass — Interactive 3D Holographic Developer ID Pass with a
// 180° spring flip to a Recruiter Quick-Sheet. Uses existing framer-motion
// primitives and /profile.webp (17 KB, precached) with zero extra dependencies.
import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  ArrowUpRight,
  BadgeCheck,
  Check,
  Copy,
  Download,
  MapPin,
  RotateCw,
} from 'lucide-react';
import { profile } from '@/lib/data';
import { projects } from '@/lib/projects-data';
import { useLanguage } from '@/lib/LanguageContext';

const TILT_SPRING = { stiffness: 260, damping: 24, mass: 0.6 };
const FLIP_SPRING = { type: /** @type {const} */ ('spring'), stiffness: 240, damping: 24 };

const CASHFLOW_DEMO =
  projects.find((p) => p.slug === 'cashflow')?.demoUrl || 'https://cashflow-live-demo.vercel.app';
const FER_DEMO =
  projects.find((p) => p.slug === 'facial-expression-recognition')?.demoUrl ||
  'https://huggingface.co/spaces/qoidrifat/demo-sidang';

const CORE_STACK = [
  'React · TypeScript',
  'Laravel · Node.js',
  'PostgreSQL · MySQL',
  'Vertex AI · Python',
];

const BARCODE_WIDTHS = [2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 2, 1, 1, 3, 1, 2, 1, 2];

function getWibTime() {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return '--:--';
  }
}

export default function HeroDeveloperPass() {
  const reduced = useReducedMotion() ?? false;
  const { lang } = useLanguage();
  const cardRef = useRef(/** @type {HTMLDivElement | null} */ (null));
  const copyTimerRef = useRef(/** @type {ReturnType<typeof setTimeout> | null} */ (null));

  const [flipped, setFlipped] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [copied, setCopied] = useState(false);
  const [wibTime, setWibTime] = useState(getWibTime);

  // Refresh WIB clock every 30s (no per-second re-render churn).
  useEffect(() => {
    const id = setInterval(() => setWibTime(getWibTime()), 30_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  // Pointer-tracked 3D spring tilt + specular holographic sheen.
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const smoothX = useSpring(mx, TILT_SPRING);
  const smoothY = useSpring(my, TILT_SPRING);

  const tiltX = useTransform(smoothY, [0, 1], [7, -7]);
  const tiltY = useTransform(smoothX, [0, 1], [-8, 8]);
  const glareX = useTransform(smoothX, [0, 1], [0, 100]);
  const glareY = useTransform(smoothY, [0, 1], [0, 100]);

  const specularBg = useMotionTemplate`radial-gradient(260px circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.11), transparent 65%), radial-gradient(340px circle at ${glareX}% ${glareY}%, hsl(var(--accent-web) / 0.14), hsl(var(--accent-ai) / 0.06) 42%, transparent 72%)`;

  const handlePointerMove = (/** @type {import('react').PointerEvent<HTMLDivElement>} */ e) => {
    if (reduced || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    mx.set(Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)));
    my.set(Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)));
  };

  const handlePointerLeave = () => {
    setHovering(false);
    mx.set(0.5);
    my.set(0.5);
  };

  const handleCopyEmail = async (/** @type {import('react').MouseEvent} */ e) => {
    e.stopPropagation();
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(profile.email);
      } else {
        const ta = document.createElement('textarea');
        ta.value = profile.email;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2200);
    } catch {
      /* clipboard blocked in insecure context */
    }
  };

  const copy =
    lang === 'id'
      ? {
          status: 'TERBUKA UNTUK KERJA',
          passLabel: 'Kartu Rekayasa',
          verified: '2026 · TERVERIFIKASI',
          role: 'Full-Stack & AI Terapan',
          availability: 'Sumenep, ID · Remote / Hybrid',
          stackLabel: 'Stack Inti',
          flipToBack: 'Ringkasan HR',
          flipToFront: 'Kartu ID',
          backTitle: 'Ringkasan HR',
          backSub: 'Bukti rekayasa terverifikasi · Respon < 24 jam',
          liveProof: 'Demo Langsung',
          cashflowDemo: 'CashFlow AI — Demo Langsung',
          ferDemo: 'FER VGG16 + SE — HF Spaces',
          copyEmail: 'Salin Email',
          copied: 'Tersalin',
          downloadCv: 'Unduh CV',
          metrics: [
            { value: '4+', label: 'Tahun Coding' },
            { value: '259+', label: 'Tes PHPUnit' },
            { value: '615', label: 'Tes Vitest' },
            { value: '113', label: 'API Convex' },
          ],
        }
      : {
          status: 'OPEN TO WORK',
          passLabel: 'Engineering Pass',
          verified: '2026 · VERIFIED',
          role: 'Full-Stack & Applied AI',
          availability: 'Sumenep, ID · Remote / Hybrid',
          stackLabel: 'Core Stack',
          flipToBack: 'Recruiter Brief',
          flipToFront: 'ID Pass',
          backTitle: 'Recruiter Brief',
          backSub: 'Verified engineering proof · Replies < 24h',
          liveProof: 'Live Proof',
          cashflowDemo: 'CashFlow AI — Live Demo',
          ferDemo: 'FER VGG16 + SE — HF Spaces',
          copyEmail: 'Copy Email',
          copied: 'Copied',
          downloadCv: 'Download CV',
          metrics: [
            { value: '4+', label: 'Years Coding' },
            { value: '259+', label: 'PHPUnit Tests' },
            { value: '615', label: 'Vitest Tests' },
            { value: '113', label: 'Convex APIs' },
          ],
        };

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.75, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="relative w-full max-w-[388px] mx-auto lg:mx-0 lg:ml-auto select-none"
      data-testid="hero-developer-pass"
    >
      {/* Subtle dual-accent ambient glow behind card */}
      <div
        className="pointer-events-none absolute -inset-6 rounded-full bg-gradient-to-tr from-accent-web/15 via-transparent to-accent-ai/15 blur-3xl"
        aria-hidden="true"
      />

      {/* Lanyard metal clasp tab */}
      <div className="relative z-10 mx-auto flex flex-col items-center" aria-hidden="true">
        <div className="h-3 w-7 rounded-t-md border border-b-0 border-white/15 bg-gradient-to-b from-zinc-700/80 to-zinc-900" />
      </div>

      {/* Perspective & 3D pointer tilt stage */}
      <div
        ref={cardRef}
        onPointerEnter={() => setHovering(true)}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{ perspective: '1200px' }}
        className="relative"
      >
        <motion.div
          style={
            reduced
              ? undefined
              : {
                  rotateX: tiltX,
                  rotateY: tiltY,
                  transformStyle: 'preserve-3d',
                }
          }
          className="relative w-full"
        >
          {/* 180° flip container */}
          <motion.div
            animate={reduced ? undefined : { rotateY: flipped ? 180 : 0 }}
            transition={reduced ? { duration: 0 } : FLIP_SPRING}
            style={{ transformStyle: 'preserve-3d' }}
            className="relative grid w-full"
          >
            {/* ══════════════════════════════════════════════════════════════ */}
            {/* FRONT FACE — Developer ID Pass                                */}
            {/* ══════════════════════════════════════════════════════════════ */}
            <div
              aria-hidden={flipped}
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
              className={`col-start-1 row-start-1 relative overflow-hidden rounded-2xl border border-white/[0.12] bg-[#0c0d11] p-5 sm:p-6 shadow-[0_24px_70px_-16px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.08)] flex flex-col justify-between min-h-[452px] transition-opacity duration-200 ${
                flipped ? 'pointer-events-none' : 'pointer-events-auto'
              } ${reduced && flipped ? 'opacity-0' : 'opacity-100'}`}
            >
              {/* Subtle micro-dot surface texture */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-40"
                style={{
                  backgroundImage:
                    'radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)',
                  backgroundSize: '18px 18px',
                }}
              />

              {/* Pointer-tracked holographic specular sheen */}
              {!reduced && (
                <motion.div
                  aria-hidden="true"
                  style={{ background: specularBg }}
                  animate={{ opacity: hovering && !flipped ? 1 : 0 }}
                  transition={{ duration: 0.25 }}
                  className="pointer-events-none absolute inset-0 z-20"
                />
              )}

              {/* Top: Lanyard slot + Live Status + WIB Clock */}
              <div className="relative z-10">
                <div className="mx-auto mb-4 h-1.5 w-12 rounded-full border border-white/[0.1] bg-zinc-950 shadow-inner" aria-hidden="true" />
                <div className="flex items-center justify-between gap-2 text-[10px] font-mono tracking-wider">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 font-semibold text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                    {copy.status}
                  </span>
                  <span className="text-zinc-400 tabular-nums">
                    {wibTime} WIB
                  </span>
                </div>
              </div>

              {/* Middle: Real Portrait + Identity */}
              <div className="relative z-10 my-5 flex items-center gap-4">
                <div className="relative shrink-0">
                  <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-accent-web to-accent-ai p-[2px] shadow-lg shadow-black/50">
                    <div className="h-full w-full overflow-hidden rounded-[14px] bg-zinc-900">
                      <img
                        src={profile.photoUrl}
                        width={80}
                        height={80}
                        loading="eager"
                        decoding="async"
                        alt={`${profile.name} portrait`}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  </div>
                  <span
                    className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#0c0d11] bg-accent-web text-white shadow"
                    aria-hidden="true"
                  >
                    <BadgeCheck className="h-3.5 w-3.5" />
                  </span>
                </div>

                <div className="min-w-0">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">
                    {copy.passLabel}
                  </p>
                  <h2 className="truncate text-xl font-bold tracking-tight text-white">
                    {profile.name}
                  </h2>
                  <p className="text-xs font-medium text-accent-web">
                    {copy.role}
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-zinc-400">
                    <MapPin className="h-3 w-3 shrink-0 text-zinc-400" aria-hidden="true" />
                    <span className="truncate">{copy.availability}</span>
                  </p>
                </div>
              </div>

              {/* Core Stack Strip */}
              <div className="relative z-10 space-y-2 rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
                <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                  <span>{copy.stackLabel}</span>
                  <span>{copy.verified}</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {CORE_STACK.map((item) => (
                    <span
                      key={item}
                      className="truncate rounded-lg border border-white/[0.06] bg-zinc-950/70 px-2.5 py-1.5 font-mono text-[11px] text-zinc-200"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              {/* Footer: Serial + Barcode + Flip CTA */}
              <div className="relative z-10 mt-5 flex items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
                <div className="flex flex-col gap-1.5">
                  <div className="flex h-4 items-end gap-[2px] opacity-60" aria-hidden="true">
                    {BARCODE_WIDTHS.map((w, idx) => (
                      <span
                        key={idx}
                        style={{ width: `${w}px` }}
                        className="block h-full rounded-[0.5px] bg-zinc-400"
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <img
                      src={profile.brand.monochrome}
                      alt="QoidLab"
                      className="h-3.5 w-auto opacity-70"
                    />
                    <span className="font-mono text-[10px] tracking-[0.14em] text-zinc-400">
                      ID · QR-2026-FS
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  tabIndex={flipped ? -1 : 0}
                  aria-pressed={flipped}
                  onClick={() => setFlipped(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-accent-web/40 bg-accent-web/15 px-3.5 py-2 text-xs font-semibold text-white transition-all hover:bg-accent-web/25 hover:border-accent-web/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-web"
                >
                  <span>{copy.flipToBack}</span>
                  <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* ══════════════════════════════════════════════════════════════ */}
            {/* BACK FACE — Recruiter Quick-Sheet                             */}
            {/* ══════════════════════════════════════════════════════════════ */}
            <div
              aria-hidden={!flipped}
              style={{
                transform: reduced ? undefined : 'rotateY(180deg)',
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
              className={`col-start-1 row-start-1 relative overflow-hidden rounded-2xl border border-white/[0.14] bg-[#0c0d11] p-5 sm:p-6 shadow-[0_24px_70px_-16px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.08)] flex flex-col justify-between min-h-[452px] transition-opacity duration-200 ${
                flipped ? 'pointer-events-auto' : 'pointer-events-none'
              } ${reduced && !flipped ? 'opacity-0' : 'opacity-100'}`}
            >
              {/* Holographic specular sheen on back face */}
              {!reduced && (
                <motion.div
                  aria-hidden="true"
                  style={{ background: specularBg }}
                  animate={{ opacity: hovering && flipped ? 0.8 : 0 }}
                  transition={{ duration: 0.25 }}
                  className="pointer-events-none absolute inset-0 z-20"
                />
              )}

              {/* Header */}
              <div className="relative z-10">
                <div className="mx-auto mb-4 h-1.5 w-12 rounded-full border border-white/[0.1] bg-zinc-950 shadow-inner" aria-hidden="true" />
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold tracking-tight text-white">
                      {copy.backTitle}
                    </h3>
                    <p className="text-[11px] text-zinc-400">
                      {copy.backSub}
                    </p>
                  </div>
                  <button
                    type="button"
                    tabIndex={flipped ? 0 : -1}
                    aria-pressed={flipped}
                    onClick={() => setFlipped(false)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5 text-[11px] font-semibold text-zinc-200 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-web"
                  >
                    <RotateCw className="h-3 w-3" aria-hidden="true" />
                    <span>{copy.flipToFront}</span>
                  </button>
                </div>
              </div>

              {/* 2×2 Verified Engineering Proof Grid */}
              <div className="relative z-10 my-4 grid grid-cols-2 gap-2">
                {copy.metrics.map((m) => (
                  <div
                    key={m.label}
                    className="rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2.5"
                  >
                    <div className="font-mono text-lg font-bold tracking-tight text-white tabular-nums">
                      {m.value}
                    </div>
                    <div className="text-[11px] text-zinc-400">{m.label}</div>
                  </div>
                ))}
              </div>

              {/* Live Proof Direct Links */}
              <div className="relative z-10 space-y-1.5">
                <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                  {copy.liveProof}
                </p>
                <a
                  href={CASHFLOW_DEMO}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={flipped ? 0 : -1}
                  className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-zinc-950/75 px-3 py-2.5 text-xs transition-colors hover:border-accent-web/50 hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-web"
                >
                  <span className="flex items-center gap-2 font-medium text-zinc-100">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                    {copy.cashflowDemo}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                </a>
                <a
                  href={FER_DEMO}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={flipped ? 0 : -1}
                  className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-zinc-950/75 px-3 py-2.5 text-xs transition-colors hover:border-accent-ai/50 hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-web"
                >
                  <span className="flex items-center gap-2 font-medium text-zinc-100">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent-web" aria-hidden="true" />
                    {copy.ferDemo}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                </a>
              </div>

              {/* 1-Click HR Actions: Copy Email + Download CV */}
              <div className="relative z-10 mt-4 grid grid-cols-2 gap-2 border-t border-white/[0.08] pt-4">
                <button
                  type="button"
                  tabIndex={flipped ? 0 : -1}
                  onClick={handleCopyEmail}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2.5 text-xs font-semibold text-zinc-100 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-web"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                      <span className="text-emerald-300">{copy.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                      <span>{copy.copyEmail}</span>
                    </>
                  )}
                </button>
                <a
                  href={profile.resumeUrl}
                  download
                  tabIndex={flipped ? 0 : -1}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[hsl(var(--accent-web-btn))] px-3 py-2.5 text-xs font-semibold text-white transition-all hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-web"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copy.downloadCv}</span>
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
}
