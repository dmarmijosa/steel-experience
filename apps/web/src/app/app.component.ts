import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewChild,
  inject,
} from '@angular/core';
import { TimelineService } from './core/timeline.service';
import { DisciplinesKpiComponent } from './features/disciplines-kpi/disciplines-kpi.component';
import { FleetOutroComponent } from './features/fleet-outro/fleet-outro.component';
import { FloorplanHudComponent } from './features/floorplan-hud/floorplan-hud.component';
import { HeroOverlayComponent } from './features/hero-overlay/hero-overlay.component';
import { MachineryEditorialComponent } from './features/machinery-editorial/machinery-editorial.component';
import { QuoteModalComponent } from './features/quote-modal/quote-modal.component';
import { StageCanvasComponent } from './features/stage-canvas/stage-canvas.component';
import { SteelSpecBandComponent } from './features/steel-spec-band/steel-spec-band.component';
import { TopNavComponent } from './features/top-nav/top-nav.component';
import { TowerTelemetryComponent } from './features/tower-telemetry/tower-telemetry.component';

@Component({
  selector: 'steel-root',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    StageCanvasComponent,
    TopNavComponent,
    HeroOverlayComponent,
    SteelSpecBandComponent,
    DisciplinesKpiComponent,
    TowerTelemetryComponent,
    FloorplanHudComponent,
    MachineryEditorialComponent,
    FleetOutroComponent,
    QuoteModalComponent,
  ],
  template: `
    <div
      id="top"
      class="steel-app"
      [attr.data-scene]="state().activeScene"
      [attr.data-frame]="state().frame"
    >
      <a class="skip-link" href="#steel-main">Saltar al contenido</a>

      <!-- Fixed Full-Viewport 3D WebGL / Fallback Stage (z-index: 0) -->
      <steel-stage-canvas />

      <!-- Persistent Adaptive Top Navigation (z-index: 30) -->
      <steel-top-nav />

      <!-- Scroll-Synchronized Editorial Scenes & Floating HUDs (z-index: 10..20) -->
      <main id="steel-main" class="steel-main">
        <steel-hero-overlay />
        <steel-spec-band />
        <steel-disciplines-kpi />
        <steel-tower-telemetry />
        <steel-floorplan-hud />
        <steel-machinery-editorial />
        <steel-fleet-outro />
      </main>

      <!-- Accessible Interactive Quote Modal (z-index: 50) -->
      <steel-quote-modal />

      <!-- Deterministic Vertical Scroll Runway driving Lenis + GSAP ScrollTrigger -->
      <div #scrollRunway class="scroll-runway" aria-hidden="true"></div>
    </div>
  `,
  styles: `
    .steel-app {
      position: relative;
      width: 100%;
    }

    .steel-main {
      position: relative;
    }

    .scroll-runway {
      width: 100%;
      height: 1100vh;
      pointer-events: none;
    }

    @media (max-width: 767px) {
      .scroll-runway {
        height: 900vh;
      }
    }
  `,
})
export class AppComponent implements AfterViewInit {
  @ViewChild('scrollRunway', { static: true })
  private readonly scrollRunwayRef!: ElementRef<HTMLDivElement>;

  private readonly timeline = inject(TimelineService);
  readonly state = this.timeline.state;

  ngAfterViewInit(): void {
    this.timeline.initScrollEngine(this.scrollRunwayRef.nativeElement);
  }
}
