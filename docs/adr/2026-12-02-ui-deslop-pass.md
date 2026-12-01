# De-slop pass UI portfolio (2026-12-02)

## Audit (design-taste-frontend + anti-ui-slop)
Dua skill anti-AI-slop dipakai sebagai rubrik audit. Temuan utama di semua section:

1. Eyebrow pill uppercase (`DISCOVERY`, `CAREER PATH`, `CAPABILITIES`…) di 7/7 section
   — pelanggaran "eyebrow restraint": maks 1 per 3 section.
2. Heading dua-warna identik `text-6xl font-black` + centered di 8/8 section.
3. HeroCodeCard = fake IDE dari div (the #1 LLM design tell).
4. Copy AI: "Transmit Message", "Fast-Track for Recruiters", "build something
   exceptional", placeholder "John Doe / john@example.com",
   subtitle GitHub ber-titik-tengah "A · B · C".
5. Timeline rainbow gradient ungu→biru→hijau; profil card penuh glow blob
   biru+hijau dan frame foto rotasi ganda.
6. Kotak "Key Outcome" berikon centang identik di tiap project card.

## Perubahan
- **Section headers**: semua eyebrow pill dihapus (About, Journey, Tech Stack,
  Gallery, GitHub, Contact, Performance, Projects). `sr-only` dipakai kalau
  labelnya butuh aksesibilitas. Heading turun ke `text-5xl font-bold tracking-tight`,
  alignment divarkan (About/Gallery/Projects left, lainnya center).
- **Hero**: fake IDE card diganti `HeroShowcase.jsx` — screenshot nyata
  PayrollPro (`/media/payrollpro/dashboard-dark.webp`) dalam browser-chrome frame
  dengan URL bar `payrollpro.app/admin`, caption + "262 tests". Klik → scroll ke projects.
- **Copy**: "Send Message" / "Mengirim…", "Reach out directly" / "Kontak langsung",
  intro contact dipangkas jadi janji konkret (balas dalam 1 hari), placeholder
  "Nama Anda" / "nama@email.com", label form non-uppercase, tombol submit
  non-uppercase tanpa tracking-widest, gallery quote diganti deskripsi fungsional,
  subtitle GitHub jadi kalimat utuh.
- **Timeline**: garis jadi 1px putih/20% flat, gradient rainbow dihapus,
  satu radial glow netral.
- **Profil card**: dua glow blob + dua frame rotasi diganti satu glow tipis;
  rounded-[3rem]→rounded-3xl; lokasi & status non-uppercase.
- **About highlights**: kartu rounded-[2rem]→rounded-2xl, bg lebih tipis,
  hover tanpa translate/shadow; ikon 6→5, heading journey turun skala;
  highlight underline 4px → font-semibold biasa.
- **Project card**: kotak "Key Outcome" jadi satu baris teks emerald inline;
  import CheckCircle2 dibuang.

## Verifikasi
- Build ✅ (Total JS 791.8 KB, budget ✅), lint ✅, typecheck ✅,
- 615 test ✅ (2 test yang assert label "Transmit Message" diupdate ke "Send Message")
- Visual: hero, about, journey, projects, skills, gallery, contact, footer dicek
  di browser — tanpa console error.
