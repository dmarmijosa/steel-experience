import { expect, test, type Page } from '@playwright/test';

interface SteelAppWindow {
  __steelApp?: {
    seekProgress(progress: number): unknown;
    getLocale(): 'es' | 'en';
    setLocale(locale: 'es' | 'en'): void;
  };
}

async function waitForSteelApp(page: Page): Promise<void> {
  await page.waitForFunction(() => Boolean((window as unknown as SteelAppWindow).__steelApp), {
    timeout: 15_000,
  });
}

async function seekAndFlush(page: Page, progress: number): Promise<void> {
  await page.evaluate((p) => {
    (window as unknown as SteelAppWindow).__steelApp?.seekProgress(p);
  }, progress);
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      }),
  );
}

test.describe('Dynamic i18n (ES / EN)', () => {
  test('defaults to Spanish, switches dynamically to English across all scenes & modal, and restores Spanish', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    await page.goto('/');
    await waitForSteelApp(page);

    // 1. Default Spanish (es)
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await expect(page).toHaveTitle(/Grupo Constructor/);
    expect(
      await page.evaluate(() => (window as unknown as SteelAppWindow).__steelApp?.getLocale()),
    ).toBe('es');

    await expect(page.locator('.hero-letter--left')).toHaveText('N');
    await expect(page.locator('.hero-letter--right')).toHaveText('VEL');
    await expect(page.locator('.hero-subtitle')).toHaveText('GRUPO CONSTRUCTOR');
    await expect(page.locator('.scroll-cue')).toContainText('DESLIZA PARA LEVANTAR LA I');
    await expect(page.locator('.nav-cta')).toContainText('Pide presupuesto');

    // 2. Switch to English (en)
    await page.getByTestId('lang-en').click();

    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page).toHaveTitle(/Construction Group/);
    expect(
      await page.evaluate(() => (window as unknown as SteelAppWindow).__steelApp?.getLocale()),
    ).toBe('en');
    expect(await page.evaluate(() => window.localStorage.getItem('steel-locale'))).toBe('en');

    // S01 Hero
    await expect(page.locator('.hero-letter--left')).toHaveText('N');
    await expect(page.locator('.hero-letter--right')).toHaveText('VEL');
    await expect(page.locator('.hero-subtitle')).toHaveText('CONSTRUCTION GROUP');
    await expect(page.locator('.hero-blurb')).toContainText('Residential buildings and civil works');
    await expect(page.locator('.scroll-cue')).toContainText('SCROLL TO RAISE THE I');
    await expect(page.locator('.nav-links')).toContainText('Projects');
    await expect(page.locator('.nav-links')).toContainText('Machinery');
    await expect(page.locator('.nav-links')).toContainText('Floorplan');
    await expect(page.locator('.nav-links')).toContainText('Contact');
    await expect(page.locator('.nav-cta')).toContainText('Request a quote');

    // Desktop zero horizontal overflow
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);

    // S02 Steel Spec Band
    await seekAndFlush(page, 0.16);
    await expect(page.locator('.spec-band')).toContainText('STRUCTURAL STEEL');
    await expect(page.locator('.spec-band')).toContainText('View projects');
    await expect(page.locator('.spec-band')).toContainText('Concrete plant');

    // S03a Disciplines
    await seekAndFlush(page, 0.26);
    await expect(page.locator('.disciplines-title')).toHaveText('Three trades. One single team.');
    await expect(page.locator('.discipline-cards')).toContainText('Concrete');
    await expect(page.locator('.discipline-cards')).toContainText('Steel');
    await expect(page.locator('.discipline-cards')).toContainText('Civil works');

    // S03b KPIs
    await seekAndFlush(page, 0.315);
    await expect(page.locator('.kpi-row')).toContainText('tower cranes on site');
    await expect(page.locator('.kpi-row')).toContainText('homes under construction');
    await expect(page.locator('.kpi-row')).toContainText('lost-time incidents');
    await expect(page.locator('.kpi-cta')).toContainText('Talk to engineering');

    // S06 Tower Telemetry
    await seekAndFlush(page, 0.6);
    await expect(page.locator('.editorial-heading')).toHaveText(
      'From an empty plot to a 15-story tower.',
    );
    await expect(page.locator('.day-label')).toHaveText('DAY');
    await expect(page.locator('.milestone-list')).toContainText('Foundation');
    await expect(page.locator('.milestone-list')).toContainText('Structure');
    await expect(page.locator('.milestone-list')).toContainText('Envelope');
    await expect(page.locator('.milestone-list')).toContainText('Key handover');
    await expect(page.locator('.milestone-list')).toContainText('day 50');

    // S07 Pre-extraction
    await seekAndFlush(page, 0.715);
    await expect(page.locator('.hud-eyebrow')).toHaveText('LEVEL 09');
    await expect(page.locator('.extract-cta')).toContainText('Extract floorplan');

    // S07 Cutaway + 3D Room Badges
    await seekAndFlush(page, 0.81);
    await expect(page.locator('.card-eyebrow')).toHaveText('LEVEL 09');
    await expect(page.locator('.card-title')).toHaveText('From slab to turnkey');
    await expect(page.locator('.week-label')).toHaveText('BUILD WEEK');
    await expect(page.locator('.phase-dots')).toContainText('Flooring');
    await expect(page.locator('.phase-dots')).toContainText('Partitions');
    await expect(page.locator('.phase-dots')).toContainText('Furnishings');
    await expect(page.locator('.room-badges')).toContainText('Living Room 49 m²');
    await expect(page.locator('.room-badges')).toContainText('Bedroom 21 m²');
    await expect(page.locator('.room-badges')).toContainText('Open Kitchen');
    await expect(page.locator('.room-badges')).toContainText('Terrace 22 m²');

    // S08 Machinery Editorial
    await seekAndFlush(page, 0.895);
    await expect(page.locator('.eyebrow-dark')).toHaveText('BUILT FOR');
    await expect(page.locator('.heavy-headline__red')).toHaveText('HEAVY');
    await expect(page.locator('.heavy-headline__steel')).toHaveText('WORK.');
    await expect(page.locator('.inset-code')).toHaveText('NIVEL WHEEL LOADER · 24T');

    // S09 Fleet Outro
    await seekAndFlush(page, 0.985);
    await expect(page.locator('.outro-headline__steel')).toHaveText('OWN FLEET.');
    await expect(page.locator('.outro-headline__red')).toHaveText('OWN EQUIPMENT.');
    await expect(page.locator('.outro-footer')).toContainText('Back to top');
    await expect(page.locator('.outro-footer')).toContainText('Request a quote');

    // Quote Modal in English
    await page.locator('.nav-cta').click();
    await expect(page.locator('#quote-modal-title')).toHaveText('Request a quote');
    await expect(page.locator('.modal-form')).toContainText('Full name *');
    await page.locator('.modal-form button[type="submit"]').click();
    await expect(page.locator('.modal-form')).toContainText('Please enter your full name.');
    await expect(page.locator('.modal-form')).toContainText('Please enter a valid email address.');
    await page.locator('.modal-close').click();
    await expect(page.locator('#quote-modal-title')).toBeHidden();

    // 3. Switch back to Spanish (es)
    await page.getByTestId('lang-es').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await expect(page).toHaveTitle(/Grupo Constructor/);
    await expect(page.locator('.outro-headline__steel')).toHaveText('FLOTA PROPIA.');
    await expect(page.locator('.nav-cta')).toContainText('Pide presupuesto');

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('renders language switcher cleanly on mobile 390x844 with zero horizontal overflow', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await waitForSteelApp(page);

    const enBtn = page.getByTestId('lang-en');
    await expect(enBtn).toBeVisible();
    await enBtn.click();

    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('.hero-subtitle')).toHaveText('CONSTRUCTION GROUP');
    await expect(page.locator('.nav-cta')).toContainText('Request a quote');

    const hasNoOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    );
    expect(hasNoOverflow).toBe(true);
    expect(consoleErrors).toEqual([]);
  });
});
