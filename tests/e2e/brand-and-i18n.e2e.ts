// e2e — QoidLab 10-part brand kit verification & full EN <-> ID bilingual UI audit
import { describe, test } from '@e2e-dev/web';
import { expect } from 'e2e';

const BRAND_ASSETS = [
  '/brand/qoidlab-primary.svg',
  '/brand/qoidlab-symbol.svg',
  '/brand/qoidlab-wordmark.svg',
  '/brand/qoidlab-light.svg',
  '/brand/qoidlab-dark.svg',
  '/brand/qoidlab-monochrome.svg',
  '/brand/favicon.svg',
  '/brand/favicon-32.png',
  '/brand/apple-touch-icon.png',
  '/brand/brand-preview.png',
  '/favicon.svg',
  '/favicon-32.png',
  '/apple-touch-icon.png',
  '/og-image.png',
];

async function openApp(browser: any, app: any, viewport: { width: number; height: number }, lang?: 'en' | 'id') {
  await browser.setViewport(viewport);
  await browser.addInitScript((initialLang: string | undefined) => {
    sessionStorage.setItem('qr-intro-played', '1');
    if (initialLang && !sessionStorage.getItem('__e2e_lang_seeded')) {
      sessionStorage.setItem('__e2e_lang_seeded', '1');
      localStorage.setItem('portfolio-lang', initialLang);
    }
  }, lang);
  await app.open('/');
}

describe('QoidLab brand kit & full EN/ID localization', { tags: ['brand', 'i18n', 'visual'] }, () => {
  test('serves all 10 QoidLab brand assets and wires logos across head, navbar, pass, and footer', async ({ app, browser, screen }) => {
    await openApp(browser, app, { width: 1280, height: 800 }, 'en');
    await screen.getByTestId('hero-developer-pass').waitFor();

    // Verify all 10 brand kit assets + root favicon/OG assets return HTTP 200
    const assetResults = await browser.evaluate(async (urls: string[]) => {
      const checks = await Promise.all(
        urls.map(async (url) => {
          const res = await fetch(url);
          const buf = await res.arrayBuffer();
          return { url, status: res.status, bytes: buf.byteLength };
        })
      );
      return checks;
    }, BRAND_ASSETS);

    for (const item of assetResults) {
      expect(item.status).toBe(200);
      expect(item.bytes).toBeGreaterThan(200);
    }

    // Verify head favicon / apple-touch-icon / og:image wiring
    const headLinks = await browser.evaluate(() => ({
      faviconSvg: document.querySelector('link[rel="icon"][type="image/svg+xml"]')?.getAttribute('href'),
      favicon32: document.querySelector('link[rel="icon"][sizes="32x32"]')?.getAttribute('href'),
      appleTouch: document.querySelector('link[rel="apple-touch-icon"]')?.getAttribute('href'),
      ogImage: document.querySelector('meta[property="og:image"]')?.getAttribute('content'),
    }));

    expect(headLinks.faviconSvg).toBe('/favicon.svg');
    expect(headLinks.favicon32).toBe('/favicon-32.png');
    expect(headLinks.appleTouch).toBe('/apple-touch-icon.png');
    expect(headLinks.ogImage).toContain('/og-image.png');

    await browser.evaluate(() => new Promise((r) => setTimeout(r, 950)));
    await app.screenshot('qoidlab-navbar-hero-desktop');

    // Scroll to footer (twice so lazy sections finish expanding) to verify qoidlab-primary.svg
    await browser.evaluate(() => {
      window.scrollTo(0, document.body.scrollHeight);
    });
    await browser.evaluate(() => new Promise((r) => setTimeout(r, 500)));
    await browser.evaluate(() => {
      document.querySelector('footer')?.scrollIntoView({ behavior: 'instant' });
    });
    await browser.evaluate(() => new Promise((r) => setTimeout(r, 400)));
    await app.screenshot('qoidlab-footer-desktop');

    const renderedLogos = await browser.evaluate(() => {
      const navLogo = document.querySelector('nav img[src="/brand/qoidlab-dark.svg"]') as HTMLImageElement | null;
      const passLogo = document.querySelector('[data-testid="hero-developer-pass"] img[src="/brand/qoidlab-monochrome.svg"]') as HTMLImageElement | null;
      const footerLogo = document.querySelector('footer img[src="/brand/qoidlab-primary.svg"]') as HTMLImageElement | null;
      return {
        navLoaded: Boolean(navLogo && navLogo.complete && navLogo.naturalWidth > 0),
        passLoaded: Boolean(passLogo && passLogo.complete && passLogo.naturalWidth > 0),
        footerLoaded: Boolean(footerLogo && footerLogo.complete && footerLogo.naturalWidth > 0),
      };
    });

    expect(renderedLogos.navLoaded).toBe(true);
    expect(renderedLogos.passLoaded).toBe(true);
    expect(renderedLogos.footerLoaded).toBe(true);
  });

  test('renders QoidLab dark logo on case study bar and light logo on 404 surface', async ({ app, browser, screen }) => {
    await openApp(browser, app, { width: 1280, height: 800 }, 'en');

    await app.open('/projects/cashflow');
    await screen.getByRole('heading', { name: /Project CashFlow/i }).waitFor();
    const caseLogoOk = await browser.evaluate(() => {
      const img = document.querySelector('img[src="/brand/qoidlab-dark.svg"]') as HTMLImageElement | null;
      return Boolean(img && img.complete && img.naturalWidth > 0);
    });
    expect(caseLogoOk).toBe(true);

    await app.open('/this-route-does-not-exist');
    await screen.getByRole('heading', { name: /Page Not Found/i }).waitFor();
    await app.screenshot('qoidlab-404-light');
    const lightLogoOk = await browser.evaluate(() => {
      const img = document.querySelector('img[src="/brand/qoidlab-light.svg"]') as HTMLImageElement | null;
      return Boolean(img && img.complete && img.naturalWidth > 0);
    });
    expect(lightLogoOk).toBe(true);
  });

  test('switches every section on desktop to full professional Indonesian when clicking ID and restores EN', async ({ app, browser, screen }) => {
    await openApp(browser, app, { width: 1280, height: 800 }, 'en');
    await screen.getByTestId('hero-developer-pass').waitFor();

    // Click ID button in desktop navbar
    await screen.getByRole('button', { name: /Ganti bahasa ke Bahasa Indonesia/i }).tap();

    const htmlLang = await browser.evaluate(() => document.documentElement.lang);
    expect(htmlLang).toBe('id');

    // 1. Navbar + Hero + Developer Pass in ID
    await expect(screen.getByRole('button', { name: 'Beranda' })).toBeVisible();
    await expect(screen.getByRole('button', { name: 'Galeri' })).toBeVisible();
    await expect(screen.getByRole('link', { name: 'Mari Bicara' })).toBeVisible();
    await expect(screen.getByText(/Pengalaman Coding/i)).toBeVisible();
    await expect(screen.getByText(/Pengujian Otomatis/i)).toBeVisible();
    await expect(screen.getByText(/Kartu Rekayasa/i)).toBeVisible();
    await expect(screen.getByText(/TERBUKA UNTUK KERJA/i)).toBeVisible();
    await browser.evaluate(() => new Promise((r) => setTimeout(r, 950)));
    await app.screenshot('i18n-id-hero-desktop');

    // Flip Developer Pass in ID
    await screen.getByRole('button', { name: /Ringkasan HR/i }).tap();
    await screen.getByRole('button', { name: /Kartu ID/i }).waitFor();
    await expect(screen.getByRole('link', { name: /CashFlow AI — Demo Langsung/i })).toBeVisible();
    await expect(screen.getByRole('button', { name: /Salin Email/i })).toBeVisible();

    // 2. About Section in ID
    await browser.evaluate(() => document.getElementById('about')?.scrollIntoView({ behavior: 'instant' }));
    await screen.getByRole('heading', { name: /Tentang Saya/i }).waitFor();
    await expect(screen.getByText(/Siap Berinovasi/i)).toBeVisible();

    // 3. Journey Timeline Section in ID (entries + category badges)
    await browser.evaluate(() => document.getElementById('journey')?.scrollIntoView({ behavior: 'instant' }));
    await screen.getByRole('heading', { name: /Perjalanan Karier/i }).waitFor();
    await expect(screen.getByText(/Memulai Studi Teknik Informatika/i)).toBeVisible();
    await expect(screen.getByText(/Skripsi: FER dengan VGG16 & SE-Block/i)).toBeVisible();
    await app.screenshot('i18n-id-journey-desktop');

    // 4. Projects Section + Quick View Modal in ID
    await browser.evaluate(() => document.getElementById('projects')?.scrollIntoView({ behavior: 'instant' }));
    await screen.getByRole('heading', { name: /Proyek Unggulan/i }).waitFor();
    await expect(screen.getByRole('button', { name: 'Semua' })).toBeVisible();
    await expect(screen.getByRole('button', { name: 'Keuangan' })).toBeVisible();
    await expect(screen.getByRole('button', { name: 'Perjalanan' })).toBeVisible();
    await expect(screen.getByText(/Project CashFlow — Manajemen Keuangan Berbasis AI/i)).toBeVisible();
    await expect(screen.getByText(/PayrollPro — Sistem Manajemen HR, Absensi & Penggajian/i)).toBeVisible();
    await expect(screen.getByText(/SumenepBukuKerja — Direktori Jasa Lokal/i)).toBeVisible();
    await app.screenshot('i18n-id-projects-desktop');

    // 5. Tech Stack Section in ID
    await browser.evaluate(() => document.getElementById('skills')?.scrollIntoView({ behavior: 'instant' }));
    await screen.getByRole('heading', { name: /Keahlian & Alat/i }).waitFor();
    await expect(screen.getByRole('button', { name: 'Basis Data' })).toBeVisible();

    // 6. Gallery Section in ID
    await browser.evaluate(() => document.getElementById('gallery')?.scrollIntoView({ behavior: 'instant' }));
    await screen.getByRole('heading', { name: /Mengabadikan Momen/i }).waitFor();
    await expect(screen.getByRole('link', { name: /Selengkapnya di Instagram/i })).toBeVisible();

    // 7. GitHub Section in ID
    await browser.evaluate(() => document.getElementById('github')?.scrollIntoView({ behavior: 'instant' }));
    await screen.getByRole('heading', { name: /Aktivitas GitHub/i }).waitFor();

    // 8. Contact Section + Footer in ID
    await browser.evaluate(() => document.getElementById('contact')?.scrollIntoView({ behavior: 'instant' }));
    await screen.getByRole('heading', { name: /Hubungi Saya/i }).waitFor();
    await expect(screen.getByText('Telepon')).toBeVisible();
    await expect(screen.getByText('Lokasi')).toBeVisible();
    const contactText = await browser.evaluate(() => document.getElementById('contact')?.textContent || '');
    expect(contactText).toContain('Sumenep, Jawa Timur, Indonesia');
    await expect(screen.getByRole('button', { name: /Kirim Pesan/i })).toBeVisible();
    await app.screenshot('i18n-id-contact-footer-desktop');

    await browser.evaluate(() => document.querySelector('footer')?.scrollIntoView({ behavior: 'instant' }));
    await expect(screen.getByText(/Tema Aksen/i)).toBeVisible();
    await expect(screen.getByText(/Hak cipta dilindungi/i)).toBeVisible();

    // 9. Switch back to EN and verify restoration
    await browser.evaluate(() => window.scrollTo(0, 0));
    await screen.getByRole('button', { name: /Switch language to English/i }).tap();
    const restoredLang = await browser.evaluate(() => document.documentElement.lang);
    expect(restoredLang).toBe('en');
    await expect(screen.getByRole('button', { name: 'Home' })).toBeVisible();
    await expect(screen.getByText(/^Coding$/)).toBeVisible();
  });

  test('switches Case Study page and mobile drawer cleanly between ID and EN', async ({ app, browser, screen }) => {
    // Mobile 390px: verify QoidLab navbar logo + drawer language switch
    await openApp(browser, app, { width: 390, height: 844 }, 'en');
    await screen.getByTestId('hero-developer-pass').waitFor();
    await browser.evaluate(() => new Promise((r) => setTimeout(r, 950)));
    await app.screenshot('qoidlab-hero-mobile');

    await screen.getByRole('button', { name: /navigation menu/i }).tap();
    await screen.getByRole('button', { name: 'ID' }).tap();
    await expect(screen.getByText('Tema')).toBeVisible();
    await expect(screen.getByText('Bahasa')).toBeVisible();
    await expect(screen.getByRole('menuitem', { name: 'Beranda' })).toBeVisible();
    await expect(screen.getByRole('menuitem', { name: 'Galeri' })).toBeVisible();
    await app.screenshot('i18n-id-mobile-drawer');

    // Case Study page in Indonesian (persisted via localStorage)
    await browser.setViewport({ width: 1280, height: 800 });
    await app.open('/projects/cashflow');
    await screen.getByRole('heading', { name: /Project CashFlow — Manajemen Keuangan Berbasis AI/i }).waitFor();
    await expect(screen.getByRole('link', { name: /Kembali ke Portofolio/i })).toBeVisible();
    await expect(screen.getByRole('heading', { name: 'Ringkasan' })).toBeVisible();
    await expect(screen.getByRole('heading', { name: 'Hasil Utama' })).toBeVisible();
    await expect(screen.getByRole('heading', { name: 'Fitur Utama' })).toBeVisible();
    await expect(screen.getByRole('heading', { name: /Tantangan & Solusi/i })).toBeVisible();
    await app.screenshot('i18n-id-casestudy-desktop');

    // Toggle back to EN on Case Study page
    await screen.getByRole('button', { name: 'EN' }).tap();
    await expect(screen.getByRole('link', { name: /Back to Portfolio/i })).toBeVisible();
    await expect(screen.getByRole('heading', { name: 'Overview' })).toBeVisible();
  });
});
