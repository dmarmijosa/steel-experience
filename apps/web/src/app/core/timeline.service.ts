import { DestroyRef, Injectable, computed, effect, inject, signal } from '@angular/core';
import {
  clamp,
  defaultMotionEngine,
  type AnchorName,
  type SceneId,
  type ScrollState,
} from '@steel/motion-engine';
import type { ProjectedAnchor } from '@steel/scene-engine';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { I18nService, type Locale } from './i18n.service';
import { ReducedMotionService } from './reduced-motion.service';

export type TimelineSnapshot = ScrollState;

export interface SteelAppAutomationHook {
  seekTime(time: number): TimelineSnapshot;
  seekProgress(progress: number): TimelineSnapshot;
  getState(): TimelineSnapshot;
  scrollToScene(sceneId: SceneId): void;
  extractFloorplan(): void;
  setLocale(locale: Locale): void;
  getLocale(): Locale;
}

declare global {
  interface Window {
    __steelApp?: SteelAppAutomationHook;
  }
}

@Injectable({ providedIn: 'root' })
export class TimelineService {
  private readonly destroyRef = inject(DestroyRef);
  private readonly reducedMotion = inject(ReducedMotionService);
  private readonly i18n = inject(I18nService);

  private readonly _progress = signal(0);
  private readonly _projectedAnchors = signal<readonly ProjectedAnchor[]>([]);

  private runwayEl: HTMLElement | null = null;
  private scrollTrigger: ScrollTrigger | null = null;
  private lenis: Lenis | null = null;
  private tickerFn: ((time: number) => void) | null = null;
  private isProgrammaticSeek = false;
  private seekResetHandle: number | null = null;

  readonly engine = defaultMotionEngine;
  readonly progress = this._progress.asReadonly();
  readonly state = computed<TimelineSnapshot>(() =>
    this.engine.evaluateAtProgress(this._progress()),
  );
  readonly projectedAnchors = this._projectedAnchors.asReadonly();

  constructor() {
    gsap.registerPlugin(ScrollTrigger);
    this.registerWindowHook();

    // React to reduced-motion preference changes when scroll engine is active
    effect(() => {
      const reduced = this.reducedMotion.prefersReducedMotion();
      if (!this.runwayEl) {
        return;
      }
      if (reduced) {
        this.teardownLenis();
      } else if (!this.lenis) {
        this.setupLenis();
      }
    });

    this.destroyRef.onDestroy(() => {
      this.destroy();
    });
  }

  initScrollEngine(runwayEl: HTMLElement): void {
    if (typeof window === 'undefined') {
      return;
    }

    this.destroyScrollInstances();
    this.runwayEl = runwayEl;

    if (!this.reducedMotion.prefersReducedMotion()) {
      this.setupLenis();
    }

    this.scrollTrigger = ScrollTrigger.create({
      trigger: runwayEl,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        if (this.isProgrammaticSeek) {
          return;
        }
        this._progress.set(clamp(self.progress));
      },
    });

    ScrollTrigger.refresh();
  }

  setProjectedAnchors(anchors: readonly ProjectedAnchor[]): void {
    this._projectedAnchors.set(anchors);
  }

  seekProgress(progress: number): TimelineSnapshot {
    const clamped = clamp(progress);
    this._progress.set(clamped);
    this.syncScrollPosition(clamped, true);
    return this.state();
  }

  seekTime(time: number): TimelineSnapshot {
    const clampedTime = clamp(time, 0, this.engine.duration);
    const targetProgress = this.engine.timeToProgress(clampedTime);
    return this.seekProgress(targetProgress);
  }

  scrollToProgress(progress: number, immediate = false): void {
    const clamped = clamp(progress);
    const useImmediate = immediate || this.reducedMotion.prefersReducedMotion();

    if (useImmediate) {
      this.seekProgress(clamped);
      return;
    }

    const targetY = this.progressToScrollY(clamped);
    if (this.lenis) {
      this.lenis.scrollTo(targetY, {
        duration: 1.1,
        easing: (t: number) => 1 - Math.pow(1 - t, 4),
      });
    } else if (typeof window !== 'undefined') {
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  }

  scrollToScene(sceneId: SceneId, immediate = false): void {
    const range = this.engine.scenes.find((scene) => scene.id === sceneId);
    if (!range) {
      return;
    }
    // Land slightly inside the scene so overlays & telemetry are clearly visible
    const offset = sceneId === 'S01' ? 0 : (range.endProgress - range.startProgress) * 0.15;
    this.scrollToProgress(range.startProgress + offset, immediate);
  }

  scrollToAnchor(anchor: AnchorName, immediate = false): void {
    const targetProgress = this.engine.getAnchorProgress(anchor);
    this.scrollToProgress(targetProgress, immediate);
  }

  extractFloorplan(): void {
    this.scrollToAnchor('nivel09-extract', false);
  }

  destroy(): void {
    this.destroyScrollInstances();
    this.runwayEl = null;
    if (typeof window !== 'undefined' && window.__steelApp) {
      delete window.__steelApp;
    }
  }

  private setupLenis(): void {
    if (typeof window === 'undefined' || this.lenis) {
      return;
    }

    this.lenis = new Lenis({
      lerp: 0.08,
      wheelMultiplier: 0.95,
      smoothWheel: true,
    });

    this.lenis.on('scroll', () => {
      ScrollTrigger.update();
    });

    this.tickerFn = (time: number) => {
      this.lenis?.raf(time * 1000);
    };

    gsap.ticker.add(this.tickerFn);
    gsap.ticker.lagSmoothing(0);
  }

  private teardownLenis(): void {
    if (this.tickerFn) {
      gsap.ticker.remove(this.tickerFn);
      this.tickerFn = null;
    }
    this.lenis?.destroy();
    this.lenis = null;
  }

  private destroyScrollInstances(): void {
    if (this.seekResetHandle !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.seekResetHandle);
      this.seekResetHandle = null;
    }
    this.scrollTrigger?.kill();
    this.scrollTrigger = null;
    this.teardownLenis();
  }

  private progressToScrollY(progress: number): number {
    if (typeof window === 'undefined') {
      return 0;
    }
    const maxScroll = Math.max(
      0,
      (this.runwayEl?.scrollHeight ?? document.documentElement.scrollHeight) - window.innerHeight,
    );
    return clamp(progress) * maxScroll;
  }

  private syncScrollPosition(progress: number, immediate: boolean): void {
    if (typeof window === 'undefined') {
      return;
    }
    const targetY = this.progressToScrollY(progress);
    this.isProgrammaticSeek = true;

    if (this.lenis) {
      this.lenis.scrollTo(targetY, { immediate: true, force: true });
    } else {
      window.scrollTo({ top: targetY, behavior: immediate ? 'auto' : 'smooth' });
    }

    ScrollTrigger.update();

    if (this.seekResetHandle !== null) {
      window.clearTimeout(this.seekResetHandle);
    }
    this.seekResetHandle = window.setTimeout(() => {
      this.isProgrammaticSeek = false;
      this.seekResetHandle = null;
    }, 32);
  }

  private registerWindowHook(): void {
    if (typeof window === 'undefined') {
      return;
    }
    window.__steelApp = {
      seekTime: (time: number) => this.seekTime(time),
      seekProgress: (progress: number) => this.seekProgress(progress),
      getState: () => this.state(),
      scrollToScene: (sceneId: SceneId) => this.scrollToScene(sceneId, true),
      extractFloorplan: () => this.extractFloorplan(),
      setLocale: (locale: Locale) => this.i18n.setLocale(locale),
      getLocale: () => this.i18n.locale(),
    };
  }
}
