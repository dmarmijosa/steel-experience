import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { clamp, smoothstep } from '@steel/motion-engine';
import type { ProjectedAnchor } from '@steel/scene-engine';
import { TimelineService } from '../../core/timeline.service';
import { WebglCapabilityService } from '../../core/webgl-capability.service';

interface FallbackRoomBadge {
  readonly id: string;
  readonly label: string;
  readonly leftPct: number;
  readonly topPct: number;
}

const FALLBACK_ROOM_BADGES: readonly FallbackRoomBadge[] = [
  { id: 'salon', label: 'Salón 49 m²', leftPct: 44, topPct: 42 },
  { id: 'dormitorio', label: 'Dormitorio 21 m²', leftPct: 62, topPct: 36 },
  { id: 'cocina', label: 'Cocina abierta', leftPct: 38, topPct: 58 },
  { id: 'terraza', label: 'Terraza 22 m²', leftPct: 58, topPct: 62 },
];

@Component({
  selector: 'steel-floorplan-hud',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (sceneOpacity() > 0.005) {
      <section
        class="floorplan-layer"
        aria-label="Inspección Nivel 09 — Planta extraíble"
        [style.opacity]="sceneOpacity()"
      >
        <!-- Pre-extraction Right HUD -->
        @if (preExtractOpacity() > 0.01) {
          <aside class="pre-extract-hud" [style.opacity]="preExtractOpacity()">
            <p class="micro-eyebrow hud-eyebrow">NIVEL 09</p>
            <h2 class="hud-title">Tres dormitorios y 128 m² mirando al mar.</h2>
            <p class="hud-copy">
              Distribución diáfana con terraza perimetral orientada al sur y acabados en madera
              técnica.
            </p>
            <button
              type="button"
              class="extract-cta"
              (click)="onExtractClick()"
            >
              <span>Sacar la planta</span>
              <span aria-hidden="true">→</span>
            </button>
          </aside>
        }

        <!-- Post-extraction 3D-Projected Room Badges -->
        @if (badgesOpacity() > 0.01) {
          <div class="room-badges" [style.opacity]="badgesOpacity()">
            @if (hasProjectedAnchors()) {
              @for (anchor of visibleProjectedAnchors(); track anchor.id) {
                <div
                  class="room-badge"
                  [style.left.px]="anchor.x"
                  [style.top.px]="anchor.y"
                  [style.opacity]="anchor.opacity"
                >
                  <span class="room-badge__dot" aria-hidden="true"></span>
                  <span>{{ anchor.label }}</span>
                </div>
              }
            } @else {
              @for (badge of fallbackBadges; track badge.id) {
                <div
                  class="room-badge"
                  [style.left.%]="badge.leftPct"
                  [style.top.%]="badge.topPct"
                >
                  <span class="room-badge__dot" aria-hidden="true"></span>
                  <span>{{ badge.label }}</span>
                </div>
              }
            }
          </div>
        }

        <!-- Bottom-Left Frosted Cutaway Card -->
        @if (cutawayCardOpacity() > 0.01) {
          <aside
            class="cutaway-card"
            aria-label="Progreso interior Nivel 09"
            [style.opacity]="cutawayCardOpacity()"
          >
            <p class="micro-eyebrow card-eyebrow">NIVEL 09</p>
            <h3 class="card-title">Del forjado a la llave</h3>

            <div class="week-readout">
              <span class="week-number tabular-nums">{{ floorplan().week }}</span>
              <span class="week-label micro-eyebrow">SEMANA DE OBRA</span>
            </div>

            <ul class="phase-dots">
              <li class="phase-dot" [class.phase-dot--active]="floorplan().suelosActive">
                <span class="dot" aria-hidden="true"></span>
                <span>Suelos</span>
              </li>
              <li class="phase-dot" [class.phase-dot--active]="floorplan().tabiqueriaActive">
                <span class="dot" aria-hidden="true"></span>
                <span>Tabiquería</span>
              </li>
              <li class="phase-dot" [class.phase-dot--active]="floorplan().mobiliarioActive">
                <span class="dot" aria-hidden="true"></span>
                <span>Mobiliario</span>
              </li>
            </ul>
          </aside>
        }
      </section>
    }
  `,
  styles: `
    .floorplan-layer {
      position: fixed;
      inset: 0;
      z-index: var(--z-hud);
      pointer-events: none;
      color: var(--color-white);
      will-change: opacity;
    }

    .pre-extract-hud {
      position: absolute;
      right: var(--gutter-x);
      top: calc(var(--nav-height) + var(--space-6));
      max-width: var(--hud-right-max);
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: var(--space-3);
      pointer-events: auto;
      will-change: opacity;
    }

    .hud-eyebrow,
    .card-eyebrow {
      color: var(--color-signal-red);
    }

    .hud-title {
      font-family: var(--font-display);
      font-size: clamp(1.25rem, 2vw, 1.75rem);
      font-weight: 700;
      line-height: 1.15;
      letter-spacing: -0.02em;
    }

    .hud-copy {
      font-size: 0.8125rem;
      line-height: 1.5;
      color: rgba(255, 255, 255, 0.76);
    }

    .extract-cta {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      padding: 10px 18px;
      border: none;
      border-radius: var(--radius-pill);
      background: var(--color-signal-red);
      color: var(--color-white);
      font-size: var(--text-nav);
      font-weight: 600;
      cursor: pointer;
      transition:
        background-color var(--duration-fast) var(--ease-snap),
        transform var(--duration-fast) var(--ease-snap);

      &:hover {
        background: var(--color-signal-red-hover);
        transform: translateY(-1px);
      }
    }

    .room-badges {
      position: absolute;
      inset: 0;
      z-index: var(--z-editorial);
      pointer-events: none;
    }

    .room-badge {
      position: absolute;
      transform: translate(-50%, -50%);
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      background: var(--surface-hud-dark);
      backdrop-filter: blur(8px);
      border: 1px solid var(--border-hairline-dark);
      border-radius: var(--radius-sm);
      font-family: var(--font-mono);
      font-size: 0.6875rem;
      font-weight: 600;
      color: var(--color-white);
      white-space: nowrap;
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.28);
    }

    .room-badge__dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--color-signal-red);
      flex-shrink: 0;
    }

    .cutaway-card {
      position: absolute;
      left: var(--gutter-x);
      bottom: var(--space-5);
      width: 248px;
      padding: var(--space-3);
      background: var(--surface-hud-dark);
      backdrop-filter: blur(12px);
      border: 1px solid var(--border-hairline-dark);
      border-radius: var(--radius-md);
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
      will-change: opacity;
    }

    .card-title {
      font-family: var(--font-display);
      font-size: 1.05rem;
      font-weight: 700;
      line-height: 1.2;
      letter-spacing: -0.01em;
    }

    .week-readout {
      display: flex;
      align-items: baseline;
      gap: var(--space-2);
      padding: var(--space-2) 0;
      border-top: 1px solid var(--border-hairline-dark);
      border-bottom: 1px solid var(--border-hairline-dark);
    }

    .week-number {
      font-family: var(--font-mono);
      font-size: 2rem;
      font-weight: 700;
      line-height: 1;
      letter-spacing: -0.04em;
    }

    .week-label {
      color: var(--color-steel-400);
    }

    .phase-dots {
      list-style: none;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-2);
      padding-top: 2px;
    }

    .phase-dot {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 0.6875rem;
      color: var(--color-steel-400);
      transition: color var(--duration-fast) ease;

      .dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.25);
        transition: background-color var(--duration-fast) ease;
      }
    }

    .phase-dot--active {
      color: var(--color-white);
      font-weight: 600;

      .dot {
        background: var(--color-signal-red);
      }
    }

    @media (max-width: 767px) {
      .pre-extract-hud {
        left: var(--gutter-x);
        right: var(--gutter-x);
        top: calc(var(--nav-height) + var(--space-3));
        max-width: none;
        padding: 14px;
        border-radius: var(--radius-md);
        background: var(--surface-hud-dark);
        backdrop-filter: blur(10px);
      }

      .cutaway-card {
        left: var(--gutter-x);
        right: var(--gutter-x);
        bottom: var(--space-3);
        width: auto;
      }
    }
  `,
})
export class FloorplanHudComponent {
  private readonly timeline = inject(TimelineService);
  private readonly webgl = inject(WebglCapabilityService);

  readonly fallbackBadges = FALLBACK_ROOM_BADGES;

  readonly floorplan = computed(() => this.timeline.state().telemetry.floorplan);

  readonly sceneOpacity = computed(() => {
    const p = this.timeline.state().progress;
    const enter = smoothstep(0.688, 0.708, p);
    const exit = smoothstep(0.846, 0.862, p);
    return clamp(enter * (1 - exit));
  });

  readonly preExtractOpacity = computed(() =>
    clamp(1 - smoothstep(0.735, 0.768, this.timeline.state().progress)),
  );

  readonly cutawayCardOpacity = computed(() =>
    smoothstep(0.748, 0.78, this.timeline.state().progress),
  );

  readonly badgesOpacity = computed(() =>
    smoothstep(0.768, 0.805, this.timeline.state().progress),
  );

  readonly visibleProjectedAnchors = computed<readonly ProjectedAnchor[]>(() =>
    this.timeline.projectedAnchors().filter((anchor) => anchor.visible && anchor.opacity > 0.02),
  );

  readonly hasProjectedAnchors = computed(
    () => !this.webgl.shouldUseFallback() && this.visibleProjectedAnchors().length > 0,
  );

  onExtractClick(): void {
    this.timeline.extractFloorplan();
  }
}
