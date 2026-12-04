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
  template: `
    <div
      #stageHost
      class="stage-host"
      [attr.data-scene]="state().activeScene"
      [attr.data-fallback]="useFallback()"
      aria-hidden="true"
    >
      @if (!useFallback()) {
        <canvas #webglCanvas class="stage-canvas"></canvas>
      } @else {
        <div class="stage-fallback" [style.background]="fallbackSkyGradient()">
          @if (!videoFailed()) {
            <video
              #fallbackVideo
              class="fallback-video"
              src="media/steel-experience-fallback.mp4"
              poster="media/steel-experience-poster.jpg"
              muted
              playsinline
              preload="metadata"
              (loadedmetadata)="onVideoReady()"
              (error)="onVideoError()"
            ></video>
          }

          <div class="fallback-grid" [class.fallback-grid--night]="isNight()"></div>

          @if (state().activeScene === 'S04') {
            <div class="fallback-portal">
              <div class="portal-frame"></div>
              <div class="portal-slit"></div>
            </div>
          }

          @if (state().activeScene === 'S05' || state().activeScene === 'S06' || state().activeScene === 'S07') {
            <div class="fallback-tower-wrap" [class.fallback-tower-wrap--night]="isNight()">
              <div class="fallback-tower">
                @for (floor of towerFloors; track floor) {
                  <div
                    class="fallback-floor"
                    [class.fallback-floor--visible]="floor <= visibleFloors()"
                    [class.fallback-floor--highlight]="floor === 9 && state().activeScene === 'S07'"
                    [class.fallback-floor--extracted]="floor === 9 && state().telemetry.floorplan.extracted > 0.25"
                  ></div>
                }
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: `
    .stage-host {
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100dvh;
      z-index: var(--z-canvas);
      pointer-events: none;
      overflow: hidden;
      background-color: var(--color-steel-100);
    }

    .stage-canvas {
      display: block;
      width: 100%;
      height: 100%;
    }

    .stage-fallback {
      position: relative;
      width: 100%;
      height: 100%;
      transition: background 240ms linear;
      overflow: hidden;
    }

    .fallback-video {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      opacity: 0.92;
    }

    .fallback-grid {
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(to right, rgba(18, 22, 38, 0.045) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(18, 22, 38, 0.045) 1px, transparent 1px);
      background-size: 64px 64px;
    }

    .fallback-grid--night {
      background-image:
        linear-gradient(to right, rgba(255, 255, 255, 0.06) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(255, 255, 255, 0.06) 1px, transparent 1px);
    }

    .fallback-portal {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      background: radial-gradient(circle at center, #18348c 0%, #0c0f1a 78%);
    }

    .portal-frame {
      width: min(42vw, 480px);
      height: min(56vh, 480px);
      border: 2px solid var(--color-portal-cyan);
      box-shadow:
        0 0 36px rgba(56, 189, 248, 0.35),
        inset 0 0 42px rgba(56, 189, 248, 0.2);
    }

    .portal-slit {
      position: absolute;
      width: 4px;
      height: 44vh;
      background: var(--color-white);
      box-shadow: 0 0 28px rgba(255, 255, 255, 0.9);
    }

    .fallback-tower-wrap {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: flex-end;
      justify-content: center;
      padding-bottom: 12vh;
    }

    .fallback-tower {
      display: flex;
      flex-direction: column-reverse;
      gap: 4px;
      width: clamp(140px, 18vw, 240px);
    }

    .fallback-floor {
      height: 16px;
      border: 1px solid rgba(18, 22, 38, 0.22);
      background: rgba(255, 255, 255, 0.72);
      opacity: 0;
      transform: translateY(-10px);
      transition:
        opacity 180ms var(--ease-steel),
        transform 220ms var(--ease-steel),
        border-color 180ms ease;
    }

    .fallback-tower-wrap--night .fallback-floor {
      background: rgba(230, 184, 76, 0.22);
      border-color: rgba(255, 255, 255, 0.22);
    }

    .fallback-floor--visible {
      opacity: 1;
      transform: translateY(0);
    }

    .fallback-floor--highlight {
      border-color: var(--color-signal-red);
      box-shadow: 0 0 18px rgba(220, 38, 20, 0.6);
    }

    .fallback-floor--extracted {
      transform: translateX(28px) scale(1.12);
      background: rgba(230, 184, 76, 0.55);
    }
  `,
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
  private dirty = true;
  private lastRenderedTime = -1;
  private lastIdleTimestamp = 0;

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
      this.dirty = true;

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
          this.dirty = true;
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
      this.dirty = true;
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
      this.dirty = true;
      this.startRenderLoop();
    } catch {
      controller.dispose();
      this.webgl.markControllerUnavailable();
    }
  }

  private startRenderLoop(): void {
    const tick = (now: number): void => {
      if (this.isDestroyed || !this.controller) {
        return;
      }

      const snapshot = this.state();
      const timeChanged = Math.abs(snapshot.time - this.lastRenderedTime) > 0.0001;
      const allowIdleTick =
        !this.reducedMotion.prefersReducedMotion() &&
        !document.hidden &&
        (snapshot.activeScene === 'S01' || snapshot.activeScene === 'S09') &&
        now - this.lastIdleTimestamp >= 66;

      if (this.dirty || timeChanged || allowIdleTick) {
        this.controller.seek(snapshot.time);
        this.controller.render();
        this.lastRenderedTime = snapshot.time;
        this.lastIdleTimestamp = now;
        this.dirty = false;

        if (snapshot.activeScene === 'S07') {
          this.timeline.setProjectedAnchors(this.controller.getProjectedAnchors());
        }
      }

      this.rafId = window.requestAnimationFrame(tick);
    };

    this.rafId = window.requestAnimationFrame(tick);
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
