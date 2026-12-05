import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { clamp, easeOutPower4, inverseLerp } from '@steel/motion-engine';
import { I18nService } from '../../core/i18n.service';
import { NavigationService } from '../../core/navigation.service';
import { ReducedMotionService } from '../../core/reduced-motion.service';
import { TimelineService } from '../../core/timeline.service';
import { WebglCapabilityService } from '../../core/webgl-capability.service';

@Component({
  selector: 'steel-fleet-outro',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './fleet-outro.component.html',
  styleUrl: './fleet-outro.component.scss',
})
export class FleetOutroComponent {
  readonly nav = inject(NavigationService);
  readonly i18n = inject(I18nService);
  readonly webgl = inject(WebglCapabilityService);
  private readonly timeline = inject(TimelineService);
  private readonly reducedMotion = inject(ReducedMotionService);

  // Enters cleanly right after S08 exits at 0.954
  private readonly enterT = computed(() =>
    easeOutPower4(inverseLerp(0.954, 0.976, this.timeline.state().progress)),
  );

  readonly isVisible = computed(() => this.timeline.state().progress >= 0.953);

  readonly opacity = computed(() => clamp(this.enterT()));

  readonly headlineTransform = computed(() => {
    if (this.reducedMotion.prefersReducedMotion()) {
      return 'none';
    }
    const y = (1 - this.enterT()) * 24;
    return `translate3d(0, ${y.toFixed(1)}px, 0)`;
  });
}
