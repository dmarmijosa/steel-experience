import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewChild,
  inject,
} from '@angular/core';
import { I18nService } from './core/i18n.service';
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
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements AfterViewInit {
  @ViewChild('scrollRunway', { static: true })
  private readonly scrollRunwayRef!: ElementRef<HTMLDivElement>;

  private readonly timeline = inject(TimelineService);
  readonly i18n = inject(I18nService);
  readonly state = this.timeline.state;

  ngAfterViewInit(): void {
    this.timeline.initScrollEngine(this.scrollRunwayRef.nativeElement);
  }
}
