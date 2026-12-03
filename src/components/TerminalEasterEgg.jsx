import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { profile, techCategories } from '@/lib/data';
import { projects } from '@/lib/projects-data';

// ═══════════════════════════════════════════════════════════════════════════════
// TerminalEasterEgg — CLI-style interactive terminal (Gemini CLI / Codex CLI look)
//
// Design language of the target: a real terminal emulator, not a chat bubble.
//   • Full-bleed dark canvas, thin 1px frame, NO traffic lights, no rounded
//     "app window" styling beyond a small radius.
//   • A quiet status bar on top: session name, model-style tag, cwd-style path,
//     key hints — exactly how coding CLIs frame themselves.
//   • Output uses the CLI vocabulary: dim timestamps, blue prompt with ~ path,
//     contextual colors (command echo bright, results plain, errors red),
//     and indented lists instead of ASCII boxes.
//   • A block cursor lives in the input line; the prompt shows the "repo".
//   • First paint prints a compact startup banner like `gemini --version`.
//
// Commands: help, whoami, projects, skills, contact, clear, date, banner
// Trigger: footer terminal button, or Ctrl+` / Cmd+`
// ═══════════════════════════════════════════════════════════════════════════════

const C = {
  prompt: '#4d9fff',      // CLI blue
  path: '#8b949e',        // dim path segment
  cmd: '#e6edf3',         // echoed command, near-white
  text: '#b6bec9',        // default output
  dim: '#6e7681',         // secondary output
  success: '#3fb950',     // green
  error: '#f85149',       // red
  accent: '#7ee787',      // terminal green for highlights
  warn: '#d29922',
};

const FONT = "'JetBrains Mono', 'Fira Code', 'Cascadia Code', ui-monospace, monospace";

const STARTUP = [
  { text: "QOID CLI v2.1.0", type: 'version' },
  { text: "Session: portfolio · model: qoid-rifat-fullstack", type: 'dim' },
  { text: "Type `help` for commands, or ask it anything with `contact`.", type: 'dim' },
];

const AVAILABLE_COMMANDS = [
  { cmd: 'help',     desc: 'List available commands' },
  { cmd: 'whoami',   desc: 'Show profile summary' },
  { cmd: 'projects', desc: 'List shipped projects' },
  { cmd: 'skills',   desc: 'Show the tech stack' },
  { cmd: 'contact',  desc: 'Print contact details' },
  { cmd: 'date',     desc: 'Current date and time' },
  { cmd: 'banner',   desc: 'Reprint the startup banner' },
  { cmd: 'clear',    desc: 'Clear the screen' },
];

function generateOutput(command, _args) {
  const cmd = command.toLowerCase().trim();

  switch (cmd) {
    case 'help':
      return [
        { text: 'Commands:', type: 'system' },
        ...AVAILABLE_COMMANDS.map(({ cmd: c, desc }) => ({
          text: `  ${c.padEnd(12)}${desc}`,
          type: 'help',
        })),
        { text: ' ', type: 'system' },
        { text: 'Keys: ↑/↓ history · Esc close · Ctrl+` toggle', type: 'dim' },
      ];

    case 'whoami':
      return [
        { text: profile.name, type: 'accent' },
        { text: `${profile.role} — ${profile.location}`, type: 'text' },
        { text: profile.status, type: 'success' },
        { text: `email   ${profile.email}`, type: 'kv' },
        { text: `phone   ${profile.phone}`, type: 'kv' },
      ];

    case 'projects':
      return [
        { text: `${projects.length} projects:`, type: 'system' },
        ...projects.map((p, i) => ({
          text: `  ${String(i + 1).padStart(2)}. ${p.title}`,
          type: 'text',
        })),
        { text: ' ', type: 'system' },
        { text: 'Tip: open a project from the Projects section for the full case study.', type: 'dim' },
      ];

    case 'skills':
      return techCategories.flatMap((cat) => [
        { text: cat.label, type: 'accent' },
        { text: `  ${cat.items.map((item) => item.name).join('  ')}`, type: 'text' },
      ]);

    case 'contact':
      return [
        { text: 'contact', type: 'system' },
        { text: `  email     ${profile.email}`, type: 'kv' },
        { text: `  phone     ${profile.phone}`, type: 'kv' },
        { text: `  github    github.com/qoidrifat`, type: 'kv' },
        { text: `  location  ${profile.location}`, type: 'kv' },
      ];

    case 'clear':
      return [];

    case 'date':
      return [{ text: new Date().toString(), type: 'text' }];

    case 'banner':
      return STARTUP;

    default:
      return [
        { text: `${cmd}: command not found`, type: 'error' },
        { text: 'Run `help` to list commands.', type: 'dim' },
      ];
  }
}

// Timestamp helper — HH:MM:SS, dimmed like a CLI log line.
const stamp = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
};

export default function TerminalEasterEgg() {
  const reduced = useReducedMotion() ?? false;
  const [open, setOpen] = useState(false);
  const [history, setHistory] = useState(STARTUP);
  const [input, setInput] = useState('');
  const [commandHistory, setCommandHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const inputRef = useRef(null);
  const outputRef = useRef(null);
  const openRef = useRef(false);
  useEffect(() => { openRef.current = open; }, [open]);

  // ── Keyboard shortcut: Ctrl+` / Cmd+` ──
  useEffect(() => {
    const down = (e) => {
      if (document.querySelector('[data-intro-overlay]')) return;
      const isBackquote = e.key === '`' || e.code === 'Backquote';
      if (isBackquote && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
      if (e.key === 'Escape' && openRef.current) {
        e.stopImmediatePropagation();
        setOpen(false);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, []);

  // ── Visible trigger — footer button dispatches this event ──
  useEffect(() => {
    const openTerminal = () => setOpen(true);
    window.addEventListener('open-terminal', openTerminal);
    return () => window.removeEventListener('open-terminal', openTerminal);
  }, []);

  // ── Focus input when opened ──
  useEffect(() => {
    if (open && inputRef.current) inputRef.current.focus();
  }, [open]);

  // ── Auto-scroll to bottom ──
  useEffect(() => {
    if (outputRef.current) outputRef.current.scrollTop = outputRef.current.scrollHeight;
  }, [history, open]);

  const handleSubmit = useCallback((e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    setCommandHistory((prev) => [...prev, trimmed]);
    setHistoryIndex(-1);
    // `clear` wipes the whole screen, echo included, like a real emulator.
    if (trimmed.toLowerCase() === 'clear') {
      setHistory([]);
      setInput('');
      return;
    }
    const output = generateOutput(trimmed, []);
    setHistory((prev) => [
      ...prev,
      { text: trimmed, type: 'input', ts: stamp() },
      ...output,
    ]);
    setInput('');
  }, [input]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length > 0) {
        const newIndex = historyIndex === -1 ? commandHistory.length - 1 : Math.max(0, historyIndex - 1);
        setHistoryIndex(newIndex);
        setInput(commandHistory[newIndex]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex >= 0) {
        const newIndex = historyIndex + 1;
        if (newIndex >= commandHistory.length) {
          setHistoryIndex(-1);
          setInput('');
        } else {
          setHistoryIndex(newIndex);
          setInput(commandHistory[newIndex]);
        }
      }
    }
  }, [historyIndex, commandHistory]);

  const lineColor = (type) =>
    type === 'input' ? C.cmd
    : type === 'error' ? C.error
    : type === 'success' ? C.success
    : type === 'accent' ? C.accent
    : type === 'version' ? C.cmd
    : type === 'system' ? C.text
    : type === 'help' ? C.text
    : type === 'kv' ? C.text
    : type === 'dim' ? C.dim
    : C.text;

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[9997] flex items-center justify-center p-3 sm:p-6 md:p-10 pointer-events-none">
          {/* Backdrop */}
          { }
          <motion.div
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-0 bg-black/70 pointer-events-auto"
            onClick={() => setOpen(false)}
          />

          {/* Terminal — a real emulator pane, not an app window */}
          { }
          <motion.div
            data-liquid-scene="dark"
            initial={reduced ? false : { opacity: 0, y: 14, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.99 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="lg-sheet relative w-full max-w-3xl pointer-events-auto overflow-hidden border border-[#30363d] rounded-xl shadow-[0_24px_70px_-12px_rgba(0,0,0,0.9)]"
            style={{ background: '#0d1117' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Status bar — how coding CLIs frame themselves */}
            <div
              className="flex items-center gap-3 px-3.5 h-9 border-b border-[#21262d] text-[11px] select-none"
              style={{ fontFamily: FONT, background: '#161b22' }}
            >
              <span className="flex items-center gap-1.5 font-semibold" style={{ color: C.accent }}>
                <span className="inline-block w-1.5 h-1.5 rounded-full" style={{ background: C.success }} aria-hidden="true" />
                QOID CLI
              </span>
              <span style={{ color: C.dim }}>portfolio</span>
              <span style={{ color: C.dim }}>~/qoidrifat</span>
              <span className="ml-auto flex items-center gap-3">
                <kbd className="hidden sm:inline px-1.5 py-0.5 rounded border border-[#30363d] text-[10px]" style={{ color: C.dim }}>
                  Ctrl+`
                </kbd>
                <button
                  onClick={() => setOpen(false)}
                  className="px-1.5 rounded hover:bg-white/10 transition-colors"
                  style={{ color: C.dim }}
                  aria-label="Close terminal"
                >
                  ✕
                </button>
              </span>
            </div>

            {/* Output area */}
            <div
              ref={outputRef}
              className="overflow-y-auto px-4 py-3 terminal-scan"
              style={{
                maxHeight: 'min(68vh, 560px)',
                fontFamily: FONT,
                fontSize: 'clamp(0.75rem, 1vw, 0.8125rem)',
                lineHeight: 1.75,
              }}
              role="log"
              aria-live="polite"
            >
              {history.map((entry, idx) => (
                <div key={idx} className="flex items-baseline gap-2" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                  {/* Input lines get the full prompt; output lines a faint timestamp */}
                  {entry.type === 'input' ? (
                    <>
                      <span className="shrink-0 select-none" style={{ color: C.prompt }}>❯</span>
                      <span className="shrink-0 select-none hidden sm:inline" style={{ color: C.dim }}>~/qoidrifat</span>
                      <span style={{ color: lineColor(entry.type), fontWeight: 600 }}>{entry.text}</span>
                    </>
                  ) : (
                    <>
                      <span className="shrink-0 select-none text-[10px] translate-y-[-1px]" style={{ color: '#3d444d' }}>
                        {entry.ts || ''}
                      </span>
                      <span style={{ color: lineColor(entry.type) }}>{entry.text}</span>
                    </>
                  )}
                </div>
              ))}
            </div>

            {/* Input line — prompt + block caret */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 px-4 py-3 border-t border-[#21262d]"
              style={{ background: '#161b22', fontFamily: FONT, fontSize: 'clamp(0.75rem, 1vw, 0.8125rem)' }}
            >
              <span style={{ color: C.prompt }} aria-hidden="true">❯</span>
              <span className="hidden sm:inline" style={{ color: C.dim }} aria-hidden="true">~/qoidrifat</span>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Run a command…"
                className="flex-1 bg-transparent border-none outline-none"
                style={{ color: C.cmd, caretColor: C.accent }}
                autoComplete="off"
                spellCheck={false}
                aria-label="Terminal input"
              />
              {/* Blinking block cursor sits after the typed text via CSS caret; this
                  chip hints the current history position like zsh's RPS1. */}
              {commandHistory.length > 0 && (
                <span className="hidden sm:inline text-[10px] select-none" style={{ color: C.dim }}>
                  hist {historyIndex >= 0 ? historyIndex + 1 : commandHistory.length}/{commandHistory.length}
                </span>
              )}
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
