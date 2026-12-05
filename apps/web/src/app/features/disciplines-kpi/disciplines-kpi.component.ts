import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { clamp, easeOutPower4, inverseLerp, smoothstep } from '@steel/motion-engine';
import { I18nService } from '../../core/i18n.service';
import { NavigationService } from '../../core/navigation.service';
import { ReducedMotionService } from '../../core/reduced-motion.service';
import { TimelineService } from '../../core/timeline.service';

@Component({
  selector: 'steel-disciplines-kpi',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './disciplines-kpi.component.html',
  styleUrl: './disciplines-kpi.component.scss',
})
export class DisciplinesKpiComponent {
  readonly nav = inject(NavigationService);
  readonly i18n = inject(I18nService);
  readonly reducedMotion = inject(ReducedMotionService);
  private readonly timeline = inject(TimelineService);

  readonly kpis = computed(() => this.timeline.state().telemetry.kpis);

  private readonly enterT = computed(() =>
    smoothstep(0.234, 0.252, this.timeline.state().progress),
  );

  private readonly dropOutT = computed(() =>
    easeOutPower4(inverseLerp(0.328, 0.354, this.timeline.state().progress)),
  );

  // Sequential non-overlapping sub-beat handoff (S03a exits before S03b enters)
  private readonly disciplinesExitT = computed(() =>
    smoothstep(0.278, 0.291, this.timeline.state().progress),
  );

  private readonly kpiEnterT = computed(() =>
    smoothstep(0.291, 0.306, this.timeline.state().progress),
  );

  readonly isVisible = computed(() => {
    const p = this.timeline.state().progress;
    return p >= 0.233 && p <= 0.356;
  });

  readonly bandOpacity = computed(() => clamp(this.enterT() * (1 - this.dropOutT())));

  readonly bandTransform = computed(() => {
    if (this.reducedMotion.prefersReducedMotion()) {
      return 'none';
    }
    const xPct = (1 - this.enterT()) * 8;
    const yPct = this.dropOutT() * 100;
    return `translate3d(${xPct.toFixed(2)}%, ${yPct.toFixed(2)}%, 0)`;
  });

  readonly disciplinesOpacity = computed(() => clamp(1 - this.disciplinesExitT()));
  readonly kpiOpacity = computed(() => clamp(this.kpiEnterT()));

  readonly disciplinesTransform = computed(() => {
    if (this.reducedMotion.prefersReducedMotion()) {
      return 'none';
    }
    const x = -this.disciplinesExitT() * 28;
    return `translate3d(${x.toFixed(1)}px, 0, 0)`;
  });

  readonly kpiTransform = computed(() => {
    if (this.reducedMotion.prefersReducedMotion()) {
      return 'none';
    }
    const x = (1 - this.kpiEnterT()) * 28;
    return `translate3d(${x.toFixed(1)}px, 0, 0)`;
  });
}
