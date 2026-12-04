import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { clamp, easeOutPower4, inverseLerp, smoothstep } from '@steel/motion-engine';
import { NavigationService } from '../../core/navigation.service';
import { ReducedMotionService } from '../../core/reduced-motion.service';
import { TimelineService } from '../../core/timeline.service';

@Component({
  selector: 'steel-spec-band',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (isVisible()) {
      <section
        class="spec-band"
        aria-label="Especificaciones de estructuras de acero"
        [style.opacity]="bandOpacity()"
        [style.transform]="bandTransform()"
      >
        <div class="spec-grid">
          <div class="spec-col spec-col--left">
            <div class="mini-badge">
              <span class="mini-badge__mark">N<span class="accent">I</span>VEL</span>
              <span class="mini-badge__tag micro-eyebrow">ACERO ESTRUCTURAL</span>
            </div>
            <h2 class="spec-headline">
              Levantamos, montamos y construimos las
              <span class="accent">estructuras</span> que sostienen la costa.
            </h2>
            <div class="ghost-links">
              <button type="button" class="ghost-link" (click)="nav.navigateTo('obras')">
                Ver obras <span aria-hidden="true">→</span>
              </button>
              <button type="button" class="ghost-link" (click)="nav.openQuoteModal()">
                Contacto <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>

          <figure class="spec-col spec-col--blueprint" aria-label="Plano técnico perfil IPE NIVEL 300">
            <figcaption class="blueprint-caption tabular-nums">
              <span class="blueprint-title">NIVEL 300</span>
              <span class="blueprint-dims">300 × 150 mm, S355</span>
            </figcaption>
            <svg
              class="ibeam-svg"
              viewBox="0 0 260 156"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              role="img"
              aria-label="Sección transversal de viga I de acero 300 por 150 milímetros calidad S355"
            >
              <!-- Dashed axes -->
              <line x1="130" y1="6" x2="130" y2="150" stroke="rgba(255,255,255,0.28)" stroke-width="1" stroke-dasharray="4 4" />
              <line x1="20" y1="78" x2="240" y2="78" stroke="rgba(255,255,255,0.28)" stroke-width="1" stroke-dasharray="4 4" />

              <!-- Vertical dimension line (300 mm) -->
              <line x1="38" y1="22" x2="38" y2="134" stroke="rgba(255,255,255,0.34)" stroke-width="1" />
              <line x1="33" y1="22" x2="43" y2="22" stroke="rgba(255,255,255,0.5)" stroke-width="1" />
              <line x1="33" y1="134" x2="43" y2="134" stroke="rgba(255,255,255,0.5)" stroke-width="1" />
              <text x="10" y="82" fill="rgba(255,255,255,0.62)" font-family="JetBrains Mono, monospace" font-size="9">300</text>

              <!-- Horizontal dimension line (150 mm) -->
              <line x1="80" y1="146" x2="180" y2="146" stroke="rgba(255,255,255,0.34)" stroke-width="1" />
              <line x1="80" y1="141" x2="80" y2="151" stroke="rgba(255,255,255,0.5)" stroke-width="1" />
              <line x1="180" y1="141" x2="180" y2="151" stroke="rgba(255,255,255,0.5)" stroke-width="1" />
              <text x="118" y="143" fill="rgba(255,255,255,0.62)" font-family="JetBrains Mono, monospace" font-size="9">150</text>

              <!-- Signal-Red Hairline I-Beam Profile -->
              <path
                d="M80 22 H180 V36 H144 Q138 36 138 42 V114 Q138 120 144 120 H180 V134 H80 V120 H116 Q122 120 122 114 V42 Q122 36 116 36 H80 Z"
                stroke="#DC2614"
                stroke-width="1.6"
                fill="rgba(220, 38, 20, 0.07)"
              />

              <!-- Technical callout tag -->
              <line x1="180" y1="29" x2="212" y2="18" stroke="rgba(220,38,20,0.85)" stroke-width="1" />
              <text x="215" y="21" fill="#DC2614" font-family="JetBrains Mono, monospace" font-size="9">S355</text>
            </svg>
          </figure>

          <div class="spec-col spec-col--right">
            <p class="spec-body">
              Estructura, cerramientos y obra civil con grúas, camiones y planta de hormigón
              propios, de Manilva a Nerja.
            </p>
            <div class="underlined-links">
              <button type="button" class="u-link" (click)="nav.navigateTo('maquinaria')">
                Maquinaria
              </button>
              <button type="button" class="u-link" (click)="nav.navigateTo('planta')">
                Planta de hormigón
              </button>
              <button type="button" class="u-link" (click)="nav.openQuoteModal()">
                Trabaja con nosotros
              </button>
            </div>
          </div>
        </div>

        <div class="marquee-bar" aria-hidden="true">
          <div class="marquee-track" [class.marquee-track--static]="reducedMotion.prefersReducedMotion()">
            <span>ESTRUCTURAS DE ACERO</span>
            <span class="marquee-sep">·</span>
            <span>ESTRUCTURAS DE ACERO</span>
            <span class="marquee-sep">·</span>
            <span>ESTRUCTURAS DE ACERO</span>
            <span class="marquee-sep">·</span>
            <span>ESTRUCTURAS DE ACERO</span>
          </div>
        </div>
      </section>
    }
  `,
  styles: `
    .spec-band {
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

    .spec-grid {
      width: 100%;
      max-width: var(--container-max);
      margin: 0 auto;
      padding: var(--space-5) var(--gutter-x) var(--space-3);
      display: grid;
      grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.9fr) minmax(0, 1fr);
      gap: var(--space-5);
      align-items: center;
      flex: 1;
    }

    .mini-badge {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      margin-bottom: var(--space-3);
    }

    .mini-badge__mark {
      font-family: var(--font-display);
      font-weight: 700;
      font-size: 0.95rem;
      letter-spacing: -0.02em;
    }

    .mini-badge__tag {
      color: var(--color-steel-400);
      padding-left: var(--space-2);
      border-left: 1px solid var(--border-hairline-dark);
    }

    .accent {
      color: var(--color-signal-red);
    }

    .spec-headline {
      font-family: var(--font-display);
      font-size: clamp(1.25rem, 2.05vw, 1.95rem);
      font-weight: 700;
      line-height: 1.14;
      letter-spacing: -0.02em;
      margin-bottom: var(--space-4);
    }

    .ghost-links {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-3);
    }

    .ghost-link {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 7px 14px;
      background: transparent;
      border: 1px solid var(--border-hairline-dark);
      border-radius: var(--radius-pill);
      color: var(--color-white);
      font-size: var(--text-nav);
      font-weight: 500;
      cursor: pointer;
      transition:
        border-color var(--duration-fast) ease,
        background-color var(--duration-fast) ease;

      &:hover {
        border-color: var(--color-signal-red);
        background: rgba(220, 38, 20, 0.14);
      }
    }

    .spec-col--blueprint {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-2);
    }

    .blueprint-caption {
      display: flex;
      align-items: baseline;
      gap: var(--space-2);
      font-family: var(--font-mono);
      font-size: var(--text-micro);
      letter-spacing: 0.1em;
    }

    .blueprint-title {
      color: var(--color-white);
      font-weight: 700;
    }

    .blueprint-dims {
      color: var(--color-steel-400);
    }

    .ibeam-svg {
      width: 100%;
      max-width: 248px;
      height: auto;
    }

    .spec-body {
      font-size: var(--text-body);
      line-height: 1.55;
      color: var(--color-steel-200);
      margin-bottom: var(--space-4);
    }

    .underlined-links {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-3);
    }

    .u-link {
      background: none;
      border: none;
      border-bottom: 1px solid rgba(255, 255, 255, 0.36);
      padding: 2px 0;
      color: var(--color-white);
      font-size: var(--text-nav);
      font-weight: 500;
      cursor: pointer;
      transition: border-color var(--duration-fast) ease, color var(--duration-fast) ease;

      &:hover {
        color: var(--color-signal-red);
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
      animation: steel-marquee 22s linear infinite;
    }

    .marquee-track--static {
      animation: none;
    }

    .marquee-sep {
      color: var(--color-signal-red);
    }

    @keyframes steel-marquee {
      0% {
        transform: translate3d(0, 0, 0);
      }
      100% {
        transform: translate3d(-50%, 0, 0);
      }
    }

    @media (max-width: 1023px) {
      .spec-band {
        height: auto;
        min-height: 46dvh;
      }

      .spec-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: var(--space-4);
        padding: var(--space-4) var(--gutter-x) var(--space-3);
      }

      .spec-col--blueprint {
        grid-column: 1 / -1;
        flex-direction: row;
        justify-content: space-between;
      }

      .ibeam-svg {
        max-width: 160px;
      }
    }

    @media (max-width: 767px) {
      .spec-grid {
        grid-template-columns: 1fr;
        gap: var(--space-3);
      }

      .spec-col--blueprint {
        display: none;
      }
    }
  `,
})
export class SteelSpecBandComponent {
  readonly nav = inject(NavigationService);
  readonly reducedMotion = inject(ReducedMotionService);
  private readonly timeline = inject(TimelineService);

  private readonly enterT = computed(() =>
    easeOutPower4(inverseLerp(0.105, 0.145, this.timeline.state().progress)),
  );

  private readonly exitT = computed(() =>
    smoothstep(0.222, 0.246, this.timeline.state().progress),
  );

  readonly isVisible = computed(() => {
    const p = this.timeline.state().progress;
    return p >= 0.102 && p <= 0.252;
  });

  readonly bandOpacity = computed(() => clamp(this.enterT() * (1 - this.exitT())));

  readonly bandTransform = computed(() => {
    if (this.reducedMotion.prefersReducedMotion()) {
      return 'none';
    }
    const yPct = (1 - this.enterT()) * 100;
    const xPct = -this.exitT() * 14;
    return `translate3d(${xPct.toFixed(2)}%, ${yPct.toFixed(2)}%, 0)`;
  });
}
