// e2e — Session visual UI checks: mobile timeline node removal, desktop
// timeline nodes, AUREX project removal, and HeroShowcase replacement.
import { describe, test } from '@e2e-dev/web';
import { expect } from 'e2e';

async function openApp(browser: any, app: any, viewport: { width: number; height: number }) {
  await browser.setViewport(viewport);
  await browser.addInitScript(() => {
    sessionStorage.setItem('qr-intro-played', '1');
  });
  await app.open('/');
}

describe('session visual ui', { tags: ['ui', 'visual'] }, () => {
  test('hides circular timeline nodes on mobile and keeps full-width cards', async ({ app, browser, screen }) => {
    await openApp(browser, app, { width: 390, height: 844 });

    await browser.evaluate(() => {
      document.getElementById('journey')?.scrollIntoView({ behavior: 'instant' });
    });
    await screen.getByRole('heading', { name: /career journey/i }).waitFor();
    await app.screenshot('timeline-mobile');

    const layout = await browser.evaluate(() => {
      const section = document.getElementById('journey');
      if (!section) return { error: 'no #journey section' };
      const nodeCircles = [...section.querySelectorAll('div.rounded-full.w-12.h-12')];
      const visibleNodes = nodeCircles.filter((el) => {
        const rect = el.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0 && getComputedStyle(el).display !== 'none';
      }).length;
      const visibleRails = [...section.querySelectorAll('div.w-px')].filter((el) => {
        const rect = el.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0 && getComputedStyle(el).display !== 'none';
      }).length;
      const firstCardBtn = section.querySelector('button.w-full');
      const cardWidth = firstCardBtn ? Math.round(firstCardBtn.getBoundingClientRect().width) : 0;
      return {
        error: null,
        totalNodes: nodeCircles.length,
        visibleNodes,
        visibleRails,
        cardWidth,
        viewportWidth: window.innerWidth,
      };
    });

    expect(layout.error).toBeNull();
    expect(layout.visibleNodes).toBe(0);
    expect(layout.visibleRails).toBe(0);
    expect(layout.cardWidth).toBeGreaterThan(320);
  });

  test('renders circular timeline nodes on desktop md+ viewports', async ({ app, browser, screen }) => {
    await openApp(browser, app, { width: 1280, height: 800 });

    await browser.evaluate(() => {
      document.getElementById('journey')?.scrollIntoView({ behavior: 'instant' });
    });
    await screen.getByRole('heading', { name: /career journey/i }).waitFor();
    await app.screenshot('timeline-desktop');

    const visibleNodes = await browser.evaluate(() => {
      const section = document.getElementById('journey');
      if (!section) return 0;
      return [...section.querySelectorAll('div.rounded-full.w-12.h-12')].filter((el) => {
        const rect = el.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0;
      }).length;
    });

    expect(visibleNodes).toBeGreaterThanOrEqual(6);
  });

  test('renders HeroDeveloperPass, flips 180deg to Recruiter Brief, and removes AUREX from Projects', async ({ app, browser, screen }) => {
    await openApp(browser, app, { width: 1280, height: 800 });
    const pass = screen.getByTestId('hero-developer-pass');
    await pass.waitFor();
    await app.screenshot('hero-pass-front-desktop');

    const frontCheck = await browser.evaluate(() => {
      const img = document.querySelector('[data-testid="hero-developer-pass"] img[src="/profile.webp"]') as HTMLImageElement | null;
      return {
        found: Boolean(img),
        loaded: Boolean(img && img.complete && img.naturalWidth > 0),
        hasSerial: document.body.innerText.includes('ID · QR-2026-FS'),
      };
    });

    // Flip to Recruiter Brief back face and let the 3D spring settle.
    await screen.getByRole('button', { name: /recruiter brief/i }).tap();
    await screen.getByRole('button', { name: /id pass/i }).waitFor();
    await browser.evaluate(() => new Promise((r) => setTimeout(r, 550)));
    await app.screenshot('hero-pass-back-desktop');

    const backLinks = await browser.evaluate(() => {
      const cf = document.querySelector('a[href="https://cashflow-live-demo.vercel.app"]');
      const fer = document.querySelector('a[href*="huggingface.co/spaces/qoidrifat/demo-sidang"]');
      return { hasCashFlowDemo: Boolean(cf), hasFerDemo: Boolean(fer) };
    });

    await browser.evaluate(() => {
      document.getElementById('projects')?.scrollIntoView({ behavior: 'instant' });
    });
    const projectsHeading = screen.getByRole('heading', { name: /featured projects/i });
    await projectsHeading.waitFor();
    await projectsHeading.scrollIntoView();
    await app.screenshot('projects-desktop');

    const projectsText = await browser.evaluate(() => {
      return document.getElementById('projects')?.innerText ?? '';
    });

    const search = screen.getByPlaceholder(/search by title/i);
    await search.fill('AUREX');

    expect(frontCheck.found).toBe(true);
    expect(frontCheck.loaded).toBe(true);
    expect(frontCheck.hasSerial).toBe(true);
    expect(backLinks.hasCashFlowDemo).toBe(true);
    expect(backLinks.hasFerDemo).toBe(true);
    expect(projectsText).not.toMatch(/aurex/i);
    await expect(screen.getByText(/no projects match your filter/i)).toBeVisible();
  });

  test('renders HeroDeveloperPass cleanly on mobile 390px and flips to Recruiter Brief', async ({ app, browser, screen }) => {
    await openApp(browser, app, { width: 390, height: 844 });
    await screen.getByTestId('hero-developer-pass').waitFor();
    await app.screenshot('hero-pass-front-mobile');

    await screen.getByRole('button', { name: /recruiter brief/i }).tap();
    await screen.getByRole('button', { name: /id pass/i }).waitFor();
    await browser.evaluate(() => new Promise((r) => setTimeout(r, 550)));
    await app.screenshot('hero-pass-back-mobile');

    await expect(screen.getByRole('button', { name: /copy email/i })).toBeVisible();
    await expect(screen.getByRole('link', { name: /cashflow ai/i })).toBeVisible();
  });

  test('returns not-found fallback when visiting removed /projects/aurex route', async ({ app, browser, screen }) => {
    await openApp(browser, app, { width: 1280, height: 800 });

    await app.open('/projects/aurex');

    const bodyText = await browser.evaluate(() => document.body.innerText);
    expect(bodyText).not.toMatch(/AI Style Intelligence/i);
    await expect(screen.getByRole('heading', 'Project not found')).toBeVisible();
  });

  test('renders NARA AI avatar from /nara.jpg in floating launcher and chat header', async ({ app, browser, screen }) => {
    await openApp(browser, app, { width: 1280, height: 800 });
    const launcher = screen.getByTestId('nara-launcher');
    await launcher.waitFor();

    await launcher.tap();
    const dialog = screen.getByRole('dialog', { name: /NARA/ });
    await dialog.waitFor();
    await app.screenshot('nara-avatar-jpg');

    const avatarCheck = await browser.evaluate(() => {
      const imgs = [...document.querySelectorAll('img[src="/nara.jpg"]')] as HTMLImageElement[];
      return {
        count: imgs.length,
        allLoaded: imgs.length > 0 && imgs.every((img) => img.complete && img.naturalWidth > 0),
      };
    });

    expect(avatarCheck.count).toBeGreaterThanOrEqual(2);
    expect(avatarCheck.allLoaded).toBe(true);
    await expect(dialog).toBeVisible();
  });
});
