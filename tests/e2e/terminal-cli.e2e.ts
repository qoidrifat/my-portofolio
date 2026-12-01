// e2e — TerminalEasterEgg (Gemini CLI / Codex CLI aesthetic): status bar,
// flat #0d1117 canvas, no traffic lights, shell errors, clear, and project list.
import { describe, test } from '@e2e-dev/web';
import { expect } from 'e2e';

async function openApp(browser: any, app: any) {
  await browser.setViewport({ width: 1280, height: 800 });
  await browser.addInitScript(() => {
    sessionStorage.setItem('qr-intro-played', '1');
  });
  await app.open('/');
}

describe('terminal cli', { tags: ['ui', 'terminal'] }, () => {
  test('opens with CLI status bar, flat #0d1117 canvas, and startup banner', async ({ app, browser, screen }) => {
    await openApp(browser, app);
    const trigger = screen.getByRole('button', { name: /open interactive terminal/i });
    await trigger.scrollIntoView();

    await trigger.tap();
    await screen.getByLabel('Terminal input').waitFor();
    await app.screenshot('terminal-cli-open');

    const canvasBg = await browser.evaluate(() => {
      const log = document.querySelector('[role="log"]');
      const pane = log?.parentElement as HTMLElement | null;
      return pane ? getComputedStyle(pane).backgroundColor : null;
    });

    expect(canvasBg).toBe('rgb(13, 17, 23)');
    await expect(screen.getByText('QOID CLI')).toBeVisible();
    await expect(screen.getByText('QOID CLI v2.1.0')).toBeVisible();
    await expect(screen.getByRole('button', { name: 'Close terminal' })).toBeVisible();
  });

  test('lists projects without AUREX, shows shell error, and clears screen completely', async ({ app, browser, screen }) => {
    await openApp(browser, app);
    const trigger = screen.getByRole('button', { name: /open interactive terminal/i });
    await trigger.scrollIntoView();
    await trigger.tap();
    const input = screen.getByLabel('Terminal input');
    await input.waitFor();

    await input.fill('projects');
    await input.press('Enter');
    await screen.getByText('7 projects:').waitFor();
    await app.screenshot('terminal-cli-projects');

    const logTextAfterProjects = await screen.getByRole('log').textContent();

    await input.fill('bogus');
    await input.press('Enter');
    await screen.getByText('bogus: command not found').waitFor();

    await input.fill('clear');
    await input.press('Enter');

    expect(logTextAfterProjects).toContain('7 projects:');
    expect(logTextAfterProjects).not.toMatch(/aurex/i);
    await expect(screen.getByRole('log')).toBeEmpty();
  });
});
