import { defaultMotionEngine } from '@steel/motion-engine';
import type {
  ProjectedAnchor,
  SceneController,
  SceneInitOptions,
  SceneStats,
} from './contracts.js';
import {
  createSteelSceneController,
  SteelSceneController,
} from './steel-scene-controller.js';

export interface HyperframesMountOptions extends Partial<SceneInitOptions> {
  readonly readyKey?: string;
}

export interface HyperframesStageHandle {
  readonly controller: SceneController;
  seek(time: number): void;
  render(): void;
  getProjectedAnchors(): readonly ProjectedAnchor[];
  getStats(): SceneStats;
  dispose(): void;
}

interface HyperframesGlobal {
  buildReady?: Record<string, boolean>;
}

interface SteelHyperframesApi {
  readonly mount: typeof mountHyperframesStage;
  readonly createController: typeof createSteelSceneController;
  readonly motionEngine: typeof defaultMotionEngine;
  activeHandle: HyperframesStageHandle | null;
  seek(time: number): void;
  render(): void;
  getProjectedAnchors(): readonly ProjectedAnchor[];
  getStats(): SceneStats | null;
  dispose(): void;
}

declare global {
  interface Window {
    __hf?: HyperframesGlobal;
    __steelHyperframes?: SteelHyperframesApi;
  }
}

function setBuildReady(key: string, ready: boolean): void {
  if (typeof window === 'undefined') {
    return;
  }
  window.__hf = window.__hf ?? {};
  window.__hf.buildReady = window.__hf.buildReady ?? {};
  window.__hf.buildReady[key] = ready;
}

/**
 * Mounts the deterministic SteelSceneController inside a HyperFrames composition,
 * wiring `hf-seek` events and the `window.__hf.buildReady['steel-3d']` readiness contract.
 */
export async function mountHyperframesStage(
  canvas: HTMLCanvasElement,
  options: HyperframesMountOptions = {}
): Promise<HyperframesStageHandle> {
  const readyKey = options.readyKey ?? 'steel-3d';
  setBuildReady(readyKey, false);

  const width = options.width ?? (canvas.width || 1920);
  const height = options.height ?? (canvas.height || 1080);

  const controller = createSteelSceneController();

  await controller.initialize(canvas, {
    width,
    height,
    dpr: options.dpr ?? 1,
    quality: options.quality ?? 'high',
    antialias: options.antialias ?? true,
    preserveDrawingBuffer: options.preserveDrawingBuffer ?? true,
    reducedMotion: options.reducedMotion ?? false,
  });

  // Render initial frame deterministically at t = 0
  controller.seek(0);
  controller.render();

  const onSeek = (event: Event): void => {
    const custom = event as CustomEvent<{ time?: number }>;
    const time = typeof custom.detail?.time === 'number' ? custom.detail.time : 0;
    controller.seek(time);
    controller.render();
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('hf-seek', onSeek);
  }

  const handle: HyperframesStageHandle = {
    controller,
    seek(time: number): void {
      controller.seek(time);
      controller.render();
    },
    render(): void {
      controller.render();
    },
    getProjectedAnchors(): readonly ProjectedAnchor[] {
      return controller.getProjectedAnchors();
    },
    getStats(): SceneStats {
      return controller.getStats();
    },
    dispose(): void {
      if (typeof window !== 'undefined') {
        window.removeEventListener('hf-seek', onSeek);
      }
      controller.dispose();
      if (typeof window !== 'undefined' && window.__steelHyperframes?.activeHandle === handle) {
        window.__steelHyperframes.activeHandle = null;
      }
    },
  };

  if (typeof window !== 'undefined' && window.__steelHyperframes) {
    window.__steelHyperframes.activeHandle = handle;
  }

  setBuildReady(readyKey, true);
  return handle;
}

// Register global browser bridge when loaded as an ESM bundle in HyperFrames
if (typeof window !== 'undefined') {
  const api: SteelHyperframesApi = {
    mount: mountHyperframesStage,
    createController: createSteelSceneController,
    motionEngine: defaultMotionEngine,
    activeHandle: null,
    seek(time: number): void {
      api.activeHandle?.seek(time);
    },
    render(): void {
      api.activeHandle?.render();
    },
    getProjectedAnchors(): readonly ProjectedAnchor[] {
      return api.activeHandle ? api.activeHandle.getProjectedAnchors() : [];
    },
    getStats(): SceneStats | null {
      return api.activeHandle ? api.activeHandle.getStats() : null;
    },
    dispose(): void {
      api.activeHandle?.dispose();
    },
  };
  window.__steelHyperframes = api;
}

export { SteelSceneController, createSteelSceneController, defaultMotionEngine };
