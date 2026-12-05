import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { I18nService } from '../../core/i18n.service';
import { NavigationService } from '../../core/navigation.service';
import { TimelineService } from '../../core/timeline.service';

@Component({
  selector: 'steel-top-nav',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './top-nav.component.html',
  styleUrl: './top-nav.component.scss',
})
export class TopNavComponent {
  readonly nav = inject(NavigationService);
  readonly i18n = inject(I18nService);
  private readonly timeline = inject(TimelineService);

  readonly state = this.timeline.state;

  onBrandClick(event: MouseEvent): void {
    event.preventDefault();
    this.nav.scrollToTop();
  }
}
