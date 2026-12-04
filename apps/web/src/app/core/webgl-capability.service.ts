import { Injectable, computed, signal } from '@angular/core';
import type { QualityTier } from '@steel/scene-engine';

export interface WebglProbeResult {
  readonly supported: boolean;
  readonly isWebgl2: boolean;
  readonly isSoftwareRenderer: boolean;
  readonly rendererLabel: string;
}

@Injectable({ providedIn: 'root' })
export class WebglCapabilityService {
  private readonly _supported = signal(false);
  private readonly _isWebgl2 = signal(false);
  private readonly _isSoftwareRenderer = signal(false);
  private readonly _contextLost = signal(false);
  private readonly _controllerUnavailable = signal(false);
  private readonly _viewportWidth = signal(
    typeof window !== 'undefined' ? window.innerWidth : 1440,
  );

  readonly supported = this._supported.asReadonly();
  readonly isWebgl2 = this._isWebgl2.asReadonly();
  readonly contextLost = this._contextLost.asReadonly();

  readonly qualityTier = computed<QualityTier>(() => {
    if (this._isSoftwareRenderer()) {
      return 'low';
    }
    const width = this._viewportWidth();
    if (width >= 1440) {
      return 'high';
    }
    if (width >= 768) {
      return 'medium';
    }
    return 'low';
  });

  readonly maxDpr = computed<number>(() => {
    const tier = this.qualityTier();
    if (tier === 'high') {
      return 2;
    }
    if (tier === 'medium') {
      return 1.5;
    }
    return 1.25;
  });

  readonly shouldUseFallback = computed<boolean>(
    () => !this._supported() || this._contextLost() || this._controllerUnavailable(),
  );

  constructor() {
    const probe = this.probeWebgl();
    this._supported.set(probe.supported);
    this._isWebgl2.set(probe.isWebgl2);
    this._isSoftwareRenderer.set(probe.isSoftwareRenderer);
  }

  updateViewportWidth(width: number): void {
    this._viewportWidth.set(width);
  }

  markContextLost(): void {
    this._contextLost.set(true);
  }

  markContextRestored(): void {
    this._contextLost.set(false);
  }

  markControllerUnavailable(): void {
    this._controllerUnavailable.set(true);
  }

  private probeWebgl(): WebglProbeResult {
    if (typeof document === 'undefined') {
      return {
        supported: false,
        isWebgl2: false,
        isSoftwareRenderer: false,
        rendererLabel: 'ssr',
      };
    }

    try {
      const canvas = document.createElement('canvas');
      const gl2 = canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false });
      const gl = gl2 ?? canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false });

      if (!gl) {
        return {
          supported: false,
          isWebgl2: false,
          isSoftwareRenderer: false,
          rendererLabel: 'none',
        };
      }

      let rendererLabel = 'unknown';
      const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
      if (debugInfo) {
        const raw = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
        if (typeof raw === 'string') {
          rendererLabel = raw;
        }
      }

      const isSoftwareRenderer = /swiftshader|llvmpipe|software|mesa offscreen/i.test(rendererLabel);

      // Explicitly release probe context so we don't consume a browser WebGL slot.
      const loseExt = gl.getExtension('WEBGL_lose_context');
      loseExt?.loseContext();

      return {
        supported: true,
        isWebgl2: Boolean(gl2),
        isSoftwareRenderer,
        rendererLabel,
      };
    } catch {
      return {
        supported: false,
        isWebgl2: false,
        isSoftwareRenderer: false,
        rendererLabel: 'error',
      };
    }
  }
}
