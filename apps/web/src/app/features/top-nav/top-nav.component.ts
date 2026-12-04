import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NavigationService } from '../../core/navigation.service';
import { TimelineService } from '../../core/timeline.service';

@Component({
  selector: 'steel-top-nav',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header
      class="top-nav"
      [class.top-nav--dark]="state().navPolarity === 'dark'"
      role="banner"
    >
      <a
        href="#top"
        class="brand-mark"
        [class.brand-mark--visible]="state().showMiniLogo"
        (click)="onBrandClick($event)"
        aria-label="NIVEL Grupo Constructor — Volver al inicio"
      >
        <span class="brand-mark__letter">N</span>
        <span class="brand-mark__ibeam" aria-hidden="true">I</span>
        <span class="brand-mark__letter">VEL</span>
      </a>

      <nav class="nav-links" aria-label="Navegación principal">
        @for (item of nav.navItems; track item.id) {
          <button
            type="button"
            class="nav-link"
            [class.nav-link--active]="nav.activeNavId() === item.id"
            [attr.aria-current]="nav.activeNavId() === item.id ? 'location' : null"
            (click)="nav.navigateTo(item.id)"
          >
            {{ item.label }}
          </button>
        }
      </nav>

      <button
        type="button"
        class="nav-cta"
        [class.nav-cta--steel]="state().ctaVariant === 'steel'"
        (click)="nav.openQuoteModal()"
      >
        <span>Pide presupuesto</span>
        <span class="nav-cta__dot" aria-hidden="true"></span>
      </button>
    </header>
  `,
  styles: `
    .top-nav {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      height: var(--nav-height);
      z-index: var(--z-nav);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 var(--gutter-x);
      color: var(--color-steel-900);
      transition: color var(--duration-base) var(--ease-snap);
      pointer-events: none;
    }

    .top-nav--dark {
      color: var(--color-white);
    }

    .brand-mark,
    .nav-links,
    .nav-cta {
      pointer-events: auto;
    }

    .brand-mark {
      display: inline-flex;
      align-items: center;
      gap: 0.08em;
      font-family: var(--font-display);
      font-size: 1.125rem;
      font-weight: 700;
      letter-spacing: -0.03em;
      text-decoration: none;
      opacity: 0;
      transform: translateY(-6px);
      pointer-events: none;
      transition:
        opacity var(--duration-base) var(--ease-steel),
        transform var(--duration-base) var(--ease-steel);
    }

    .brand-mark--visible {
      opacity: 1;
      transform: translateY(0);
      pointer-events: auto;
    }

    .brand-mark__ibeam {
      color: var(--color-signal-red);
      font-weight: 700;
      padding: 0 0.04em;
    }

    .nav-links {
      display: flex;
      align-items: center;
      gap: var(--space-4);
    }

    .nav-link {
      background: none;
      border: none;
      padding: var(--space-1) 0;
      font-size: var(--text-nav);
      font-weight: 500;
      letter-spacing: 0.01em;
      cursor: pointer;
      position: relative;
      opacity: 0.78;
      transition: opacity var(--duration-fast) ease;

      &:hover,
      &:focus-visible,
      &.nav-link--active {
        opacity: 1;
      }

      &::after {
        content: '';
        position: absolute;
        left: 0;
        right: 0;
        bottom: -2px;
        height: 1.5px;
        background: var(--color-signal-red);
        transform: scaleX(0);
        transform-origin: left center;
        transition: transform var(--duration-fast) var(--ease-snap);
      }

      &.nav-link--active::after {
        transform: scaleX(1);
      }
    }

    .nav-cta {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      padding: 8px 16px;
      border: none;
      border-radius: var(--radius-pill);
      background: var(--color-signal-red);
      color: var(--color-white);
      font-size: var(--text-nav);
      font-weight: 600;
      letter-spacing: 0.01em;
      cursor: pointer;
      transition:
        background-color var(--duration-fast) var(--ease-snap),
        transform var(--duration-fast) var(--ease-snap);

      &:hover {
        background: var(--color-signal-red-hover);
        transform: translateY(-1px);
      }
    }

    .nav-cta--steel {
      background: var(--color-steel-900);

      &:hover {
        background: var(--color-steel-800);
      }
    }

    .nav-cta__dot {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: var(--color-white);
      flex-shrink: 0;
    }

    @media (max-width: 767px) {
      .nav-links {
        display: none;
      }

      .nav-cta {
        padding: 7px 13px;
        font-size: 0.75rem;
      }
    }
  `,
})
export class TopNavComponent {
  readonly nav = inject(NavigationService);
  private readonly timeline = inject(TimelineService);

  readonly state = this.timeline.state;

  onBrandClick(event: MouseEvent): void {
    event.preventDefault();
    this.nav.scrollToTop();
  }
}
