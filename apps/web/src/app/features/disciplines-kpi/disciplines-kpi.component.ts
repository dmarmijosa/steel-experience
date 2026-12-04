import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { clamp, easeOutPower4, inverseLerp, smoothstep } from '@steel/motion-engine';
import { NavigationService } from '../../core/navigation.service';
import { ReducedMotionService } from '../../core/reduced-motion.service';
import { TimelineService } from '../../core/timeline.service';

@Component({
  selector: 'steel-disciplines-kpi',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (isVisible()) {
      <section
        class="disciplines-band"
        aria-label="Tres oficios e indicadores de obra"
        [style.opacity]="bandOpacity()"
        [style.transform]="bandTransform()"
      >
        <div class="band-stage">
          <!-- Sub-beat S03a: Tres oficios -->
          <div
            class="sub-beat sub-beat--disciplines"
            [style.opacity]="disciplinesOpacity()"
            [style.transform]="disciplinesTransform()"
            [attr.aria-hidden]="disciplinesOpacity() < 0.05"
          >
            <div class="disciplines-header">
              <p class="micro-eyebrow eyebrow-muted">CAPACIDAD INTEGRAL</p>
              <h2 class="disciplines-title">Tres oficios. Un solo equipo.</h2>
            </div>

            <div class="discipline-cards">
              <article class="d-card d-card--concrete">
                <span class="d-card__index micro-eyebrow">01</span>
                <h3 class="d-card__title">Hormigón</h3>
                <p class="d-card__desc">
                  Cimentaciones profundas, losas postensadas y planta dosificadora propia.
                </p>
              </article>

              <article class="d-card d-card--steel">
                <span class="d-card__index micro-eyebrow">02</span>
                <h3 class="d-card__title">Acero</h3>
                <p class="d-card__desc">
                  Fabricación y montaje de estructuras metálicas S355 de gran luz y precisión.
                </p>
              </article>

              <article class="d-card d-card--civil">
                <span class="d-card__index micro-eyebrow">03</span>
                <h3 class="d-card__title">Obra civil</h3>
                <p class="d-card__desc">
                  Urbanización costera, contenciones y viales con flota y maquinaria propias.
                </p>
              </article>
            </div>
          </div>

          <!-- Sub-beat S03b: KPIs -->
          <div
            class="sub-beat sub-beat--kpis"
            [style.opacity]="kpiOpacity()"
            [style.transform]="kpiTransform()"
            [attr.aria-hidden]="kpiOpacity() < 0.05"
          >
            <div class="kpi-row">
              <div class="kpi-item">
                <span class="kpi-value tabular-nums">{{ kpis().cranes }}</span>
                <span class="kpi-label">grúas torre en obra</span>
              </div>
              <div class="kpi-item">
                <span class="kpi-value tabular-nums">{{ kpis().homes }}</span>
                <span class="kpi-label">viviendas en curso</span>
              </div>
              <div class="kpi-item">
                <span class="kpi-value kpi-value--zero tabular-nums">{{ kpis().incidents }}</span>
                <span class="kpi-label">accidentes con baja</span>
              </div>
            </div>

            <div class="kpi-callout">
              <h2 class="kpi-headline">
                ¿Tienes algo <span class="accent">pesado</span> que levantar?
              </h2>
              <button type="button" class="kpi-cta" (click)="nav.openQuoteModal()">
                Habla con ingeniería <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </div>

        <div class="marquee-bar" aria-hidden="true">
          <div class="marquee-track" [class.marquee-track--static]="reducedMotion.prefersReducedMotion()">
            <span>ESTRUCTURAS DE ACERO</span>
            <span class="marquee-sep">I</span>
            <span class="marquee-outline">HORMIGÓN</span>
            <span class="marquee-sep">I</span>
            <span>OBRA CIVIL</span>
            <span class="marquee-sep">I</span>
            <span>ESTRUCTURAS DE ACERO</span>
            <span class="marquee-sep">I</span>
            <span class="marquee-outline">HORMIGÓN</span>
            <span class="marquee-sep">I</span>
            <span>OBRA CIVIL</span>
          </div>
        </div>
      </section>
    }
  `,
  styles: `
    .disciplines-band {
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
      height: 48dvh;
      min-height: 330px;
      z-index: var(--z-editorial);
      background: var(--color-steel-900);
      color: var(--color-white);
      border-top: 1px solid var(--border-hairline-dark);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
      will-change: transform, opacity;
    }

    .band-stage {
      position: relative;
      flex: 1;
      width: 100%;
      max-width: var(--container-max);
      margin: 0 auto;
    }

    .sub-beat {
      position: absolute;
      inset: 0;
      padding: var(--space-5) var(--gutter-x) var(--space-3);
      display: grid;
      align-items: center;
      gap: var(--space-5);
      will-change: transform, opacity;
    }

    .sub-beat--disciplines {
      grid-template-columns: minmax(220px, 0.72fr) minmax(0, 1.5fr);
    }

    .eyebrow-muted {
      color: var(--color-steel-400);
      margin-bottom: var(--space-2);
    }

    .disciplines-title {
      font-family: var(--font-display);
      font-size: var(--text-heading-lg);
      font-weight: 700;
      line-height: 1.1;
      letter-spacing: -0.02em;
    }

    .discipline-cards {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: var(--space-3);
    }

    .d-card {
      padding: var(--space-4);
      border-radius: var(--radius-xs);
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
      min-height: 152px;
      justify-content: space-between;
    }

    .d-card--concrete {
      background: var(--color-steel-100);
      color: var(--color-steel-900);
    }

    .d-card--steel {
      background: var(--color-steel-800);
      color: var(--color-white);
      border: 1px solid var(--border-hairline-dark);
    }

    .d-card--civil {
      background: var(--color-signal-red);
      color: var(--color-white);
    }

    .d-card__index {
      opacity: 0.65;
    }

    .d-card__title {
      font-family: var(--font-display);
      font-size: 1.25rem;
      font-weight: 700;
      letter-spacing: -0.02em;
    }

    .d-card__desc {
      font-size: 0.8125rem;
      line-height: 1.45;
      opacity: 0.88;
    }

    .sub-beat--kpis {
      grid-template-columns: minmax(0, 1.45fr) minmax(240px, 0.9fr);
    }

    .kpi-row {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: var(--space-4);
    }

    .kpi-item {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
      padding-left: var(--space-3);
      border-left: 1px solid var(--border-hairline-dark);
    }

    .kpi-value {
      font-family: var(--font-mono);
      font-size: var(--text-kpi);
      font-weight: 700;
      line-height: 1;
      letter-spacing: -0.04em;
      color: var(--color-white);
    }

    .kpi-value--zero {
      color: var(--color-status-zero-incident);
    }

    .kpi-label {
      font-size: 0.875rem;
      color: var(--color-steel-200);
      line-height: 1.35;
    }

    .kpi-callout {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: var(--space-3);
    }

    .kpi-headline {
      font-family: var(--font-display);
      font-size: var(--text-heading-lg);
      font-weight: 700;
      line-height: 1.12;
      letter-spacing: -0.02em;
    }

    .accent {
      color: var(--color-signal-red);
    }

    .kpi-cta {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      padding: 9px 18px;
      border: 1px solid var(--border-hairline-dark);
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--color-white);
      font-size: var(--text-nav);
      font-weight: 600;
      cursor: pointer;
      transition: background-color var(--duration-fast) ease, border-color var(--duration-fast) ease;

      &:hover {
        background: var(--color-signal-red);
        border-color: var(--color-signal-red);
      }
    }

    .marquee-bar {
      width: 100%;
      border-top: 1px solid var(--border-hairline-dark);
      overflow: hidden;
      padding: 6px 0;
      background: rgba(12, 15, 26, 0.45);
    }

    .marquee-track {
      display: flex;
      align-items: center;
      gap: var(--space-5);
      width: max-content;
      font-family: var(--font-display);
      font-size: var(--text-marquee);
      font-weight: 700;
      line-height: 0.94;
      letter-spacing: -0.02em;
      text-transform: uppercase;
      white-space: nowrap;
      animation: steel-marquee-disciplines 26s linear infinite;
    }

    .marquee-track--static {
      animation: none;
    }

    .marquee-sep {
      color: var(--color-signal-red);
      font-weight: 700;
    }

    @keyframes steel-marquee-disciplines {
      0% {
        transform: translate3d(0, 0, 0);
      }
      100% {
        transform: translate3d(-50%, 0, 0);
      }
    }

    @media (max-width: 1023px) {
      .sub-beat--disciplines,
      .sub-beat--kpis {
        grid-template-columns: 1fr;
        gap: var(--space-3);
      }

      .d-card {
        min-height: 112px;
        padding: var(--space-3);
      }
    }

    @media (max-width: 767px) {
      .disciplines-band {
        height: 54dvh;
      }

      .discipline-cards {
        grid-template-columns: 1fr;
        gap: var(--space-2);
      }

      .d-card {
        min-height: auto;
        padding: 10px 12px;
      }

      .d-card__desc {
        display: none;
      }

      .kpi-row {
        gap: var(--space-2);
      }

      .kpi-item {
        padding-left: var(--space-2);
      }
    }
  `,
})
export class DisciplinesKpiComponent {
  readonly nav = inject(NavigationService);
  readonly reducedMotion = inject(ReducedMotionService);
  private readonly timeline = inject(TimelineService);

  readonly kpis = computed(() => this.timeline.state().telemetry.kpis);

  private readonly enterT = computed(() =>
    smoothstep(0.228, 0.252, this.timeline.state().progress),
  );

  private readonly dropOutT = computed(() =>
    easeOutPower4(inverseLerp(0.332, 0.362, this.timeline.state().progress)),
  );

  private readonly swapT = computed(() =>
    smoothstep(0.282, 0.302, this.timeline.state().progress),
  );

  readonly isVisible = computed(() => {
    const p = this.timeline.state().progress;
    return p >= 0.225 && p <= 0.366;
  });

  readonly bandOpacity = computed(() => clamp(this.enterT() * (1 - this.dropOutT())));

  readonly bandTransform = computed(() => {
    if (this.reducedMotion.prefersReducedMotion()) {
      return 'none';
    }
    const yPct = this.dropOutT() * 100;
    return `translate3d(0, ${yPct.toFixed(2)}%, 0)`;
  });

  readonly disciplinesOpacity = computed(() => clamp(1 - this.swapT()));
  readonly kpiOpacity = computed(() => clamp(this.swapT()));

  readonly disciplinesTransform = computed(() => {
    if (this.reducedMotion.prefersReducedMotion()) {
      return 'none';
    }
    const x = -this.swapT() * 32;
    return `translate3d(${x.toFixed(1)}px, 0, 0)`;
  });

  readonly kpiTransform = computed(() => {
    if (this.reducedMotion.prefersReducedMotion()) {
      return 'none';
    }
    const x = (1 - this.swapT()) * 32;
    return `translate3d(${x.toFixed(1)}px, 0, 0)`;
  });
}
