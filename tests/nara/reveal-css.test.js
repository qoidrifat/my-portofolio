// @ts-check
// Guards the CSS the answer reveal depends on.
//
// Production bug (2026-11-26, Android Chrome): `naraChFade` declared only
// `from { opacity: 0 }` while `.nara-ch` set `opacity: 0`. The implicit end
// value became the element's own `0`, so every character animated 0 → 0 — the
// answer reserved its full height and painted nothing. Unit tests that assert
// text content still passed, because the text was in the DOM. These checks look
// at the animation contract, not the copy.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const CSS = readFileSync(join(process.cwd(), 'src', 'index.css'), 'utf8');

/** Keyframe bodies keyed by name. */
function keyframes() {
  /** @type {Map<string, string>} */
  const out = new Map();
  for (const m of CSS.matchAll(/@keyframes\s+([\w-]+)\s*\{/g)) {
    let i = m.index + m[0].length;
    let depth = 1;
    while (depth > 0 && i < CSS.length) {
      if (CSS[i] === '{') depth += 1;
      else if (CSS[i] === '}') depth -= 1;
      i += 1;
    }
    out.set(m[1], CSS.slice(m.index + m[0].length, i - 1));
  }
  return out;
}

const RULES = keyframes();

/** Body of a plain `.class { ... }` rule. @param {string} selector */
function rule(selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const m = CSS.match(new RegExp(`(?:^|\\})\\s*${escaped}\\s*\\{([^}]*)\\}`));
  return m ? m[1] : '';
}

describe('NARA reveal CSS', () => {
  it('the reveal keyframes declare an explicit end stop', () => {
    // From-only keyframes are fine for pulses (50% mid stop, base value ends
    // the timeline). They are fatal for a reveal whose base value equals the
    // start: the implicit end becomes the element's own value again.
    for (const name of ['naraWordIn', 'naraChFade']) {
      const body = RULES.get(name) ?? '';
      expect(body, name).toMatch(/from\s*\{|0%\s*\{/);
      expect(body, name).toMatch(/to\s*\{|100%\s*\{/);
    }
  });

  it('typed characters end fully opaque', () => {
    expect(RULES.get('naraChFade')).toMatch(/to\s*\{[^}]*opacity\s*:\s*1/);
    // No base `opacity: 0` on the character span: with `both` it would become
    // the animation's implicit target again.
    expect(rule('.nara-ch')).not.toMatch(/opacity\s*:\s*0\s*;/);
  });

  it('the caret stops blinking when the reply finished typing', () => {
    const caret = rule('.nara-caret');
    expect(caret).toMatch(/naraCaretOut/);
    expect(caret).toMatch(/var\(--fade/);
    // ThinkingStream sets `--fade`; a caret that ignores it blinks forever.
    expect(RULES.get('naraCaretOut')).toMatch(/opacity\s*:\s*0/);
  });
});
