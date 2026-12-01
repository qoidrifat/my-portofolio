# HamburgerSheet + CLI terminal modernization (2026-12-02)

## 1. HamburgerSheet (uibrik) — verbatim install
- `src/components/uibrik/hamburger-sheet/hamburger-sheet.tsx` (kodenya utuh,
  tidak diubah), dep `motion` terpasang.
- `Layout.jsx`: hamburger lama (Menu/X icon + drawer AnimatePresence) diganti
  HamburgerSheet (mobile saja, `lg:hidden`). Item = 8 navLinks + baris
  "Preferences" yang membuka panel theme + language + CTA (panel lama dipakai
  ulang, dikontrol `mobilePrefsOpen`, dibuka dari sheet).
- `HamburgerSheet` di-lazy-import: chunk-nya + runtime `motion` tidak menyentuh
  LCP path desktop.
- `jsconfig.json` ditambah `*.ts/*.tsx` di include (file uibrik TypeScript).

## 2. Terminal ala Gemini/Codex CLI
`TerminalEasterEgg.jsx` ditulis ulang mengikuti bahasa visual terminal CLI:
- Status bar atas: `● QOID CLI · portfolio · ~/qoidrifat` + hint `Ctrl+`` + tombol ✕
  (traffic-light dots macOS dihapus).
- Kanvas flat `#0d1117` / `#161b22` (GitHub dark), border 1px `#30363d`, radius kecil.
- Output: prompt `❯ ~/qoidrifat` biru untuk echo command, timestamp HH:MM:SS redup
  untuk baris output, warna kontekstual (accent green, error red, dim gray).
- Banner startup ringkas gaya `--version`; error "command not found" ala shell.
- Scanline CRT halus via CSS (`.terminal-scan`), block caret, counter history
  `hist n/N` di kanan input (gaya RPS1 zsh).
- `clear` kini menghapus seluruh layar (echo termasuk) seperti emulator nyata.
- Perintah & shortcut tidak berubah; test yang assert label lama diupdate.

## 3. Timeline node mobile dihapus
Dua lingkaran ikon (desktop center + mobile inline) di `CareerTimelineSection`
kini hanya dirender di `md+`. Di ponsel, kartu timeline tampil penuh tanpa node.

## Budget
`framer-motion` di-upgrade 11 → 14 (satu runtime dengan `motion`, `motion-dom`
dedupe) dan vendor chunk disatukan (`vendor-framer` + `vendor-motion` →
`vendor-motion`). Total JS 809 → 858 KB (vendor disatukan), semua budget ✅.
