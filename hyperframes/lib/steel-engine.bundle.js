/**
 * PROJECT: STEEL EXPERIENCE — Deterministic 3D Stage Loader Stub
 *
 * Replaced in Step B by the compiled `packages/scene-engine` Three.js bundle.
 * Implements the exact `SceneController` contract from `packages/scene-engine/src/contracts.ts`
 * plus `mountHyperFramesStage(canvas, options)` so `hyperframes check`, `snapshot`, and
 * `render` operate deterministically before the WebGL bundle is merged.
 *
 * STRICT DETERMINISM: Pure function of `time` in [0, 23.267]. Zero rAF, zero Date.now(), zero Math.random().
 */

const DURATION = 23.266667;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * clamp(t, 0, 1);
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function mixHex(hexA, hexB, t) {
  const f = clamp(t, 0, 1);
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const r = Math.round(lerp((a >> 16) & 255, (b >> 16) & 255, f));
  const g = Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, f));
  const bl = Math.round(lerp(a & 255, b & 255, f));
  return `rgb(${r}, ${g}, ${bl})`;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getActiveScene(t) {
  if (t < 2.25) return 'S01';
  if (t < 4.5) return 'S02';
  if (t < 6.5) return 'S03';
  if (t < 8.25) return 'S04';
  if (t < 9.75) return 'S05';
  if (t < 13.0) return 'S06';
  if (t < 16.25) return 'S07';
  if (t < 19.233) return 'S08';
  return 'S09';
}

export class SteelSceneController {
  constructor() {
    this.canvas = null;
    this.ctx = null;
    this.width = 1920;
    this.height = 1080;
    this.time = 0;
    this.quality = 'high';
  }

  async initialize(canvas, options = {}) {
    this.canvas = canvas;
    this.width = options.width || 1920;
    this.height = options.height || 1080;
    this.quality = options.quality || 'high';
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    this.ctx = this.canvas.getContext('2d');
    this.seek(0);
    this.render();
  }

  seek(time) {
    this.time = clamp(Number.isFinite(time) ? time : 0, 0, DURATION);
  }

  resize(width, height) {
    this.width = width;
    this.height = height;
    if (this.canvas) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
  }

  render() {
    const ctx = this.ctx;
    if (!ctx) return;

    const w = this.width;
    const h = this.height;
    const t = this.time;

    ctx.save();
    ctx.clearRect(0, 0, w, h);

    // 1. Beat-sync 1-frame black cut at 19.233s - 19.267s
    if (t >= 19.233 && t < 19.267) {
      ctx.fillStyle = '#0C0F1A';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      return;
    }

    // 2. Atmospheric Sky Backdrop (Day -> Portal -> Day -> Dusk -> Night -> Editorial)
    if (t >= 6.5 && t < 8.25) {
      // S04 Highway -> Cobalt Portal
      const p = smoothstep(6.5, 8.25, t);
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, mixHex('#EDF1F5', '#0D1B4C', p));
      grad.addColorStop(1, mixHex('#C8D4E0', '#18348C', p));
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Perspective highway / cobalt tunnel lines
      ctx.strokeStyle = p > 0.45 ? 'rgba(56, 189, 248, 0.7)' : 'rgba(58, 66, 82, 0.35)';
      ctx.lineWidth = 3;
      const cx = w * 0.5;
      const cy = h * 0.48;
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(cx + i * 32 * (1 - p * 0.5), cy);
        ctx.lineTo(cx + i * 320, h);
        ctx.stroke();
      }
      if (p > 0.35) {
        const slitW = lerp(12, 420, smoothstep(0.35, 0.98, p));
        const slitH = lerp(140, h, smoothstep(0.35, 0.98, p));
        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.fillRect(cx - slitW * 0.5, cy - slitH * 0.5, slitW, slitH);
      }
    } else if (t >= 9.75 && t < 16.25) {
      // S06 -> S07 Day -> Golden Sunset -> Blueprint Midnight
      const dusk = smoothstep(11.6, 12.6, t);
      const night = smoothstep(12.4, 13.3, t);
      const topColor = mixHex(mixHex('#EDF1F5', '#5674B9', dusk), '#0E1848', night);
      const botColor = mixHex(mixHex('#DCE4EC', '#F0BC7A', dusk), '#15256B', night);
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, topColor);
      grad.addColorStop(1, botColor);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Procedural 15-story tower silhouette
      const floors = t < 13.0 ? Math.max(1, Math.round(lerp(1, 15, smoothstep(9.75, 12.8, t)))) : 15;
      const towerW = 280;
      const floorH = 38;
      const baseY = h * 0.86;
      const towerX = w * 0.5 - towerW * 0.5;
      const rng = mulberry32(35509);

      for (let f = 0; f < floors; f++) {
        const fy = baseY - (f + 1) * floorH;
        const isNivel09 = f === 8 && t >= 13.0;
        const extractX = isNivel09 ? lerp(0, 140, smoothstep(13.8, 15.1, t)) : 0;
        ctx.fillStyle = night > 0.5 ? '#1B2542' : '#2A334B';
        ctx.fillRect(towerX + extractX, fy, towerW, floorH - 4);
        ctx.fillStyle = night > 0.5 ? '#DCE3EE' : '#FFFFFF';
        ctx.fillRect(towerX + extractX - 8, fy + floorH - 9, towerW + 16, 6);

        // Deterministic lit windows at night
        for (let c = 0; c < 6; c++) {
          const lit = rng() > 0.42 && night > 0.4;
          ctx.fillStyle = lit ? '#E6B84C' : 'rgba(18, 22, 38, 0.65)';
          ctx.fillRect(towerX + extractX + 18 + c * 42, fy + 8, 26, 18);
        }

        if (isNivel09) {
          ctx.strokeStyle = '#DC2614';
          ctx.lineWidth = 3;
          ctx.strokeRect(towerX + extractX - 10, fy - 2, towerW + 20, floorH);
        }
      }

      // Orange safety shroud on active floor during S06
      if (t < 12.85) {
        const topY = baseY - floors * floorH;
        ctx.fillStyle = 'rgba(240, 100, 24, 0.72)';
        ctx.fillRect(towerX - 10, topY - 8, towerW + 20, floorH + 8);
      }
    } else if (t >= 16.25 && t < 19.233) {
      // S08 Editorial studio neutral
      ctx.fillStyle = '#D8E0E8';
      ctx.fillRect(0, 0, w, h);
    } else {
      // S01, S02, S03, S05, S09 Daylight Studio Canvas
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#EDF1F5');
      grad.addColorStop(1, '#DCE4EC');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle architectural horizon line & red crane silhouette in S01/S02
      if (t < 4.5) {
        const dropY = lerp(330, 510, smoothstep(1.5, 3.6, t));
        ctx.strokeStyle = '#DC2614';
        ctx.lineWidth = 6;
        // Tower mast left
        ctx.strokeRect(180, 110, 44, 860);
        // Horizontal boom
        ctx.strokeRect(160, 128, 1280, 34);
        // Rigging cables
        ctx.strokeStyle = '#121626';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(860, 162);
        ctx.lineTo(860, dropY - 56);
        ctx.stroke();

        // Suspended I-beam steel module
        ctx.fillStyle = '#121626';
        ctx.fillRect(808, dropY - 56, 104, 112);
        ctx.fillStyle = '#F06418';
        ctx.fillRect(838, dropY - 38, 44, 12);
        ctx.fillRect(853, dropY - 26, 14, 52);
        ctx.fillRect(838, dropY + 26, 44, 12);
      }
    }

    ctx.restore();
  }

  dispose() {
    this.ctx = null;
    this.canvas = null;
  }

  getProjectedAnchors() {
    const visible = this.time >= 14.2 && this.time < 16.25;
    const opacity = visible ? smoothstep(14.2, 14.8, this.time) : 0;
    return [
      { id: 'salon', label: 'Salón 49 m²', x: 1080, y: 420, visible, opacity },
      { id: 'dormitorio', label: 'Dormitorio 21 m²', x: 840, y: 370, visible, opacity },
      { id: 'cocina', label: 'Cocina abierta', x: 960, y: 515, visible, opacity },
      { id: 'terraza', label: 'Terraza 22 m²', x: 1210, y: 545, visible, opacity },
    ];
  }

  setPointerParallax() {}

  getStats() {
    return {
      drawCalls: 1,
      triangles: 0,
      activeScene: getActiveScene(this.time),
      quality: this.quality,
    };
  }
}

export async function mountHyperFramesStage(canvas, options = {}) {
  const controller = new SteelSceneController();
  await controller.initialize(canvas, options);
  return controller;
}
