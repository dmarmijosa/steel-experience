import path from 'node:path';
import { expect, test } from '@playwright/test';
import {
  analyzePngBuffer,
  attachErrorListeners,
  boxesOverlap,
  ensureDir,
  saveArtifactCopy,
  seekTimeAndWait,
  waitForSteelApp,
} from '../helpers/steel-app.js';

interface SceneVisualCase {
  id: 'S01' | 'S02' | 'S03' | 'S04' | 'S05' | 'S06' | 'S07' | 'S08' | 'S09';
  slug: string;
  time: number;
  overlaySelector: string;
  expectedText?: string;
  artifactFilename?: string;
  checkCanvasNotBlank: boolean;
}

const DESKTOP_SCENES: readonly SceneVisualCase[] = [
  {
    id: 'S01',
    slug: 's01-hero',
    time: 0.4,
    overlaySelector: '.hero-lockup',
    expectedText: 'GRUPO CONSTRUCTOR',
    artifactFilename: 's01-hero-1920x1080.png',
    checkCanvasNotBlank: true,
  },
  {
    id: 'S02',
    slug: 's02-steel-spec',
    time: 3.3,
    overlaySelector: '.spec-band',
    expectedText: 'NIVEL 300',
    artifactFilename: 's02-steel-spec-1920x1080.png',
    checkCanvasNotBlank: true,
  },
  {
    id: 'S03',
    slug: 's03-disciplines',
    time: 5.0,
    overlaySelector: '.sub-beat--disciplines',
    expectedText: 'Tres oficios. Un solo equipo.',
    checkCanvasNotBlank: true,
  },
  {
    id: 'S03',
    slug: 's03-kpis',
    time: 6.1,
    overlaySelector: '.sub-beat--kpis',
    expectedText: 'grúas torre en obra',
    checkCanvasNotBlank: true,
  },
  {
    id: 'S04',
    slug: 's04-highway-portal',
    time: 7.4,
    overlaySelector: 'header.top-nav',
    expectedText: 'Pide presupuesto',
    checkCanvasNotBlank: true,
  },
  {
    id: 'S05',
    slug: 's05-coastal-boulevard',
    time: 9.4,
    overlaySelector: '.editorial-left',
    expectedText: 'RESIDENCIAL LAS ADELFAS',
    checkCanvasNotBlank: true,
  },
  {
    id: 'S06',
    slug: 's06-tower-telemetry',
    time: 12.1,
    overlaySelector: '.telemetry-right',
    expectedText: 'DÍA',
    artifactFilename: 's06-tower-telemetry-1920x1080.png',
    checkCanvasNotBlank: true,
  },
  {
    id: 'S07',
    slug: 's07-nivel09-cutaway',
    time: 15.2,
    overlaySelector: '.cutaway-card',
    expectedText: 'Del forjado a la llave',
    artifactFilename: 's07-nivel09-cutaway-1920x1080.png',
    checkCanvasNotBlank: true,
  },
  {
    id: 'S08',
    slug: 's08-machinery-editorial',
    time: 17.8,
    overlaySelector: '.heavy-headline',
    expectedText: 'TRABAJO',
    checkCanvasNotBlank: false, // S08 full-bleed editorial split covers canvas
  },
  {
    id: 'S09',
    slug: 's09-fleet-outro',
    time: 21.5,
    overlaySelector: '.outro-headline',
    expectedText: 'FLOTA PROPIA.',
    artifactFilename: 's09-fleet-outro-1920x1080.png',
    checkCanvasNotBlank: true,
  },
];

const MOBILE_SCENES: readonly SceneVisualCase[] = [
  DESKTOP_SCENES[0], // S01
  DESKTOP_SCENES[1], // S02
  DESKTOP_SCENES[6], // S06
  DESKTOP_SCENES[7], // S07
  DESKTOP_SCENES[8], // S08
  DESKTOP_SCENES[9], // S09
];

test.describe('Visual: Deterministic Scene Captures (Desktop 1920×1080)', () => {
  test.use({ viewport: { width: 1920, height: 1080 } });

  test('renders all 9 scenes (S01–S09) with non-blank WebGL frames and non-overlapping HUDs', async ({
    page,
  }) => {
    const errors = attachErrorListeners(page);
    const outDir = path.resolve(process.cwd(), 'test-results/visual-desktop');
    ensureDir(outDir);

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await waitForSteelApp(page);

    const navBox = await page.locator('header.top-nav').boundingBox();
    expect(navBox).not.toBeNull();

    for (const scene of DESKTOP_SCENES) {
      const state = await seekTimeAndWait(page, scene.time);
      expect(state.activeScene, `Expected ${scene.id} at t=${scene.time}s`).toBe(scene.id);

      const overlay = page.locator(scene.overlaySelector).first();
      await expect(overlay, `Overlay ${scene.overlaySelector} in ${scene.slug}`).toBeVisible();
      if (scene.expectedText) {
        await expect(overlay).toContainText(scene.expectedText);
      }

      // Check HUD does not overlap top navigation bar (except when overlaySelector IS top-nav)
      if (scene.overlaySelector !== 'header.top-nav' && navBox) {
        const overlayBox = await overlay.boundingBox();
        expect(overlayBox, `Bounding box for ${scene.overlaySelector}`).not.toBeNull();
        if (overlayBox) {
          expect(
            boxesOverlap(navBox, overlayBox),
            `Top nav overlaps ${scene.overlaySelector} in ${scene.slug}`,
          ).toBe(false);
        }
      }

      // Scene-specific non-overlap checks
      if (scene.id === 'S06') {
        const leftBox = await page.locator('.editorial-left').boundingBox();
        const rightBox = await page.locator('.telemetry-right').boundingBox();
        expect(leftBox && rightBox).toBeTruthy();
        if (leftBox && rightBox) {
          expect(
            boxesOverlap(leftBox, rightBox),
            'S06 editorial-left overlaps telemetry-right',
          ).toBe(false);
        }
      }

      // Verify full-window screenshot renders non-blank pixels
      const fullShot = await page.screenshot({
        path: path.join(outDir, `${scene.slug}.png`),
        fullPage: false,
      });
      const fullMetrics = analyzePngBuffer(fullShot);
      expect(fullMetrics.width).toBe(1920);
      expect(fullMetrics.height).toBe(1080);
      expect(
        fullMetrics.uniqueSampledColors,
        `Full frame too uniform in ${scene.slug}`,
      ).toBeGreaterThan(4);
      expect(
        fullMetrics.luminanceStdDev,
        `Full frame luminance variance too low in ${scene.slug}`,
      ).toBeGreaterThan(2);

      // Verify WebGL canvas itself renders non-blank pixels when visible
      if (scene.checkCanvasNotBlank) {
        const canvas = page.locator('.stage-canvas');
        await expect(canvas).toBeVisible();
        const canvasShot = await canvas.screenshot();
        const canvasMetrics = analyzePngBuffer(canvasShot);
        expect(
          canvasMetrics.uniqueSampledColors,
          `WebGL canvas appears blank/solid in ${scene.slug}`,
        ).toBeGreaterThan(3);
      }

      if (scene.artifactFilename) {
        saveArtifactCopy(fullShot, scene.artifactFilename);
      }
    }

    errors.assertClean();
  });
});

test.describe('Visual: Responsive Mobile Captures (390×844)', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('renders key scenes cleanly on mobile without horizontal overflow or blank frames', async ({
    page,
  }) => {
    const errors = attachErrorListeners(page);
    const outDir = path.resolve(process.cwd(), 'test-results/visual-mobile');
    ensureDir(outDir);

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await waitForSteelApp(page);

    for (const scene of MOBILE_SCENES) {
      const state = await seekTimeAndWait(page, scene.time);
      expect(state.activeScene).toBe(scene.id);

      const overlay = page.locator(scene.overlaySelector).first();
      await expect(overlay, `Mobile overlay ${scene.overlaySelector} in ${scene.slug}`).toBeVisible();

      const hasHorizontalOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      );
      expect(hasHorizontalOverflow, `Horizontal overflow in mobile ${scene.slug}`).toBe(false);

      const mobileShot = await page.screenshot({
        path: path.join(outDir, `${scene.slug}-mobile.png`),
        fullPage: false,
      });
      const metrics = analyzePngBuffer(mobileShot);
      expect(metrics.width).toBe(390);
      expect(metrics.height).toBe(844);
      expect(
        metrics.uniqueSampledColors,
        `Mobile frame too uniform in ${scene.slug}`,
      ).toBeGreaterThan(4);
    }

    errors.assertClean();
  });
});
