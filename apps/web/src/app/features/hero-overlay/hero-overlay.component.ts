import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { clamp, inverseLerp, smoothstep } from '@steel/motion-engine';
import { ReducedMotionService } from '../../core/reduced-motion.service';
import { TimelineService } from '../../core/timeline.service';
import { WebglCapabilityService } from '../../core/webgl-capability.service';

@Component({
  selector: 'steel-hero-overlay',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (opacity() > 0.005) {
      <section
        class="hero-overlay"
        aria-label="Portada NIVEL Grupo Constructor"
        [style.opacity]="opacity()"
      >
        <p class="hero-blurb" [style.transform]="blurbTransform()">
          Edificios de viviendas y obra civil entre Manilva y Nerja. Con grúas, camiones y planta
          de hormigón propios.
        </p>

        <div class="hero-lockup" [style.transform]="lockupTransform()">
          <h1 class="hero-wordmark" aria-label="NIVEL">
            <span class="hero-letter">N</span>
            <span
              class="hero-ibeam-slot"
              [class.hero-ibeam-slot--fallback]="webgl.shouldUseFallback()"
              aria-hidden="true"
            >
              @if (webgl.shouldUseFallback()) {
                <span class="hero-ibeam-cube">
                  <span class="hero-ibeam-glyph">I</span>
                </span>
              }
            </span>
            <span class="hero-letter">VEL</span>
          </h1>
          <p class="hero-subtitle micro-eyebrow">GRUPO CONSTRUCTOR</p>
        </div>

        <button
          type="button"
          class="scroll-cue micro-eyebrow"
          [style.opacity]="cueOpacity()"
          (click)="onScrollCueClick()"
        >
          <span>DESLIZA PARA LEVANTAR LA I</span>
          <span class="scroll-cue__arrow" aria-hidden="true">↓</span>
        </button>
      </section>
    }
  `,
  styles: `
    .hero-overlay {
      position: fixed;
      inset: 0;
      z-index: var(--z-editorial);
      pointer-events: none;
      display: grid;
      place-items: center;
      padding: calc(var(--nav-height) + var(--space-4)) var(--gutter-x) var(--space-6);
      color: var(--color-steel-900);
    }

    .hero-blurb {
      position: absolute;
      top: calc(var(--nav-height) + var(--space-5));
      right: var(--gutter-x);
      max-width: 280px;
      font-size: 0.875rem;
      line-height: 1.5;
      color: var(--color-steel-600);
      text-align: right;
      will-change: transform, opacity;
    }

    .hero-lockup {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-3);
      text-align: center;
      will-change: transform, opacity;
    }

    .hero-wordmark {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-family: var(--font-display);
      font-size: var(--text-hero-mark);
      font-weight: 700;
      line-height: 0.9;
      letter-spacing: -0.03em;
      color: var(--color-steel-900);
      user-select: none;
    }

    .hero-ibeam-slot {
      display: inline-grid;
      place-items: center;
      width: 0.92em;
      height: 0.92em;
      margin: 0 0.08em;
    }

    .hero-ibeam-cube {
      width: 0.78em;
      height: 0.78em;
      display: grid;
      place-items: center;
      background: var(--color-steel-900);
      border: 2px solid var(--color-steel-800);
      box-shadow: 0 18px 36px rgba(18, 22, 38, 0.28);
    }

    .hero-ibeam-glyph {
      color: var(--color-forge-orange);
      font-size: 0.62em;
      font-weight: 700;
      line-height: 1;
      text-shadow: 0 0 18px rgba(240, 100, 24, 0.55);
    }

    .hero-subtitle {
      color: var(--color-steel-600);
      letter-spacing: 0.28em;
    }

    .scroll-cue {
      position: absolute;
      right: var(--gutter-x);
      bottom: var(--space-5);
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      background: none;
      border: none;
      padding: var(--space-2) 0;
      color: var(--color-steel-900);
      cursor: pointer;
      pointer-events: auto;
      transition: color var(--duration-fast) ease;

      &:hover {
        color: var(--color-signal-red);
      }
    }

    .scroll-cue__arrow {
      display: inline-block;
      color: var(--color-signal-red);
      font-size: 0.95rem;
      line-height: 1;
    }

    @media (max-width: 767px) {
      .hero-blurb {
        top: calc(var(--nav-height) + var(--space-3));
        left: var(--gutter-x);
        right: var(--gutter-x);
        max-width: none;
        text-align: left;
        font-size: 0.8125rem;
      }

      .scroll-cue {
        right: 50%;
        transform: translateX(50%);
        bottom: var(--space-4);
        white-space: nowrap;
      }
    }
  `,
})
export class HeroOverlayComponent {
  private readonly timeline = inject(TimelineService);
  private readonly reducedMotion = inject(ReducedMotionService);
  readonly webgl = inject(WebglCapabilityService);

  private readonly exitT = computed(() =>
    smoothstep(0.055, 0.115, this.timeline.state().progress),
  );

  readonly opacity = computed(() => clamp(1 - this.exitT()));

  readonly cueOpacity = computed(() =>
    clamp(1 - smoothstep(0.02, 0.075, this.timeline.state().progress)),
  );

  readonly lockupTransform = computed(() => {
    if (this.reducedMotion.prefersReducedMotion()) {
      return 'none';
    }
    const y = -68 * this.exitT();
    return `translate3d(0, ${y.toFixed(1)}px, 0)`;
  });

  readonly blurbTransform = computed(() => {
    if (this.reducedMotion.prefersReducedMotion()) {
      return 'none';
    }
    const y = -32 * inverseLerp(0.04, 0.115, this.timeline.state().progress);
    return `translate3d(0, ${y.toFixed(1)}px, 0)`;
  });

  onScrollCueClick(): void {
    this.timeline.scrollToScene('S02');
  }
}
