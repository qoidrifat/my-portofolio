// e2e — Inset-Tray Navbar: desktop inset tray with smooth spring active pill +
// hover ghost pill, and mobile circular toggle + solid #09090b dropdown drawer.
import { describe, test } from '@e2e-dev/web';
import { expect } from 'e2e';

const menuButton = (screen: any) =>
  screen.getByRole('button', { name: /navigation menu/i });

async function openApp(browser: any, app: any, viewport: { width: number; height: number }) {
  await browser.setViewport(viewport);
  await browser.addInitScript(() => {
    sessionStorage.setItem('qr-intro-played', '1');
  });
  await app.open('/');
}

describe('inset tray navbar', { tags: ['ui', 'navbar'] }, () => {
  test('renders desktop inset tray with sliding active pill and hover ghost pill', async ({ app, browser, screen }) => {
    await openApp(browser, app, { width: 1280, height: 800 });

    const projectsBtn = screen.getByRole('button', { name: 'Projects', exact: true });
    await projectsBtn.waitFor();
    await projectsBtn.hover();
    await app.screenshot('inset-tray-desktop-hover');

    // Measure smooth spring glide of the raised active pill when switching links.
    const glide = await browser.evaluate(async () => {
      const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
      const read = () => {
        const el = document.querySelector('[data-nara-indicator]');
        return el ? Math.round(el.getBoundingClientRect().left) : null;
      };
      const contact = [...document.querySelectorAll('button')].find(
        (b) => (b.textContent || '').trim() === 'Contact',
      ) as HTMLButtonElement | undefined;
      if (!contact) return { error: 'no Contact button', before: null, after: null, distinct: 0 };

      const before = read();
      contact.click();

      const seen: number[] = [];
      for (let i = 0; i < 16; i++) {
        await wait(30);
        const v = read();
        if (v !== null && v !== seen[seen.length - 1]) seen.push(v);
      }
      await wait(450);
      const after = read();
      return { error: null, before, after, distinct: seen.length };
    });

    expect(glide.error).toBeNull();
    expect(glide.before).not.toBeNull();
    expect(glide.after).not.toBeNull();
    expect(glide.distinct).toBeGreaterThan(2);
    expect(Math.abs((glide.after ?? 0) - (glide.before ?? 0))).toBeGreaterThan(40);
    await expect(menuButton(screen)).toBeHidden();
  });

  test('opens mobile dropdown drawer with solid navbar background and morphs toggle to X', async ({ app, browser, screen }) => {
    await openApp(browser, app, { width: 390, height: 844 });
    await menuButton(screen).waitFor();
    await app.screenshot('inset-tray-mobile-closed');

    const closedToggleBg = await browser.evaluate(() => {
      const toggle = document.querySelector('button[aria-label="Navigation menu"]') as HTMLButtonElement | null;
      return toggle ? getComputedStyle(toggle).backgroundColor : null;
    });

    await menuButton(screen).tap();
    await screen.getByRole('menuitem', 'Journey').waitFor();

    // Wait for spring drawer entrance to settle before inspecting styles & capturing screenshot.
    const styles = await browser.evaluate(async () => {
      const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
      await wait(350);

      const toggle = document.querySelector('button[aria-label="Close navigation menu"]') as HTMLButtonElement | null;
      const menu = document.querySelector('[role="menu"]') as HTMLElement | null;
      const card = menu?.parentElement as HTMLElement | null;
      const lines = toggle ? [...toggle.querySelectorAll('span > span')] as HTMLElement[] : [];

      return {
        toggleFound: Boolean(toggle),
        cardBg: card ? getComputedStyle(card).backgroundColor : null,
        lineTransforms: lines.map((el) => getComputedStyle(el).transform),
      };
    });

    await app.screenshot('inset-tray-mobile-open');

    expect(styles.toggleFound).toBe(true);
    expect(closedToggleBg).toBe('rgb(9, 9, 11)');
    expect(styles.cardBg).toBe('rgb(9, 9, 11)');
    expect(styles.lineTransforms).toHaveLength(2);
    expect(styles.lineTransforms[0]).not.toBe('none');
    expect(styles.lineTransforms[1]).not.toBe('none');
    await expect(screen.getByRole('menuitem')).toHaveCount(8);
    await expect(screen.getByRole('link', { name: /let's talk/i })).toBeVisible();
  });

  test('closes mobile drawer and scrolls to section when selecting a link', async ({ app, browser, screen }) => {
    await openApp(browser, app, { width: 390, height: 844 });
    await menuButton(screen).waitFor();
    await menuButton(screen).tap();
    await screen.getByRole('menuitem', 'Journey').waitFor();

    await screen.getByRole('menuitem', 'Journey').tap();

    await expect(menuButton(screen)).toHaveAttribute('aria-expanded', 'false');
    await expect.poll(
      () => browser.evaluate(() => window.scrollY),
      { timeout: 10_000 },
    ).toBeGreaterThan(200);
  });

  test('closes mobile drawer cleanly on Escape key', async ({ app, browser, screen }) => {
    await openApp(browser, app, { width: 390, height: 844 });
    await menuButton(screen).waitFor();
    await menuButton(screen).tap();
    await screen.getByRole('menuitem', 'Home').waitFor();

    await browser.keyboard.press('Escape');

    await expect(menuButton(screen)).toHaveAttribute('aria-expanded', 'false');
    await expect(screen.getByRole('menuitem', 'Home')).toBeHidden();
  });
});
