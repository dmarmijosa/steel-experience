import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { clamp, smoothstep } from '@steel/motion-engine';
import { TimelineService } from '../../core/timeline.service';

@Component({
  selector: 'steel-tower-telemetry',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (leftOpacity() > 0.005 || rightOpacity() > 0.005) {
      <section
        class="tower-hud-layer"
        [class.tower-hud-layer--dark]="isDark()"
        aria-label="Seguimiento de obra Residencial Las Adelfas"
      >
        @if (leftOpacity() > 0.005) {
          <aside class="editorial-left" [style.opacity]="leftOpacity()">
            <p class="micro-eyebrow editorial-eyebrow">RESIDENCIAL LAS ADELFAS, ESTEPONA</p>
            <h2 class="editorial-heading">De un solar vacío a una torre de 15 plantas.</h2>
            <p class="editorial-body">
              Seiscientos cuarenta días, cuatro fases y el mismo equipo de principio a fin. Baja
              para ver cómo sube, planta a planta.
            </p>
          </aside>
        }

        @if (rightOpacity() > 0.005) {
          <aside
            class="telemetry-right"
            aria-label="Telemetría de construcción día 79 a 640"
            [style.opacity]="rightOpacity()"
          >
            <div class="day-counter">
              <span class="micro-eyebrow day-label">DÍA</span>
              <span class="day-value tabular-nums">{{ formattedDay() }}</span>
            </div>

            <ul class="milestone-list">
              @for (milestone of milestones(); track milestone.id) {
                <li class="milestone-row" [class.milestone-row--done]="milestone.completed">
                  <span class="milestone-check" aria-hidden="true">
                    @if (milestone.completed) {
                      <svg viewBox="0 0 12 12" fill="none">
                        <path
                          d="M2.5 6.2L5 8.7L9.5 3.5"
                          stroke="#FFFFFF"
                          stroke-width="1.6"
                          stroke-linecap="square"
                        />
                      </svg>
                    }
                  </span>
                  <span class="milestone-label">{{ milestone.label }}</span>
                  <span class="milestone-day tabular-nums">día {{ milestone.targetDay }}</span>
                </li>
              }
            </ul>

            <div class="progress-track" aria-hidden="true">
              <div class="progress-fill" [style.width.%]="dayProgressPct()"></div>
            </div>
          </aside>
        }
      </section>
    }
  `,
  styles: `
    .tower-hud-layer {
      position: fixed;
      inset: 0;
      z-index: var(--z-hud);
      pointer-events: none;
      color: var(--color-steel-900);
      transition: color var(--duration-base) var(--ease-snap);
    }

    .tower-hud-layer--dark {
      color: var(--color-white);

      .editorial-body,
      .milestone-day {
        color: rgba(255, 255, 255, 0.72);
      }

      .milestone-row {
        border-color: var(--border-hairline-dark);
      }

      .milestone-check {
        border-color: rgba(255, 255, 255, 0.36);
      }

      .progress-track {
        background: rgba(255, 255, 255, 0.16);
      }
    }

    .editorial-left {
      position: absolute;
      left: var(--gutter-x);
      top: calc(var(--nav-height) + var(--space-6));
      max-width: var(--hud-left-max);
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
      will-change: opacity;
    }

    .editorial-eyebrow {
      color: var(--color-signal-red);
    }

    .editorial-heading {
      font-family: var(--font-display);
      font-size: var(--text-heading-lg);
      font-weight: 700;
      line-height: 1.1;
      letter-spacing: -0.02em;
    }

    .editorial-body {
      font-size: 0.875rem;
      line-height: 1.5;
      color: var(--color-steel-600);
      transition: color var(--duration-base) ease;
    }

    .telemetry-right {
      position: absolute;
      right: var(--gutter-x);
      top: calc(var(--nav-height) + var(--space-6));
      width: 100%;
      max-width: var(--hud-right-max);
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
      will-change: opacity;
    }

    .day-counter {
      display: flex;
      align-items: baseline;
      justify-content: flex-end;
      gap: var(--space-2);
    }

    .day-label {
      opacity: 0.7;
    }

    .day-value {
      font-family: var(--font-mono);
      font-size: var(--text-kpi);
      font-weight: 700;
      line-height: 0.95;
      letter-spacing: -0.04em;
    }

    .milestone-list {
      list-style: none;
      display: flex;
      flex-direction: column;
    }

    .milestone-row {
      display: grid;
      grid-template-columns: 14px 1fr auto;
      align-items: center;
      gap: var(--space-2);
      padding: 8px 0;
      border-top: 1px solid var(--border-hairline-light);
      font-size: 0.8125rem;
      opacity: 0.62;
      transition:
        opacity var(--duration-fast) var(--ease-snap),
        border-color var(--duration-base) ease;
    }

    .milestone-row--done {
      opacity: 1;
    }

    .milestone-check {
      width: 12px;
      height: 12px;
      border: 1px solid rgba(18, 22, 38, 0.35);
      border-radius: 1px;
      display: grid;
      place-items: center;
      transition:
        background-color var(--duration-fast) var(--ease-snap),
        border-color var(--duration-fast) var(--ease-snap);

      svg {
        width: 10px;
        height: 10px;
      }
    }

    .milestone-row--done .milestone-check {
      background: var(--color-status-complete);
      border-color: var(--color-status-complete);
    }

    .milestone-label {
      font-weight: 500;
    }

    .milestone-day {
      font-family: var(--font-mono);
      font-size: var(--text-micro);
      color: var(--color-steel-600);
    }

    .progress-track {
      height: 2px;
      width: 100%;
      background: rgba(18, 22, 38, 0.14);
      overflow: hidden;
    }

    .progress-fill {
      height: 100%;
      background: var(--color-signal-red);
      transition: width 80ms linear;
    }

    @media (max-width: 767px) {
      .editorial-left {
        top: calc(var(--nav-height) + var(--space-2));
        left: var(--gutter-x);
        right: var(--gutter-x);
        max-width: none;
        padding: 10px 14px;
        border-radius: var(--radius-sm);
        background: var(--surface-hud-light);
        backdrop-filter: blur(8px);
      }

      .tower-hud-layer--dark .editorial-left {
        background: var(--surface-hud-dark);
      }

      .editorial-body {
        display: none;
      }

      .telemetry-right {
        top: auto;
        bottom: var(--space-3);
        left: var(--gutter-x);
        right: var(--gutter-x);
        max-width: none;
        padding: 12px 14px;
        border-radius: var(--radius-sm);
        background: var(--surface-hud-light);
        backdrop-filter: blur(8px);
      }

      .tower-hud-layer--dark .telemetry-right {
        background: var(--surface-hud-dark);
      }

      .day-counter {
        justify-content: space-between;
      }
    }
  `,
})
export class TowerTelemetryComponent {
  private readonly timeline = inject(TimelineService);

  private readonly state = this.timeline.state;

  readonly isDark = computed(() => this.state().skyPhase.nightWeight >= 0.45);

  readonly milestones = computed(() => this.state().telemetry.milestones);

  readonly formattedDay = computed(() => {
    const day = Math.max(79, this.state().telemetry.currentDay);
    return String(day).padStart(3, '0');
  });

  readonly dayProgressPct = computed(() => clamp(this.state().telemetry.dayProgress) * 100);

  readonly leftOpacity = computed(() => {
    const p = this.state().progress;
    const enter = smoothstep(0.475, 0.515, p);
    const exit = smoothstep(0.685, 0.715, p);
    return clamp(enter * (1 - exit));
  });

  readonly rightOpacity = computed(() => {
    const p = this.state().progress;
    const enter = smoothstep(0.515, 0.545, p);
    const exit = smoothstep(0.685, 0.712, p);
    return clamp(enter * (1 - exit));
  });
}
