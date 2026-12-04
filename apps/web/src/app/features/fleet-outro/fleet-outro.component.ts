import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { clamp, easeOutPower4, inverseLerp } from '@steel/motion-engine';
import { NavigationService } from '../../core/navigation.service';
import { ReducedMotionService } from '../../core/reduced-motion.service';
import { TimelineService } from '../../core/timeline.service';
import { WebglCapabilityService } from '../../core/webgl-capability.service';

@Component({
  selector: 'steel-fleet-outro',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (isVisible()) {
      <section
        class="fleet-outro"
        aria-label="Flota propia y cierre NIVEL Grupo Constructor"
        [style.opacity]="opacity()"
      >
        <div class="outro-top" [style.transform]="headlineTransform()">
          <p class="micro-eyebrow outro-eyebrow">NIVEL · GRUPO CONSTRUCTOR</p>
          <h2 class="outro-headline">
            <span class="outro-headline__steel">FLOTA PROPIA.</span>
            <span class="outro-headline__red">EQUIPOS PROPIOS.</span>
          </h2>
          <p class="outro-copy">
            Logística pesada, planta de hormigón y ejecución estructural sin subcontratas críticas
            de Manilva a Nerja.
          </p>
        </div>

        @if (webgl.shouldUseFallback()) {
          <div class="outro-truck-fallback" aria-hidden="true">
            <svg viewBox="0 0 620 260" fill="none" xmlns="http://www.w3.org/2000/svg">
              <!-- Ground shadow -->
              <ellipse cx="310" cy="236" rx="250" ry="14" fill="rgba(18, 22, 38, 0.14)" />
              <!-- Matte black cargo box -->
              <rect x="64" y="42" width="356" height="148" rx="4" fill="#14182A" />
              <!-- Diagonal forge-orange chevron -->
              <polygon points="330,42 420,42 420,190 278,190" fill="#F06418" />
              <polygon points="366,42 420,42 420,190 318,190" fill="#1E2438" opacity="0.28" />
              <!-- NIVEL livery -->
              <text x="92" y="114" fill="#FFFFFF" font-family="Space Grotesk, sans-serif" font-weight="700" font-size="44" letter-spacing="-1">NIVEL</text>
              <text x="94" y="138" fill="#8D99AE" font-family="JetBrains Mono, monospace" font-weight="600" font-size="11" letter-spacing="3">GRUPO CONSTRUCTOR</text>
              <!-- Charcoal cab -->
              <path d="M428 84 H512 L548 132 V190 H428 Z" fill="#2A3244" />
              <polygon points="444,96 504,96 530,130 444,130" fill="#8D99AE" />
              <!-- Roof amber beacon -->
              <rect x="462" y="74" width="22" height="10" rx="3" fill="#F06418" />
              <!-- Chassis & 3-axle wheels -->
              <rect x="74" y="190" width="466" height="14" fill="#0C0F1A" />
              <g>
                <circle cx="136" cy="204" r="28" fill="#0C0F1A" />
                <circle cx="136" cy="204" r="12" fill="#8D99AE" />
                <circle cx="204" cy="204" r="28" fill="#0C0F1A" />
                <circle cx="204" cy="204" r="12" fill="#8D99AE" />
                <circle cx="486" cy="204" r="28" fill="#0C0F1A" />
                <circle cx="486" cy="204" r="12" fill="#8D99AE" />
              </g>
            </svg>
          </div>
        }

        <footer class="outro-footer">
          <div class="footer-meta">
            <span class="micro-eyebrow">MANILVA · ESTEPONA · MARBELLA · MÁLAGA · NERJA</span>
            <span class="footer-sep" aria-hidden="true">·</span>
            <span class="micro-eyebrow">S355 · HORMIGÓN PROPIO</span>
          </div>

          <div class="footer-actions">
            <button type="button" class="outro-btn outro-btn--ghost" (click)="nav.scrollToTop()">
              Volver arriba <span aria-hidden="true">↑</span>
            </button>
            <button type="button" class="outro-btn outro-btn--primary" (click)="nav.openQuoteModal()">
              <span>Pide presupuesto</span>
              <span class="dot" aria-hidden="true"></span>
            </button>
          </div>
        </footer>
      </section>
    }
  `,
  styles: `
    .fleet-outro {
      position: fixed;
      inset: 0;
      z-index: var(--z-editorial);
      pointer-events: none;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: calc(var(--nav-height) + var(--space-5)) var(--gutter-x) var(--space-5);
      color: var(--color-steel-900);
      will-change: opacity;
    }

    .outro-top {
      max-width: 560px;
      will-change: transform;
    }

    .outro-eyebrow {
      color: var(--color-steel-600);
      margin-bottom: var(--space-2);
    }

    .outro-headline {
      display: flex;
      flex-direction: column;
      font-family: var(--font-display);
      font-size: var(--text-display-xl);
      font-weight: 700;
      line-height: 0.94;
      letter-spacing: -0.03em;
      margin-bottom: var(--space-3);
    }

    .outro-headline__steel {
      color: var(--color-steel-900);
    }

    .outro-headline__red {
      color: var(--color-signal-red);
    }

    .outro-copy {
      max-width: 400px;
      font-size: var(--text-body);
      line-height: 1.5;
      color: var(--color-steel-600);
    }

    .outro-truck-fallback {
      align-self: flex-end;
      width: min(56vw, 620px);
      margin: auto 0;

      svg {
        width: 100%;
        height: auto;
        display: block;
      }
    }

    .outro-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-4);
      padding-top: var(--space-3);
      border-top: 1px solid var(--border-hairline-light);
      pointer-events: auto;
    }

    .footer-meta {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--space-2);
      color: var(--color-steel-600);
    }

    .footer-sep {
      color: var(--color-signal-red);
    }

    .footer-actions {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      flex-shrink: 0;
    }

    .outro-btn {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      padding: 10px 18px;
      border-radius: var(--radius-pill);
      font-size: var(--text-nav);
      font-weight: 600;
      cursor: pointer;
      transition:
        background-color var(--duration-fast) ease,
        transform var(--duration-fast) ease;
    }

    .outro-btn--ghost {
      background: rgba(237, 241, 245, 0.85);
      border: 1px solid var(--border-hairline-light);
      color: var(--color-steel-900);

      &:hover {
        background: var(--color-white);
      }
    }

    .outro-btn--primary {
      background: var(--color-steel-900);
      border: none;
      color: var(--color-white);

      &:hover {
        background: var(--color-signal-red);
        transform: translateY(-1px);
      }

      .dot {
        width: 5px;
        height: 5px;
        border-radius: 50%;
        background: var(--color-white);
      }
    }

    @media (max-width: 767px) {
      .outro-truck-fallback {
        width: 92vw;
        align-self: center;
      }

      .outro-footer {
        flex-direction: column;
        align-items: flex-start;
      }

      .footer-actions {
        width: 100%;
        justify-content: space-between;
      }
    }
  `,
})
export class FleetOutroComponent {
  readonly nav = inject(NavigationService);
  readonly webgl = inject(WebglCapabilityService);
  private readonly timeline = inject(TimelineService);
  private readonly reducedMotion = inject(ReducedMotionService);

  private readonly enterT = computed(() =>
    easeOutPower4(inverseLerp(0.946, 0.972, this.timeline.state().progress)),
  );

  readonly isVisible = computed(() => this.timeline.state().progress >= 0.944);

  readonly opacity = computed(() => clamp(this.enterT()));

  readonly headlineTransform = computed(() => {
    if (this.reducedMotion.prefersReducedMotion()) {
      return 'none';
    }
    const y = (1 - this.enterT()) * 28;
    return `translate3d(0, ${y.toFixed(1)}px, 0)`;
  });
}
