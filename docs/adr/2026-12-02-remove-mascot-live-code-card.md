# Maskot dihapus — pengganti: Hero Live Code Card (2026-12-02)

## Keputusan
Seluruh sistem maskot hero dihapus bersih. NARA (widget AI guide) **tidak disentuh** —
tetap utuh: `src/components/nara/`, `NaraAvatar`, chat panel, API, server, dokumen, e2e test.

## Yang dihapus
- `src/components/mascot/` — 6 file (PortfolioMascot, MascotCharacter, Mascot3D,
  useMascotEngine, useMascot3D, mascot.constants)
- `public/mascot/` — mascot-3d.glb (453 KB) + README
- `tests/mascot3d-clip.test.mjs`
- `docs/mascot-3d-report/`
- `MASCOT-INTERACTION-ENGINE-REPORT.md`, `PORTFOLIO-UX-MASCOT-REPORT.md` (root)
- Dependencies `three`, `@react-three/fiber`, `@react-three/drei` — hanya dipakai maskot

## Pengganti: `src/components/portofolio/HeroCodeCard.jsx`
Miniature IDE window di slot kanan hero (dipilih user dari 3 opsi):
- Auto-typing kode nyata, 2 snippet bergantian (EN/ID, ikut LanguageContext)
- Syntax highlight inline (token map kecil, tanpa library)
- Status bar: "262 tests passing · tsc · 0 errors · Open terminal"
- Klik kartu → buka terminal easter egg yang sudah ada (event `open-terminal`)
- `aria-label="Open the interactive portfolio terminal"`; reduced-motion menampilkan
  snippet statis; typing = setTimeout chain, tanpa dep baru

## Hasil ukur
- Chunk Mascot3D 948 KB + GLB 453 KB hilang dari repo/build
- total JS build: 801.8 KB → 798.2 KB; budget check ✅
- lint ✅, typecheck ✅, 615 test ✅

## Integrasi HeroSection
`HeroSection.jsx` kini import `HeroCodeCard`, tanpa state `mascotMood`,
tanpa Suspense/lazy maskot. Kolom kanan: `motion.div` fade-scale entrance.
