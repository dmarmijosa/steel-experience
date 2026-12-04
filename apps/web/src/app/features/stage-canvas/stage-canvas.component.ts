import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewChild,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import type { SceneController } from '@steel/scene-engine';
import { ReducedMotionService } from '../../core/reduced-motion.service';
import { createSceneController } from '../../core/scene-controller.factory';
import { TimelineService } from '../../core/timeline.service';
import { WebglCapabilityService } from '../../core/webgl-capability.service';

@Component({
  selector: 'steel-stage-canvas',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './stage-canvas.component.html',
  styleUrl: './stage-canvas.component.scss',
})
export class StageCanvasComponent implements AfterViewInit {
  @ViewChild('stageHost') private stageHostRef?: ElementRef<HTMLDivElement>;
  @ViewChild('webglCanvas') private canvasRef?: ElementRef<HTMLCanvasElement>;
  @ViewChild('fallbackVideo') private fallbackVideoRef?: ElementRef<HTMLVideoElement>;

  private readonly destroyRef = inject(DestroyRef);
  private readonly timeline = inject(TimelineService);
  private readonly webgl = inject(WebglCapabilityService);
  private readonly reducedMotion = inject(ReducedMotionService);

  private controller: SceneController | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private rafId: number | null = null;
  private isDestroyed = false;

  readonly state = this.timeline.state;
  readonly useFallback = this.webgl.shouldUseFallback;
  readonly videoFailed = signal(false);
  readonly videoReady = signal(false);

  readonly towerFloors = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15] as const;

  readonly isNight = computed(() => this.state().skyPhase.nightWeight >= 0.45);

  readonly visibleFloors = computed(() => {
    const s = this.state();
    if (s.activeScene === 'S05') {
      return 1;
    }
    if (s.activeScene === 'S07') {
      return 15;
    }
    return Math.max(1, Math.min(15, Math.ceil(s.telemetry.dayProgress * 15)));
  });

  readonly fallbackSkyGradient = computed(() => {
    const s = this.state();
    if (s.activeScene === 'S04') {
      return 'radial-gradient(circle at center, #18348C 0%, #0C0F1A 80%)';
    }
    if (s.skyPhase.nightWeight >= 0.55) {
      return 'linear-gradient(180deg, #0C0F1A 0%, #111E5A 65%, #182C7A 100%)';
    }
    if (s.skyPhase.duskWeight >= 0.25) {
      return 'linear-gradient(180deg, #5674B9 0%, #9E8FA6 55%, #F0BC7A 100%)';
    }
    return 'linear-gradient(180deg, #E2E9F0 0%, #EDF1F5 65%, #D8E0E8 100%)';
  });

  constructor() {
    effect(() => {
      const snapshot = this.state();
      this.scheduleRender();

      if (this.useFallback() && this.videoReady()) {
        const video = this.fallbackVideoRef?.nativeElement;
        if (video && Number.isFinite(video.duration) && video.duration > 0) {
          const target = Math.min(video.duration, Math.max(0, snapshot.time));
          if (Math.abs(video.currentTime - target) > 0.08) {
            video.currentTime = target;
          }
        }
      }
    });

    effect(() => {
      const isReduced = this.reducedMotion.prefersReducedMotion();
      if (isReduced && this.controller) {
        this.controller.setPointerParallax(0, 0);
        this.scheduleRender();
      }
    });

    this.destroyRef.onDestroy(() => {
      this.isDestroyed = true;
      this.cleanup();
    });
  }

  ngAfterViewInit(): void {
    const host = this.stageHostRef?.nativeElement;
    if (host && typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry) {
          return;
        }
        const width = Math.max(1, Math.round(entry.contentRect.width));
        const height = Math.max(1, Math.round(entry.contentRect.height));
        this.webgl.updateViewportWidth(width);
        if (this.controller) {
          const dpr = Math.min(window.devicePixelRatio || 1, this.webgl.maxDpr());
          this.controller.resize(width, height, dpr);
          this.scheduleRender();
        }
      });
      this.resizeObserver.observe(host);
    }

    if (!this.useFallback()) {
      void this.initWebglStage();
    }
  }

  onVideoReady(): void {
    this.videoReady.set(true);
  }

  onVideoError(): void {
    this.videoFailed.set(true);
  }

  private async initWebglStage(): Promise<void> {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) {
      this.webgl.markControllerUnavailable();
      return;
    }

    const onContextLost = (event: Event): void => {
      event.preventDefault();
      this.cleanup();
      this.webgl.markContextLost();
    };
    canvas.addEventListener('webglcontextlost', onContextLost, false);

    const onPointerMove = (event: PointerEvent): void => {
      if (!this.controller || this.reducedMotion.prefersReducedMotion()) {
        return;
      }
      const nx = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = -((event.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
      this.controller.setPointerParallax(nx, ny);
      this.scheduleRender();
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    this.destroyRef.onDestroy(() => {
      canvas.removeEventListener('webglcontextlost', onContextLost);
      window.removeEventListener('pointermove', onPointerMove);
    });

    const controller = await createSceneController();
    if (this.isDestroyed) {
      controller?.dispose();
      return;
    }

    if (!controller) {
      this.webgl.markControllerUnavailable();
      return;
    }

    try {
      const width = Math.max(1, window.innerWidth);
      const height = Math.max(1, window.innerHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, this.webgl.maxDpr());

      await controller.initialize(canvas, {
        width,
        height,
        dpr,
        quality: this.webgl.qualityTier(),
        antialias: this.webgl.qualityTier() !== 'low',
        preserveDrawingBuffer: false,
        reducedMotion: this.reducedMotion.prefersReducedMotion(),
      });

      if (this.isDestroyed) {
        controller.dispose();
        return;
      }

      this.controller = controller;
      if (this.reducedMotion.prefersReducedMotion()) {
        this.controller.setPointerParallax(0, 0);
      }
      this.scheduleRender();
    } catch {
      controller.dispose();
      this.webgl.markControllerUnavailable();
    }
  }

  private scheduleRender(): void {
    if (
      this.isDestroyed ||
      !this.controller ||
      this.rafId !== null ||
      typeof window === 'undefined'
    ) {
      return;
    }

    this.rafId = window.requestAnimationFrame(() => {
      this.rafId = null;
      if (this.isDestroyed || !this.controller) {
        return;
      }

      const snapshot = this.state();
      this.controller.seek(snapshot.time);
      this.controller.render();

      if (snapshot.activeScene === 'S07') {
        this.timeline.setProjectedAnchors(this.controller.getProjectedAnchors());
      }
    });
  }

  private cleanup(): void {
    if (this.rafId !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    this.controller?.dispose();
    this.controller = null;
  }
}
