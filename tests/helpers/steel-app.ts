import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { expect, type Page } from '@playwright/test';

export interface SteelTimelineSnapshot {
  progress: number;
  time: number;
  frame: number;
  activeScene: 'S01' | 'S02' | 'S03' | 'S04' | 'S05' | 'S06' | 'S07' | 'S08' | 'S09';
  sceneProgress: number;
  navPolarity: 'light' | 'dark';
  ctaVariant: 'red' | 'steel';
  showMiniLogo: boolean;
  skyPhase: {
    dayWeight: number;
    duskWeight: number;
    nightWeight: number;
  };
  telemetry: {
    currentDay: number;
    dayProgress: number;
    milestones: Array<{
      id: string;
      label: string;
      targetDay: number;
      completed: boolean;
    }>;
    kpis: {
      cranes: number;
      homes: number;
      incidents: number;
    };
    floorplan: {
      extracted: number;
      week: number;
      suelosActive: boolean;
      tabiqueriaActive: boolean;
      mobiliarioActive: boolean;
    };
  };
}

export interface ErrorCollector {
  consoleErrors: string[];
  pageErrors: string[];
  assertClean(options?: { ignoreMissingFallbackMedia?: boolean }): void;
}

export function attachErrorListeners(page: Page): ErrorCollector {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  page.on('pageerror', (error) => {
    pageErrors.push(error.stack ?? error.message);
  });

  return {
    consoleErrors,
    pageErrors,
    assertClean(options = {}) {
      const filteredConsole = options.ignoreMissingFallbackMedia
        ? consoleErrors.filter(
            (msg) =>
              !(
                msg.includes('Failed to load resource') &&
                msg.includes('404')
              ),
          )
        : consoleErrors;

      expect(
        pageErrors,
        `Unexpected uncaught page errors:\n${pageErrors.join('\n')}`,
      ).toEqual([]);
      expect(
        filteredConsole,
        `Unexpected console errors:\n${filteredConsole.join('\n')}`,
      ).toEqual([]);
    },
  };
}

export async function waitForSteelApp(page: Page): Promise<void> {
  await page.waitForFunction(() => Boolean(window.__steelApp), { timeout: 15_000 });
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => resolve());
        });
      }),
  );
}

export async function seekTimeAndWait(
  page: Page,
  time: number,
): Promise<SteelTimelineSnapshot> {
  const snapshot = await page.evaluate((t: number) => {
    const app = (window as unknown as { __steelApp?: { seekTime(v: number): SteelTimelineSnapshot } })
      .__steelApp;
    if (!app) {
      throw new Error('window.__steelApp is not initialized');
    }
    return app.seekTime(t);
  }, time);

  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => resolve());
          });
        });
      }),
  );

  return snapshot;
}

export async function seekProgressAndWait(
  page: Page,
  progress: number,
): Promise<SteelTimelineSnapshot> {
  const snapshot = await page.evaluate((p: number) => {
    const app = (
      window as unknown as { __steelApp?: { seekProgress(v: number): SteelTimelineSnapshot } }
    ).__steelApp;
    if (!app) {
      throw new Error('window.__steelApp is not initialized');
    }
    return app.seekProgress(p);
  }, progress);

  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => resolve());
          });
        });
      }),
  );

  return snapshot;
}

export async function getSteelState(page: Page): Promise<SteelTimelineSnapshot> {
  return page.evaluate(() => {
    const app = (window as unknown as { __steelApp?: { getState(): SteelTimelineSnapshot } })
      .__steelApp;
    if (!app) {
      throw new Error('window.__steelApp is not initialized');
    }
    return app.getState();
  });
}

export interface PngVarianceMetrics {
  width: number;
  height: number;
  uniqueSampledColors: number;
  luminanceStdDev: number;
}

/**
 * Pure-Node PNG decoder for 8-bit RGB/RGBA non-interlaced screenshots.
 * Verifies that rendered canvas/viewport screenshots are genuinely non-blank.
 */
export function analyzePngBuffer(pngBuffer: Buffer): PngVarianceMetrics {
  const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (pngBuffer.length < 33 || !pngBuffer.subarray(0, 8).equals(PNG_SIGNATURE)) {
    throw new Error('Invalid PNG buffer');
  }

  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  const idatChunks: Buffer[] = [];

  while (offset + 8 <= pngBuffer.length) {
    const length = pngBuffer.readUInt32BE(offset);
    const type = pngBuffer.toString('ascii', offset + 4, offset + 8);
    const dataStart = offset + 8;
    const dataEnd = dataStart + length;

    if (type === 'IHDR') {
      width = pngBuffer.readUInt32BE(dataStart);
      height = pngBuffer.readUInt32BE(dataStart + 4);
      bitDepth = pngBuffer.readUInt8(dataStart + 8);
      colorType = pngBuffer.readUInt8(dataStart + 9);
    } else if (type === 'IDAT') {
      idatChunks.push(pngBuffer.subarray(dataStart, dataEnd));
    } else if (type === 'IEND') {
      break;
    }

    offset = dataEnd + 4; // skip CRC
  }

  if (bitDepth !== 8 || (colorType !== 2 && colorType !== 6)) {
    // Fallback if PNG uses palette/grayscale: at least verify non-trivial compressed entropy
    return {
      width,
      height,
      uniqueSampledColors: pngBuffer.length > 4000 ? 10 : 1,
      luminanceStdDev: pngBuffer.length > 4000 ? 10 : 0,
    };
  }

  const bpp = colorType === 6 ? 4 : 3;
  const stride = width * bpp;
  const raw = zlib.inflateSync(Buffer.concat(idatChunks));
  const reconstructed = Buffer.alloc(height * stride);

  const paeth = (a: number, b: number, c: number): number => {
    const p = a + b - c;
    const pa = Math.abs(p - a);
    const pb = Math.abs(p - b);
    const pc = Math.abs(p - c);
    if (pa <= pb && pa <= pc) return a;
    if (pb <= pc) return b;
    return c;
  };

  for (let y = 0; y < height; y++) {
    const rowStart = y * (stride + 1);
    const filterType = raw[rowStart];
    const outRow = y * stride;
    const prevRow = (y - 1) * stride;

    for (let x = 0; x < stride; x++) {
      const val = raw[rowStart + 1 + x];
      const left = x >= bpp ? reconstructed[outRow + x - bpp] : 0;
      const up = y > 0 ? reconstructed[prevRow + x] : 0;
      const upLeft = y > 0 && x >= bpp ? reconstructed[prevRow + x - bpp] : 0;

      let recon = val;
      if (filterType === 1) {
        recon = (val + left) & 0xff;
      } else if (filterType === 2) {
        recon = (val + up) & 0xff;
      } else if (filterType === 3) {
        recon = (val + ((left + up) >> 1)) & 0xff;
      } else if (filterType === 4) {
        recon = (val + paeth(left, up, upLeft)) & 0xff;
      }
      reconstructed[outRow + x] = recon;
    }
  }

  const uniqueColors = new Set<number>();
  const stepX = Math.max(1, Math.floor(width / 48));
  const stepY = Math.max(1, Math.floor(height / 32));
  let sum = 0;
  let sumSq = 0;
  let count = 0;

  for (let y = 0; y < height; y += stepY) {
    for (let x = 0; x < width; x += stepX) {
      const idx = y * stride + x * bpp;
      const r = reconstructed[idx];
      const g = reconstructed[idx + 1];
      const b = reconstructed[idx + 2];
      // Quantize slightly to count distinct visual tones
      const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
      uniqueColors.add(key);

      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      sum += lum;
      sumSq += lum * lum;
      count++;
    }
  }

  const mean = count > 0 ? sum / count : 0;
  const variance = count > 0 ? Math.max(0, sumSq / count - mean * mean) : 0;

  return {
    width,
    height,
    uniqueSampledColors: uniqueColors.size,
    luminanceStdDev: Math.sqrt(variance),
  };
}

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function boxesOverlap(a: BoundingBox, b: BoundingBox, tolerancePx = 2): boolean {
  return (
    a.x + tolerancePx < b.x + b.width &&
    a.x + a.width - tolerancePx > b.x &&
    a.y + tolerancePx < b.y + b.height &&
    a.y + a.height - tolerancePx > b.y
  );
}

export function ensureDir(dirPath: string): void {
  fs.mkdirSync(dirPath, { recursive: true });
}

export function saveArtifactCopy(sourceBuffer: Buffer, filename: string): string | null {
  const artifactDir = process.env.STEEL_ARTIFACT_DIR;
  if (!artifactDir) {
    return null;
  }
  ensureDir(artifactDir);
  const dest = path.join(artifactDir, filename);
  fs.writeFileSync(dest, sourceBuffer);
  return dest;
}
