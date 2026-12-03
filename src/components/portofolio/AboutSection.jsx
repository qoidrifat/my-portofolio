import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'framer-motion';
import { useRef } from 'react';
import { GraduationCap, MapPin, Rocket, Brain, Code, Camera, Download } from 'lucide-react';
import { profile } from '@/lib/data';
import OptimizedImage from '@/components/OptimizedImage';
import { useCopy } from '@/lib/LanguageContext';

const COPY = {
  en: {
    eyebrow: 'Discovery',
    headingA: 'About',
    headingB: 'Me',
    status: 'Ready to Innovate',
    journey: 'My Journey',
    introA: "I'm an",
    introHighlight: 'Informatics Engineering graduate',
    introB: 'from',
    introC: 'Universitas Trunojoyo Madura, dedicated to crafting high-performance digital solutions.',
    location: 'Sumenep, East Java, Indonesia',
    focus: 'I specialize in bridging the gap between sophisticated backend logic and intuitive frontend experiences, with a growing focus on integrating Artificial Intelligence to solve real-world challenges.',
    download: 'Download Resume',
    highlights: [
      { title: 'Education', description: 'Informatics Engineering graduate from Universitas Trunojoyo Madura' },
      { title: 'AI Integration', description: 'Passionate about bridging Web Development with Artificial Intelligence' },
      { title: 'Full Stack', description: 'Builds end-to-end web applications with React, Laravel and Node.js' },
      { title: 'Creative Side', description: 'Photography enthusiast capturing moments between lines of code' },
    ],
  },
  id: {
    eyebrow: 'Mengenal Saya',
    headingA: 'Tentang',
    headingB: 'Saya',
    status: 'Siap Berinovasi',
    journey: 'Perjalanan Saya',
    introA: 'Saya',
    introHighlight: 'lulusan Teknik Informatika',
    introB: 'dari',
    introC: 'Universitas Trunojoyo Madura yang berfokus membangun solusi digital berperforma tinggi.',
    location: 'Sumenep, Jawa Timur, Indonesia',
    focus: 'Saya berspesialisasi menjembatani logika backend yang kompleks dengan pengalaman frontend yang intuitif, dengan fokus yang terus berkembang pada integrasi Artificial Intelligence untuk menjawab tantangan nyata.',
    download: 'Unduh CV',
    highlights: [
      { title: 'Pendidikan', description: 'Lulusan Teknik Informatika dari Universitas Trunojoyo Madura' },
      { title: 'Integrasi AI', description: 'Antusias menjembatani Web Development dengan Artificial Intelligence' },
      { title: 'Full Stack', description: 'Membangun aplikasi web end-to-end dengan React, Laravel, dan Node.js' },
      { title: 'Sisi Kreatif', description: 'Penggemar fotografi yang mengabadikan momen di sela baris kode' },
    ],
  },
};

const HIGHLIGHT_STYLE = [
  { icon: GraduationCap, color: 'blue' },
  { icon: Brain, color: 'emerald' },
  { icon: Code, color: 'purple' },
  { icon: Camera, color: 'orange' },
];

export default function AboutSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const t = useCopy(COPY);

  const highlights = HIGHLIGHT_STYLE.map((style, i) => ({ ...style, ...t.highlights[i] }));

  return (
    <section className="py-24 md:py-32 relative overflow-hidden scroll-mt-20" ref={ref}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-2xl mb-20">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl md:text-5xl font-bold tracking-tight text-white mb-5"
          >
            {t.headingA} <span className="text-zinc-500">{t.headingB}</span>
          </motion.h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          {/* Image/Visual Side */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="relative"
          >
            <div className="relative aspect-[4/5] max-w-md mx-auto">
              {/* Main Profile Card */}
              <div className="lg-card relative h-full bg-zinc-900/40 backdrop-blur-2xl border border-white/5 rounded-3xl p-10 overflow-hidden group shadow-2xl">
                {/* Profile picture frame */}
                <div className="relative w-48 h-48 mx-auto mb-10 group-hover:scale-[1.02] transition-transform duration-500">
                  <div className="absolute -inset-2 rounded-[2.5rem] bg-accent-web/15 blur-xl" aria-hidden="true" />
                  <OptimizedImage 
                    src={profile.photoUrl} 
                    alt="Qoid Rif&apos;at"
                    className="relative w-full h-full rounded-[2.5rem] object-cover border border-white/10 shadow-2xl"
                  />
                </div>
                
                <div className="text-center space-y-4">
                  <h3 className="text-2xl font-bold text-white">Qoid Rif&apos;at</h3>
                  <p className="text-zinc-400 font-medium text-lg">
                    {profile.role}
                  </p>
                  
                  <div className="flex items-center justify-center gap-2 text-sm text-zinc-400">
                    <MapPin className="w-4 h-4 text-accent-web" aria-hidden="true" />
                    <span>{t.location}</span>
                  </div>
                </div>

                {/* Status indicator */}
                <div className="mt-10 flex justify-center">
                  <div className="lg-pill px-6 py-3 rounded-2xl bg-white/5 border border-white/5 backdrop-blur-sm">
                    <div className="flex items-center gap-3">
                      <span className="relative flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                      </span>
                      <span className="text-zinc-300 text-xs font-medium">{t.status}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Content Side */}
          <div className="space-y-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="space-y-6"
            >
              <h3 className="text-xl font-semibold text-white flex items-center gap-2.5">
                <Rocket className="w-5 h-5 text-accent-web" aria-hidden="true" />
                {t.journey}
              </h3>
              <p className="text-lg text-zinc-300 leading-relaxed">
                {t.introA} <span className="text-white font-semibold">{t.introHighlight}</span> {t.introB}{' '}
                {t.introC}
              </p>
              <p className="text-zinc-400 leading-relaxed text-lg">
                {t.focus}
              </p>
            </motion.div>

            {/* Highlights Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {highlights.map((item, index) => {
                const iconColor = item.color;
                const iconRing = {
                  blue:    'hover:border-accent-web/30',
                  emerald: 'hover:border-emerald-500/30',
                  purple:  'hover:border-purple-500/30',
                  orange:  'hover:border-orange-500/30',
                };
                const iconBg = {
                  blue:    'border-accent-web/30 bg-accent-web/10 text-accent-web',
                  emerald: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
                  purple:  'border-purple-500/30 bg-purple-500/10 text-purple-400',
                  orange:  'border-orange-500/30 bg-orange-500/10 text-orange-400',
                };
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.5, delay: 0.3 + index * 0.1, ease: [0.16, 1, 0.3, 1] }}
                    className={`lg-card group p-6 rounded-2xl bg-white/[0.03] border border-white/[0.06] ${iconRing[iconColor]} transition-all duration-300 hover:border-white/[0.12]`}
                  >
                    <div className={`w-10 h-10 rounded-xl ${iconBg[iconColor]} flex items-center justify-center mb-4`}>
                      <item.icon className="w-5 h-5" />
                    </div>
                    <h4 className="text-white font-semibold text-base mb-2">{item.title}</h4>
                    <p className="text-zinc-400 text-sm leading-relaxed">{item.description}</p>
                  </motion.div>
                );
              })}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.7 }}
            >
              <a
                href={profile.resumeUrl}
                download
                className="lg-control group relative inline-flex px-8 py-4 bg-white/5 border border-white/10 rounded-2xl text-white font-bold items-center gap-3 hover:bg-white/10 transition-all overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-accent-web/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <span>{t.download}</span>
                <Download className="w-5 h-5 group-hover:translate-y-1 transition-transform text-accent-web" aria-hidden="true" />
              </a>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}