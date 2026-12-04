import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { clamp, easeOutPower4, inverseLerp, smoothstep } from '@steel/motion-engine';
import { ReducedMotionService } from '../../core/reduced-motion.service';
import { TimelineService } from '../../core/timeline.service';
import { WebglCapabilityService } from '../../core/webgl-capability.service';

@Component({
  selector: 'steel-machinery-editorial',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (isVisible()) {
      <section
        class="machinery-section"
        aria-label="Maquinaria pesada NIVEL — Hechos para el trabajo pesado"
        [style.opacity]="sectionOpacity()"
        [style.transform]="sectionTransform()"
      >
        <!-- Full-width diagonal signal-red wipe sweeping upward into the editorial split -->
        <div
          class="red-wipe-band"
          [style.transform]="redWipeTransform()"
          aria-hidden="true"
        ></div>

        <!-- Editorial Split Content -->
        <div class="editorial-spread" [style.opacity]="spreadOpacity()">
          <!-- Left Typography + Coastal Inset -->
          <div class="spread-left">
            <div class="headline-block">
              <p class="micro-eyebrow eyebrow-dark">HECHOS PARA EL</p>
              <h2 class="heavy-headline">
                <span class="heavy-headline__red">TRABAJO</span>
                <span class="heavy-headline__steel">PESADO.</span>
              </h2>
              <p class="spread-copy">
                Palas cargadoras, excavadoras de cadenas, grúas torre y camiones bañera propios
                para responder sin intermediarios en cada fase de la obra.
              </p>
            </div>

            <!-- Monochrome architectural coastal inset -->
            <figure class="coastal-inset" aria-hidden="true">
              <svg viewBox="0 0 320 140" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect width="320" height="140" fill="#CFD8E3" />
                <rect x="0" y="96" width="320" height="44" fill="#9AA7B8" />
                <rect x="112" y="18" width="96" height="88" fill="#525F73" />
                <g stroke="#EDF1F5" stroke-width="2">
                  <line x1="118" y1="30" x2="202" y2="30" />
                  <line x1="118" y1="44" x2="202" y2="44" />
                  <line x1="118" y1="58" x2="202" y2="58" />
                  <line x1="118" y1="72" x2="202" y2="72" />
                  <line x1="118" y1="86" x2="202" y2="86" />
                </g>
                <!-- Stylized coastal palm silhouettes -->
                <path d="M58 124 L62 72 M62 72 L44 64 M62 72 L78 62 M62 72 L46 78 M62 72 L80 78" stroke="#1E2438" stroke-width="2.5" stroke-linecap="round" />
                <path d="M256 126 L252 78 M252 78 L236 70 M252 78 L270 68 M252 78 L238 84 M252 78 L268 86" stroke="#1E2438" stroke-width="2.5" stroke-linecap="round" />
              </svg>
              <figcaption class="micro-eyebrow inset-caption">COSTA DEL SOL · OBRA TERMINADA</figcaption>
            </figure>
          </div>

          <!-- Right Monochrome Concrete Construction & Excavator Architectural Layer -->
          <div class="spread-right" aria-hidden="true">
            <svg
              class="monochrome-site"
              viewBox="0 0 640 720"
              preserveAspectRatio="xMidYMid slice"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient id="monoSky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#DCE3EC" />
                  <stop offset="65%" stop-color="#C0CBD8" />
                  <stop offset="100%" stop-color="#8A96A8" />
                </linearGradient>
              </defs>
              <rect width="640" height="720" fill="url(#monoSky)" />

              <!-- Multi-story reinforced concrete frame under construction -->
              <g fill="#424D5E" opacity="0.9">
                <rect x="110" y="90" width="440" height="18" />
                <rect x="110" y="190" width="440" height="18" />
                <rect x="110" y="290" width="440" height="18" />
                <rect x="110" y="390" width="440" height="18" />
                <rect x="110" y="490" width="440" height="22" />
              </g>
              <g fill="#2B3444">
                <rect x="128" y="90" width="22" height="440" />
                <rect x="268" y="90" width="22" height="440" />
                <rect x="408" y="90" width="22" height="440" />
                <rect x="520" y="90" width="22" height="440" />
              </g>
              <!-- Formwork props & rebar vertical rhythm -->
              <g stroke="#1E2438" stroke-width="2" opacity="0.35">
                <line x1="190" y1="108" x2="190" y2="490" />
                <line x1="230" y1="108" x2="230" y2="490" />
                <line x1="330" y1="108" x2="330" y2="490" />
                <line x1="370" y1="108" x2="370" y2="490" />
                <line x1="468" y1="108" x2="468" y2="490" />
              </g>

              <!-- Ground & tracked excavator silhouette -->
              <rect x="0" y="510" width="640" height="210" fill="#5F6B7C" />
              <g fill="#1A202E">
                <rect x="330" y="555" width="150" height="32" rx="14" />
                <rect x="355" y="505" width="95" height="50" rx="4" />
                <rect x="366" y="516" width="36" height="26" fill="#9AA7B8" />
                <path d="M355 524 L274 446 L230 520 L256 544 L288 486 L355 544 Z" />
                <path d="M230 520 L196 544 L224 566 L252 544 Z" />
              </g>
            </svg>

            @if (webgl.shouldUseFallback()) {
              <!-- Crisp NIVEL Wheel Loader fallback illustration overlapping the red diagonal -->
              <svg
                class="loader-fallback"
                viewBox="0 0 420 240"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <!-- Rear body & engine hood -->
                <path d="M180 94 H348 L368 148 H172 Z" fill="#F06418" stroke="#121626" stroke-width="4" />
                <rect x="216" y="54" width="84" height="52" rx="4" fill="#1E2438" stroke="#121626" stroke-width="4" />
                <rect x="228" y="64" width="58" height="32" fill="#8D99AE" />
                <!-- NIVEL side stencil -->
                <text x="274" y="132" fill="#121626" font-family="Space Grotesk, sans-serif" font-weight="700" font-size="18">NIVEL</text>
                <!-- Hydraulic arm & black bucket -->
                <path d="M190 120 L102 150 L94 134 L184 102 Z" fill="#F06418" stroke="#121626" stroke-width="4" />
                <path d="M104 128 L34 148 L48 198 H118 L112 162 Z" fill="#121626" />
                <!-- Heavy tread wheels with forge-orange rims -->
                <circle cx="192" cy="176" r="42" fill="#121626" />
                <circle cx="192" cy="176" r="19" fill="#F06418" />
                <circle cx="192" cy="176" r="7" fill="#121626" />
                <circle cx="322" cy="176" r="42" fill="#121626" />
                <circle cx="322" cy="176" r="19" fill="#F06418" />
                <circle cx="322" cy="176" r="7" fill="#121626" />
              </svg>
            }
          </div>
        </div>
      </section>
    }
  `,
  styles: `
    .machinery-section {
      position: fixed;
      inset: 0;
      z-index: var(--z-editorial);
      overflow: hidden;
      pointer-events: none;
      background: var(--color-steel-100);
      will-change: transform, opacity;
    }

    .red-wipe-band {
      position: absolute;
      inset: -12% 0;
      left: 34%;
      width: 22%;
      background: var(--color-signal-red);
      z-index: 2;
      will-change: transform;
    }

    .editorial-spread {
      position: relative;
      width: 100%;
      height: 100%;
      display: grid;
      grid-template-columns: minmax(0, 44%) minmax(0, 56%);
      z-index: 1;
    }

    .spread-left {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: calc(var(--nav-height) + var(--space-6)) var(--space-5) var(--space-5) var(--gutter-x);
      background: var(--color-steel-100);
      position: relative;
      z-index: 3;
    }

    .eyebrow-dark {
      color: var(--color-steel-600);
      margin-bottom: var(--space-2);
    }

    .heavy-headline {
      display: flex;
      flex-direction: column;
      font-family: var(--font-display);
      font-size: var(--text-display-xl);
      font-weight: 700;
      line-height: 0.94;
      letter-spacing: -0.03em;
      margin-bottom: var(--space-4);
    }

    .heavy-headline__red {
      color: var(--color-signal-red);
    }

    .heavy-headline__steel {
      color: var(--color-steel-900);
    }

    .spread-copy {
      max-width: 340px;
      font-size: var(--text-body);
      line-height: 1.5;
      color: var(--color-steel-600);
    }

    .coastal-inset {
      max-width: 280px;
      border: 1px solid var(--border-hairline-light);
      background: var(--color-white);
      padding: 6px;
      box-shadow: 0 12px 28px rgba(18, 22, 38, 0.08);

      svg {
        display: block;
        width: 100%;
        height: auto;
      }
    }

    .inset-caption {
      padding-top: 6px;
      color: var(--color-steel-600);
    }

    .spread-right {
      position: relative;
      overflow: hidden;
      background: var(--color-steel-200);
    }

    .monochrome-site {
      width: 100%;
      height: 100%;
      display: block;
      filter: grayscale(100%) contrast(1.08);
    }

    .loader-fallback {
      position: absolute;
      left: -14%;
      bottom: 12%;
      width: min(82%, 440px);
      height: auto;
      z-index: 4;
      filter: drop-shadow(0 24px 36px rgba(12, 15, 26, 0.35));
    }

    @media (max-width: 1023px) {
      .red-wipe-band {
        left: 38%;
        width: 34%;
      }
    }

    @media (max-width: 767px) {
      .editorial-spread {
        grid-template-columns: 1fr;
        grid-template-rows: auto 1fr;
      }

      .spread-left {
        padding: calc(var(--nav-height) + var(--space-3)) var(--gutter-x) var(--space-4);
      }

      .coastal-inset {
        display: none;
      }

      .red-wipe-band {
        left: 68%;
        width: 28%;
      }

      .loader-fallback {
        left: 8%;
        bottom: 8%;
        width: 78%;
      }
    }
  `,
})
export class MachineryEditorialComponent {
  private readonly timeline = inject(TimelineService);
  private readonly reducedMotion = inject(ReducedMotionService);
  readonly webgl = inject(WebglCapabilityService);

  private readonly enterT = computed(() =>
    easeOutPower4(inverseLerp(0.848, 0.882, this.timeline.state().progress)),
  );

  private readonly exitT = computed(() =>
    smoothstep(0.938, 0.962, this.timeline.state().progress),
  );

  readonly isVisible = computed(() => {
    const p = this.timeline.state().progress;
    return p >= 0.845 && p <= 0.968;
  });

  readonly sectionOpacity = computed(() => clamp(this.enterT() * (1 - this.exitT())));

  readonly spreadOpacity = computed(() =>
    clamp(smoothstep(0.86, 0.888, this.timeline.state().progress)),
  );

  readonly sectionTransform = computed(() => {
    if (this.reducedMotion.prefersReducedMotion()) {
      return 'none';
    }
    const enterY = (1 - this.enterT()) * 100;
    const exitY = -this.exitT() * 18;
    return `translate3d(0, ${(enterY + exitY).toFixed(2)}%, 0)`;
  });

  readonly redWipeTransform = computed(() => {
    if (this.reducedMotion.prefersReducedMotion()) {
      return 'skewX(-14deg)';
    }
    const p = this.timeline.state().progress;
    const localT = inverseLerp(0.855, 0.955, p);
    const parallaxY = (0.5 - localT) * 24;
    return `skewX(-14deg) translate3d(0, ${parallaxY.toFixed(1)}px, 0)`;
  });
}
