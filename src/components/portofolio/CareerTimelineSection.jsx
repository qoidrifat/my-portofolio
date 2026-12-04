import { useState, useRef } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import {
  GraduationCap, Code, Brain, FlaskConical, Rocket, Target, Wallet, Briefcase,
  ChevronDown, Calendar,
} from 'lucide-react';
import { journey } from '@/lib/data';
import { useLanguage } from '@/lib/LanguageContext';

// ── Icon lookup ─────────────────────────────────────────────────────────────
const iconMap = {
  GraduationCap, Code, Brain, FlaskConical, Rocket, Target, Wallet, Briefcase,
};

// ── Static Tailwind class maps (avoids JIT dead-class problem) ──────────────
const badgeStyles = {
  blue:    'bg-accent-web/10 border-accent-web/20 text-accent-web',
  emerald: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
  purple:  'bg-purple-500/10 border-purple-500/20 text-purple-400',
  amber:   'bg-amber-500/10 border-amber-500/20 text-amber-400',
};

const expandedCardStyles = {
  blue:    'border-accent-web/30 bg-accent-web/5',
  emerald: 'border-emerald-500/30 bg-emerald-500/5',
  purple:  'border-purple-500/30 bg-purple-500/5',
  amber:   'border-amber-500/30 bg-amber-500/5',
};

const nodeBorderStyles = {
  blue:    'border-accent-web/40',
  emerald: 'border-emerald-500/40',
  purple:  'border-purple-500/40',
  amber:   'border-amber-500/40',
};

const shadowGlowStyles = {
  blue:    'shadow-accent-web/30',
  emerald: 'shadow-emerald-500/30',
  purple:  'shadow-purple-500/30',
  amber:   'shadow-amber-500/30',
};

const legendDotStyles = {
  blue:    'bg-accent-web/10 border-accent-web/30',
  emerald: 'bg-emerald-500/10 border-emerald-500/30',
  purple:  'bg-purple-500/10 border-purple-500/30',
  amber:   'bg-amber-500/10 border-amber-500/30',
};

const nodeBgStyles = {
  blue:    'bg-accent-web',
  emerald: 'bg-emerald-500',
  purple:  'bg-purple-500',
  amber:   'bg-amber-500',
};

// ── Category config ─────────────────────────────────────────────────────────
const categoryConfig = {
  education: { label: 'Education', labelId: 'Pendidikan', color: 'blue' },
  project:   { label: 'Project',   labelId: 'Proyek',     color: 'emerald' },
  milestone: { label: 'Milestone', labelId: 'Tonggak',    color: 'purple' },
  career:    { label: 'Career',    labelId: 'Karier',     color: 'amber' },
};

// Indonesian professional engineering translations for timeline entries (keyed by index)
const JOURNEY_ID = [
  {
    year: '2021',
    title: 'Memulai Studi Teknik Informatika',
    description:
      'Memulai pendidikan di Universitas Trunojoyo Madura dengan membangun fondasi kuat dalam algoritma, struktur data, dan rekayasa perangkat lunak.',
    details:
      'Memulai perjalanan akademik di Madura dengan kurikulum meliputi matematika diskrit, perancangan algoritma, sistem basis data, hingga pemrograman berorientasi objek. Di sinilah saya menulis baris kode pertama dan mendalami logika rekayasa perangkat lunak.',
  },
  {
    year: '2022',
    title: 'Proyek Laravel Pertama',
    description:
      'Membangun aplikasi web full-stack pertama menggunakan Laravel dan MySQL — sistem manajemen inventaris untuk bisnis lokal.',
    details:
      'Momen penting pertama dalam proyek nyata untuk kebutuhan bisnis lokal. Saya merancang skema database, membangun RESTful API dengan Laravel, serta antarmuka responsif — memperdalam arsitektur MVC, migrasi database, Eloquent ORM, dan kode yang terstruktur.',
  },
  {
    year: '2023',
    title: 'Fokus AI & Deep Learning',
    description:
      'Mendalami AI/ML khususnya CNN, Transfer Learning, dan computer vision menggunakan TensorFlow serta Keras.',
    details:
      'Setelah dua tahun membangun aplikasi web, saya mendalami Artificial Intelligence — mempelajari arsitektur jaringan saraf, mengimplementasikan CNN dari awal, serta bereksperimen dengan Transfer Learning untuk menjembatani pengembangan web dengan sistem cerdas.',
  },
  {
    year: '2024',
    title: 'Skripsi: FER dengan VGG16 & SE-Block',
    description:
      'Menyelesaikan riset skripsi pengenalan ekspresi wajah FER-2013 dengan VGG16 & SE-Block (evaluasi skripsi melaporkan +15,2% vs baseline), dideploy di Hugging Face Spaces.',
    details:
      'Tugas akhir sarjana menangani tantangan computer vision pengenalan ekspresi wajah in-the-wild. Saya membangun CNN berbasis VGG16 dengan blok atensi Squeeze-and-Excitation (SE-Block) — evaluasi skripsi melaporkan akurasi validasi 66,9% (+15,2% vs baseline) — dan dideploy menggunakan Gradio di Hugging Face Spaces untuk inferensi real-time.',
  },
  {
    year: 'Akhir 2024',
    title: 'Web Developer Intern',
    description:
      'Berkontribusi pada pengembangan web dan rekayasa backend, membangun REST API serta antarmuka interaktif dengan Laravel, React, dan MySQL.',
    details:
      'Menjalani magang berfokus pada aplikasi web produksi. Mengembangkan layanan backend, mengoptimalkan kueri MySQL, membangun dan menguji REST API menggunakan Postman, serta berkolaborasi membangun modul frontend responsif dengan React dan Tailwind CSS.',
  },
  {
    year: '2025',
    title: 'Sistem Full-Stack & Peluncuran Portofolio',
    description:
      'Membangun aplikasi web siap produksi (PayrollPro, Explore Bali) dan meluncurkan portofolio ini sebagai etalase karya rekayasa.',
    details:
      'Periode rekayasa intensif: membangun PayrollPro — platform HR, absensi & penggajian untuk perusahaan Indonesia lengkap dengan absensi QR, mesin pajak BPJS/PPh 21, portal karyawan mandiri, dan 259+ pengujian PHPUnit — serta Explore Bali sebagai platform pemesanan wisata.',
  },
  {
    year: '2026',
    title: 'Project CashFlow — Keuangan Berbasis AI',
    description:
      'Membangun aplikasi manajemen keuangan pribadi terintegrasi Vertex AI untuk pemindaian struk dan Gmail API untuk ekstraksi transaksi bank/e-wallet otomatis.',
    details:
      'CashFlow adalah dasbor keuangan full-stack yang melacak pemasukan dan pengeluaran secara otomatis dengan memindai struk melalui Vertex AI Vision serta mem-parsing email transaksi bank/e-wallet via Gmail API di Google Cloud — menghasilkan laporan bulanan dan insight anggaran real-time tanpa input manual.',
  },
  {
    year: '2026',
    title: 'Terbuka untuk Peluang Baru',
    description:
      'Aktif mencari peran strategis yang memadukan keahlian pengembangan web full-stack dengan integrasi AI untuk membangun produk digital berdampak.',
    details:
      'Saat ini terbuka untuk posisi full-time, kontrak, maupun kolaborasi teknis. Fokus peran ideal saya menjembatani pengembangan web full-stack dengan integrasi AI/ML untuk menghadirkan aplikasi berdampak nyata. Berbasis di Sumenep, Jawa Timur, Indonesia — siap untuk posisi remote maupun hybrid.',
  },
];

// ── Single timeline entry ───────────────────────────────────────────────────
function TimelineCard({ item, index, isLeft, isExpanded, onToggle, lang }) {
  const Icon = iconMap[item.icon] || Rocket;
  const cat = categoryConfig[item.category] || categoryConfig.milestone;
  const colorKey = cat.color;
  const localized = lang === 'id' && JOURNEY_ID[index] ? { ...item, ...JOURNEY_ID[index] } : item;
  const catLabel = lang === 'id' ? cat.labelId : cat.label;

  // Each card observes itself for staggered scroll-trigger
  const cardRef = useRef(null);
  const isCardInView = useInView(cardRef, { once: true, margin: '-80px' });

  return (
    <div
      ref={cardRef}
      className={`relative flex items-start gap-4 md:gap-10 ${isLeft ? 'md:flex-row' : 'md:flex-row-reverse'}`}
    >
      {/* ── Card ── */}
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={isCardInView ? { opacity: 1, y: 0, scale: 1 } : {}}
        transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        className={`w-full md:w-[calc(50%-2.5rem)] group`}
      >
        <button
          onClick={() => onToggle(item.year + item.title)}
          className={`lg-card w-full text-left rounded-2xl border transition-all duration-300 overflow-hidden ${
            isExpanded
              ? expandedCardStyles[colorKey] || expandedCardStyles.blue
              : 'border-white/[0.06] bg-white/[0.02] hover:border-white/[0.15] hover:bg-white/[0.04]'
          }`}
        >
          {/* Header */}
          <div className="p-4 md:p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                {/* Year badge */}
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg ${badgeStyles[colorKey] || badgeStyles.blue} text-xs font-bold uppercase tracking-wider mb-3`}>
                  <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                  {localized.year}
                </span>

                {/* Category badge */}
                <span className={`ml-2 inline-flex px-2.5 py-1 rounded-md bg-white/[0.06] border border-white/[0.1] text-xs font-semibold text-zinc-300 uppercase tracking-wider`}>
                  {catLabel}
                </span>

                <h3 className="text-base md:text-xl font-bold text-white mt-2 leading-snug">
                  {localized.title}
                </h3>
                {localized.organization && (
                  <p className="text-xs font-semibold text-accent-web mt-0.5">
                    @ {localized.organization}
                  </p>
                )}
                <p className="text-sm md:text-base text-zinc-300 mt-2 leading-relaxed">
                  {localized.description}
                </p>

                {/* Key Skills Chip preview by default (visible without expand) */}
                {localized.technologies && localized.technologies.length > 0 && !isExpanded && (
                  <div className="flex flex-wrap gap-1.5 mt-3 pt-3 border-t border-white/[0.04]">
                    {localized.technologies.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.08] text-[11px] font-medium text-zinc-400"
                      >
                        {tech}
                      </span>
                    ))}
                    {localized.technologies.length > 4 && (
                      <span className="px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.08] text-[11px] font-medium text-zinc-400">
                        +{localized.technologies.length - 4} {lang === 'id' ? 'lainnya' : 'more'}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Expand icon */}
              <div className={`shrink-0 mt-1 w-8 h-8 rounded-full border border-white/[0.08] flex items-center justify-center transition-all duration-300 ${
                isExpanded ? 'rotate-180 border-accent-web/30 bg-accent-web/10' : ''
              }`}>
                <ChevronDown className={`w-4 h-4 ${isExpanded ? 'text-accent-web' : 'text-zinc-400'}`} aria-hidden="true" />
              </div>
            </div>

            {/* Expandable details */}
            <AnimatePresence initial={false}>
              {isExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <div className="pt-4 mt-4 border-t border-white/[0.06] space-y-4">
                    {localized.details && (
                      <p className="text-sm text-zinc-400 leading-relaxed">{localized.details}</p>
                    )}

                    {localized.technologies && localized.technologies.length > 0 && (
                      <div>
                        <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block mb-2">
                          {lang === 'id' ? 'Teknologi & Keahlian' : 'Technologies & Skills'}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {localized.technologies.map((tech) => (
                            <span
                              key={tech}
                              className="px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.06] text-[10px] font-medium text-zinc-400"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </button>
      </motion.div>

      {/* ── Timeline Node (desktop only — mobile keeps the row icon-free) ── */}
      <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 top-6 z-10">
        <div
          className={`w-12 h-12 rounded-full ${nodeBgStyles[colorKey] || nodeBgStyles.blue} border-4 ${nodeBorderStyles[colorKey] || nodeBorderStyles.blue} flex items-center justify-center shadow-xl ${shadowGlowStyles[colorKey] || shadowGlowStyles.blue} hover:scale-110 transition-transform duration-300`}
        >
          <Icon className="lg-node-icon w-5 h-5 text-white" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}

// ── Section ─────────────────────────────────────────────────────────────────
export default function CareerTimelineSection() {
  const { lang } = useLanguage();
  const [expandedItems, setExpandedItems] = useState(new Set());
  const sectionRef = useRef(null);
  const isSectionInView = useInView(sectionRef, { once: true, margin: '-100px' });
  const toggleExpand = (key) => {
    setExpandedItems((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  return (
    <section
      className="py-24 md:py-32 relative overflow-hidden scroll-mt-20"
      ref={sectionRef}
    >
      {/* Background gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(circle_at_50%_0%,hsl(var(--accent-web)/0.04),transparent_70%)] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* ── Section Header ── */}
        <div className="text-center mb-20">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={isSectionInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl md:text-5xl font-bold tracking-tight text-white mb-6"
          >
            {lang === 'id' ? 'Perjalanan' : 'Career'} <span className="text-zinc-500">{lang === 'id' ? 'Karier' : 'Journey'}</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={isSectionInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-zinc-400 max-w-2xl mx-auto text-lg"
          >
            {lang === 'id'
              ? 'Dari fondasi akademis hingga rekayasa sistem full-stack & AI terapan.'
              : 'From foundational academic roots to full-stack systems engineering & applied AI.'}
          </motion.p>
        </div>

        {/* ── Timeline ── */}
        <div className="relative max-w-5xl mx-auto">
          {/* Animated vertical line (desktop only — mobile keeps full-width cards rail-free) */}
          <div className="hidden md:block absolute left-1/2 -translate-x-px top-0 bottom-0 w-px z-0">
            <div className="lg-rail absolute inset-0 bg-white/[0.06]" />
            <motion.div
              initial={{ scaleY: 0 }}
              animate={isSectionInView ? { scaleY: 1 } : {}}
              transition={{ duration: 1.2, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="lg-rail absolute top-0 left-0 w-full origin-top bg-white/20"
              style={{ height: '100%' }}
            />
          </div>

          {/* Timeline entries */}
          <div className="relative z-10 space-y-10 md:space-y-16">
            {journey.map((item, index) => (
              <TimelineCard
                key={item.year + item.title}
                item={item}
                index={index}
                isLeft={index % 2 === 0}
                isExpanded={expandedItems.has(item.year + item.title)}
                onToggle={toggleExpand}
                lang={lang}
              />
            ))}
          </div>
        </div>

        {/* ── Legend ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isSectionInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.8 }}
          className="flex flex-wrap items-center justify-center gap-4 mt-16"
        >
          {Object.entries(categoryConfig).map(([key, cfg]) => (
            <div key={key} className="lg-pill flex items-center gap-2 px-3 py-1.5 bg-white/[0.02] border border-white/[0.06] rounded-xl">
              <span className={`w-2.5 h-2.5 rounded-full ${legendDotStyles[cfg.color]} border`} />
              <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
                {lang === 'id' ? cfg.labelId : cfg.label}
              </span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
