import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { clamp, easeOutPower4, inverseLerp, smoothstep } from '@steel/motion-engine';
import { I18nService } from '../../core/i18n.service';
import { NavigationService } from '../../core/navigation.service';
import { ReducedMotionService } from '../../core/reduced-motion.service';
import { TimelineService } from '../../core/timeline.service';

@Component({
  selector: 'steel-spec-band',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './steel-spec-band.component.html',
  styleUrl: './steel-spec-band.component.scss',
})
export class SteelSpecBandComponent {
  readonly nav = inject(NavigationService);
  readonly i18n = inject(I18nService);
  readonly reducedMotion = inject(ReducedMotionService);
  private readonly timeline = inject(TimelineService);

  private readonly enterT = computed(() =>
    easeOutPower4(inverseLerp(0.108, 0.144, this.timeline.state().progress)),
  );

  private readonly exitT = computed(() =>
    smoothstep(0.218, 0.234, this.timeline.state().progress),
  );

  readonly isVisible = computed(() => {
    const p = this.timeline.state().progress;
    return p >= 0.106 && p <= 0.236;
  });

  readonly bandOpacity = computed(() => clamp(this.enterT() * (1 - this.exitT())));

  readonly bandTransform = computed(() => {
    if (this.reducedMotion.prefersReducedMotion()) {
      return 'none';
    }
    const yPct = (1 - this.enterT()) * 100;
    const xPct = -this.exitT() * 10;
    return `translate3d(${xPct.toFixed(2)}%, ${yPct.toFixed(2)}%, 0)`;
  });
}
