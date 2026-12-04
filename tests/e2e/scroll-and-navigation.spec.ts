import { expect, test } from '@playwright/test';
import {
  attachErrorListeners,
  getSteelState,
  seekProgressAndWait,
  seekTimeAndWait,
  waitForSteelApp,
} from '../helpers/steel-app.js';

test.describe('E2E: Scroll Choreography, Navigation & Interactive Flows', () => {
  test('loads cleanly with zero console/page errors and initializes S01 WebGL stage', async ({
    page,
  }) => {
    const errors = attachErrorListeners(page);

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await waitForSteelApp(page);

    const initialState = await getSteelState(page);
    expect(initialState.activeScene).toBe('S01');
    expect(initialState.progress).toBeCloseTo(0, 2);
    expect(initialState.showMiniLogo).toBe(false);

    await expect(page.locator('.steel-app')).toHaveAttribute('data-scene', 'S01');
    await expect(page.locator('.stage-canvas')).toBeVisible();
    await expect(page.locator('.hero-subtitle')).toContainText('GRUPO CONSTRUCTOR');
    await expect(page.locator('.scroll-cue')).toContainText('DESLIZA PARA LEVANTAR LA I');

    errors.assertClean();
  });

  test('supports deterministic bidirectional scroll progression from S01 to S09 and back to S01', async ({
    page,
  }) => {
    const errors = attachErrorListeners(page);

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await waitForSteelApp(page);

    const checkpoints: Array<{ progress: number; expectedScene: string }> = [
      { progress: 0.02, expectedScene: 'S01' },
      { progress: 0.17, expectedScene: 'S02' },
      { progress: 0.29, expectedScene: 'S03' },
      { progress: 0.39, expectedScene: 'S04' },
      { progress: 0.48, expectedScene: 'S05' },
      { progress: 0.61, expectedScene: 'S06' },
      { progress: 0.77, expectedScene: 'S07' },
      { progress: 0.9, expectedScene: 'S08' },
      { progress: 0.99, expectedScene: 'S09' },
    ];

    // Forward pass: S01 -> S09
    for (const cp of checkpoints) {
      const state = await seekProgressAndWait(page, cp.progress);
      expect(state.activeScene).toBe(cp.expectedScene);
      expect(state.progress).toBeCloseTo(cp.progress, 2);
      await expect(page.locator('.steel-app')).toHaveAttribute('data-scene', cp.expectedScene);
    }

    // Verify mini-logo is visible at S09
    const endState = await getSteelState(page);
    expect(endState.showMiniLogo).toBe(true);
    await expect(page.locator('.brand-mark')).toHaveClass(/brand-mark--visible/);

    // Reverse pass: S09 -> S01
    for (const cp of [...checkpoints].reverse()) {
      const state = await seekProgressAndWait(page, cp.progress);
      expect(state.activeScene).toBe(cp.expectedScene);
      expect(state.progress).toBeCloseTo(cp.progress, 2);
    }

    // Native window scroll also updates timeline state
    const maxScroll = await page.evaluate(
      () => document.documentElement.scrollHeight - window.innerHeight,
    );
    expect(maxScroll).toBeGreaterThan(2000);

    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'auto' }), Math.round(maxScroll * 0.6));
    await expect
      .poll(async () => (await getSteelState(page)).activeScene, { timeout: 5_000 })
      .toBe('S06');

    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'auto' }));
    await expect
      .poll(async () => (await getSteelState(page)).activeScene, { timeout: 5_000 })
      .toBe('S01');

    errors.assertClean();
  });

  test('top-nav anchor jumps navigate cleanly to Obras, Maquinaria, Planta, Contacto, and top', async ({
    page,
  }) => {
    const errors = attachErrorListeners(page);

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await waitForSteelApp(page);

    const navTargets: Array<{ label: string; expectedScenes: string[] }> = [
      { label: 'Obras', expectedScenes: ['S05', 'S06'] },
      { label: 'Planta', expectedScenes: ['S07'] },
      { label: 'Maquinaria', expectedScenes: ['S08'] },
      { label: 'Contacto', expectedScenes: ['S09'] },
    ];

    for (const target of navTargets) {
      await page.locator('header.top-nav nav.nav-links button', { hasText: target.label }).click();
      await expect
        .poll(
          async () => target.expectedScenes.includes((await getSteelState(page)).activeScene),
          { timeout: 6_000 },
        )
        .toBe(true);
    }

    // Click brand mini-logo to return to top (S01)
    await expect(page.locator('.brand-mark')).toHaveClass(/brand-mark--visible/);
    await page.locator('.brand-mark').click();
    await expect
      .poll(async () => (await getSteelState(page)).activeScene, { timeout: 6_000 })
      .toBe('S01');

    errors.assertClean();
  });

  test('S07 "Sacar la planta" CTA triggers Floor 09 extraction and displays room badges', async ({
    page,
  }) => {
    const errors = attachErrorListeners(page);

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await waitForSteelApp(page);

    // Seek to S07 pre-extraction moment where CTA is visible
    const preState = await seekTimeAndWait(page, 13.4);
    expect(preState.activeScene).toBe('S07');

    const extractBtn = page.locator('button.extract-cta');
    await expect(extractBtn).toBeVisible();
    await expect(extractBtn).toContainText('Sacar la planta');

    await extractBtn.click();

    // Wait for smooth scroll extraction to reach extracted state
    await expect
      .poll(async () => (await getSteelState(page)).telemetry.floorplan.extracted, {
        timeout: 6_000,
      })
      .toBeGreaterThan(0.5);

    // Bottom-left frosted cutaway card should be visible
    const cutawayCard = page.locator('.cutaway-card');
    await expect(cutawayCard).toBeVisible();
    await expect(cutawayCard).toContainText('Del forjado a la llave');
    await expect(cutawayCard).toContainText('SEMANA DE OBRA');

    // Seek slightly deeper into S07 so all room badges are at full opacity
    await seekTimeAndWait(page, 15.2);

    const badges = page.locator('.room-badge');
    await expect(badges).toHaveCount(4);
    await expect(page.locator('.room-badges')).toContainText('Salón 49 m²');
    await expect(page.locator('.room-badges')).toContainText('Dormitorio 21 m²');
    await expect(page.locator('.room-badges')).toContainText('Cocina abierta');
    await expect(page.locator('.room-badges')).toContainText('Terraza 22 m²');

    errors.assertClean();
  });

  test('"Pide presupuesto" modal opens, validates inputs, submits confirmation, and closes via button & Escape', async ({
    page,
  }) => {
    const errors = attachErrorListeners(page);

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await waitForSteelApp(page);

    const openCta = page.locator('header.top-nav button.nav-cta');
    await expect(openCta).toBeVisible();
    await openCta.click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('#quote-modal-title')).toHaveText('Pide presupuesto');

    // Submit empty form -> expect validation errors
    await dialog.locator('button[type="submit"]').click();
    await expect(dialog.locator('.field-error[role="alert"]')).toHaveCount(3);
    await expect(dialog.locator('input[name="name"]')).toHaveAttribute('aria-invalid', 'true');
    await expect(dialog.locator('input[name="email"]')).toHaveAttribute('aria-invalid', 'true');
    await expect(dialog.locator('textarea[name="message"]')).toHaveAttribute('aria-invalid', 'true');

    // Fill invalid email -> expect email validation error
    await dialog.locator('input[name="name"]').fill('Carlos Mendoza');
    await dialog.locator('input[name="company"]').fill('Promociones Costa S.L.');
    await dialog.locator('input[name="email"]').fill('not-an-email');
    await dialog.locator('input[name="phone"]').fill('+34 600 123 456');
    await dialog.locator('select[name="scope"]').selectOption('llave-en-mano');
    await dialog
      .locator('textarea[name="message"]')
      .fill('Edificio residencial de 15 plantas en Estepona, estructura de acero S355.');
    await dialog.locator('button[type="submit"]').click();
    await expect(dialog.locator('.field-error[role="alert"]')).toHaveCount(1);

    // Fix email and submit -> expect confirmation state
    await dialog.locator('input[name="email"]').fill('carlos@promocionescosta.es');
    await dialog.locator('button[type="submit"]').click();

    const successPanel = dialog.locator('.modal-success');
    await expect(successPanel).toBeVisible();
    await expect(successPanel).toContainText('Solicitud registrada');
    await expect(successPanel.locator('.success-ref')).toHaveText(/^REF: NVL-\d{4}$/);

    // Close via confirmation button
    await successPanel.getByRole('button', { name: 'Volver a la experiencia' }).click();
    await expect(dialog).toBeHidden();

    // Re-open and verify Escape key closes cleanly
    await openCta.click();
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();

    errors.assertClean();
  });
});
