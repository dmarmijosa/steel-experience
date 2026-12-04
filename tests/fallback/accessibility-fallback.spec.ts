import { expect, test } from '@playwright/test';
import {
  analyzePngBuffer,
  attachErrorListeners,
  getSteelState,
  seekTimeAndWait,
  waitForSteelApp,
} from '../helpers/steel-app.js';

test.describe('Fallback & Accessibility', () => {
  test('prefers-reduced-motion: reduce renders cleanly, disables marquee & scroll inertia', async ({
    page,
  }) => {
    const errors = attachErrorListeners(page);

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await waitForSteelApp(page);

    // S01 hero lockup should keep static transform (none) under reduced motion
    await seekTimeAndWait(page, 1.2);
    const lockupTransform = await page
      .locator('.hero-lockup')
      .evaluate((el) => getComputedStyle(el).transform);
    expect(lockupTransform).toBe('none');

    // S02 marquee should have static class & no CSS animation
    await seekTimeAndWait(page, 3.3);
    const s02Marquee = page.locator('steel-spec-band .marquee-track');
    await expect(s02Marquee).toHaveClass(/marquee-track--static/);
    const s02Anim = await s02Marquee.evaluate((el) => getComputedStyle(el).animationName);
    expect(s02Anim).toBe('none');

    // S03 marquee should also be static
    await seekTimeAndWait(page, 5.1);
    const s03Marquee = page.locator('steel-disciplines-kpi .marquee-track');
    await expect(s03Marquee).toHaveClass(/marquee-track--static/);

    // Navigation jump under reduced motion should jump immediately without smooth-scroll delay
    await page.locator('header.top-nav nav.nav-links button', { hasText: 'Obras' }).click();
    const afterJump = await getSteelState(page);
    expect(['S05', 'S06']).toContain(afterJump.activeScene);

    // Visit remaining scenes to confirm zero runtime errors
    for (const t of [15.2, 17.8, 21.5]) {
      await seekTimeAndWait(page, t);
    }

    errors.assertClean();
  });

  test('WebGL-disabled simulation activates fallback UI cleanly across all scenes without uncaught errors', async ({
    page,
  }) => {
    const errors = attachErrorListeners(page);

    await page.addInitScript(() => {
      const originalGetContext = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (
        this: HTMLCanvasElement,
        contextId: string,
        options?: unknown,
      ) {
        if (
          contextId === 'webgl' ||
          contextId === 'webgl2' ||
          contextId === 'experimental-webgl'
        ) {
          return null;
        }
        return originalGetContext.call(this, contextId as '2d', options as CanvasRenderingContext2DSettings);
      } as typeof HTMLCanvasElement.prototype.getContext;
    });

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await waitForSteelApp(page);

    // Stage must switch to fallback mode and not mount the WebGL canvas
    await expect(page.locator('.stage-host')).toHaveAttribute('data-fallback', 'true');
    await expect(page.locator('.stage-fallback')).toBeVisible();
    await expect(page.locator('.stage-canvas')).toHaveCount(0);

    // S01 fallback I-beam cube should be rendered in hero lockup
    await expect(page.locator('.hero-ibeam-cube')).toBeVisible();

    // S04 fallback portal
    await seekTimeAndWait(page, 7.4);
    await expect(page.locator('.fallback-portal')).toBeVisible();

    // S06 fallback tower + telemetry HUD
    await seekTimeAndWait(page, 12.1);
    await expect(page.locator('.fallback-tower')).toBeVisible();
    await expect(page.locator('.telemetry-right')).toBeVisible();

    // S07 fallback room badges (fallback coordinates when no WebGL projection)
    await seekTimeAndWait(page, 15.2);
    await expect(page.locator('.room-badge')).toHaveCount(4);
    await expect(page.locator('.cutaway-card')).toBeVisible();

    // S08 fallback wheel loader SVG
    await seekTimeAndWait(page, 17.8);
    await expect(page.locator('.loader-fallback')).toBeVisible();

    // S09 fallback truck SVG + non-blank viewport
    await seekTimeAndWait(page, 21.5);
    await expect(page.locator('.outro-truck-fallback')).toBeVisible();
    const fallbackShot = await page.screenshot({ fullPage: false });
    const metrics = analyzePngBuffer(fallbackShot);
    expect(metrics.uniqueSampledColors).toBeGreaterThan(4);

    // Interactive Quote Modal remains 100% functional without WebGL
    await page.locator('header.top-nav button.nav-cta').click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();

    // Allow optional 404 for not-yet-generated fallback video asset while asserting zero JS/page errors
    errors.assertClean({ ignoreMissingFallbackMedia: true });
  });
});
