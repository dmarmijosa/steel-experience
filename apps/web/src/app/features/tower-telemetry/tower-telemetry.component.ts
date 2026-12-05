import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { clamp, smoothstep } from '@steel/motion-engine';
import { I18nService } from '../../core/i18n.service';
import { ReducedMotionService } from '../../core/reduced-motion.service';
import { TimelineService } from '../../core/timeline.service';

@Component({
  selector: 'steel-tower-telemetry',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './tower-telemetry.component.html',
  styleUrl: './tower-telemetry.component.scss',
})
export class TowerTelemetryComponent {
  private readonly timeline = inject(TimelineService);
  private readonly reducedMotion = inject(ReducedMotionService);
  readonly i18n = inject(I18nService);

  private readonly state = this.timeline.state;

  readonly isDark = computed(() => this.state().skyPhase.nightWeight >= 0.45);

  readonly milestones = computed(() => {
    const labels = this.i18n.dict().tower.milestones;
    return this.state().telemetry.milestones.map((m) => ({
      ...m,
      label: labels[m.id],
    }));
  });

  readonly formattedDay = computed(() => {
    const day = Math.max(79, this.state().telemetry.currentDay);
    return String(day).padStart(3, '0');
  });

  readonly dayProgressPct = computed(() => clamp(this.state().telemetry.dayProgress) * 100);

  private readonly leftEnterT = computed(() => smoothstep(0.475, 0.512, this.state().progress));
  private readonly rightEnterT = computed(() => smoothstep(0.515, 0.545, this.state().progress));
  // Exit cleanly at 0.690 before S07 FloorplanHud enters at 0.692
  private readonly exitT = computed(() => smoothstep(0.672, 0.69, this.state().progress));

  readonly leftOpacity = computed(() => clamp(this.leftEnterT() * (1 - this.exitT())));

  readonly rightOpacity = computed(() => clamp(this.rightEnterT() * (1 - this.exitT())));

  readonly leftTransform = computed(() => {
    if (this.reducedMotion.prefersReducedMotion()) {
      return 'none';
    }
    const y = (1 - this.leftEnterT()) * 18 - this.exitT() * 18;
    return `translate3d(0, ${y.toFixed(1)}px, 0)`;
  });

  readonly rightTransform = computed(() => {
    if (this.reducedMotion.prefersReducedMotion()) {
      return 'none';
    }
    const y = (1 - this.rightEnterT()) * 18 - this.exitT() * 18;
    return `translate3d(0, ${y.toFixed(1)}px, 0)`;
  });
}
