// @ts-check
// Lightweight identity, navigation, and social metadata for eager above-the-fold
// components (Hero, Layout, Navbar, CommandPalette, PortfolioIntro).
// Kept separate from src/lib/data.js so react-icons/* (techCategories) stays
// strictly inside lazy below-the-fold chunks instead of the initial LCP bundle.
import { Github, Linkedin, Instagram, Mail } from 'lucide-react';

export const profile = {
  name: "Qoid Rif'at",
  role: 'Full-Stack Developer',
  tagline: 'Building end-to-end web applications, robust backend architectures, and intelligent digital experiences.',
  location: 'Sumenep, East Java, Indonesia',
  status: 'Open to Full-Time & Contract Opportunities',
  email: 'qoidrifat23@gmail.com',
  phone: '+62 823 3775 3394',
  photoUrl: '/profile.webp',
  resumeUrl: '/Qoid-Rifat-CV.pdf',
  logoUrl: '/brand/qoidlab-dark.svg',
  brand: {
    primary: '/brand/qoidlab-primary.svg',
    symbol: '/brand/qoidlab-symbol.svg',
    wordmark: '/brand/qoidlab-wordmark.svg',
    light: '/brand/qoidlab-light.svg',
    dark: '/brand/qoidlab-dark.svg',
    monochrome: '/brand/qoidlab-monochrome.svg',
    favicon: '/favicon.svg',
    favicon32: '/favicon-32.png',
    appleTouchIcon: '/apple-touch-icon.png',
    preview: '/brand/brand-preview.png',
  },
};

export const FEATURED_DEMOS = {
  cashflow: 'https://cashflow-live-demo.vercel.app',
  fer: 'https://huggingface.co/spaces/qoidrifat/demo-sidang',
};

export const navLinks = [
  { name: 'Home',     href: '#hero' },
  { name: 'About',    href: '#about' },
  { name: 'Journey',  href: '#journey' },
  { name: 'Projects', href: '#projects' },
  { name: 'Skills',   href: '#skills' },
  { name: 'Gallery',  href: '#gallery' },
  { name: 'GitHub',   href: '#github' },
  { name: 'Contact',  href: '#contact' },
];

export const socials = [
  { name: 'GitHub',    href: 'https://github.com/qoidrifat',       icon: Github },
  { name: 'LinkedIn',  href: 'https://www.linkedin.com/in/qoid-rif-at-a6b9701b0/',  icon: Linkedin },
  { name: 'Instagram', href: 'https://www.instagram.com/qoid_r.a',    icon: Instagram },
  { name: 'Email',     href: 'mailto:qoidrifat23@gmail.com',       icon: Mail },
];
