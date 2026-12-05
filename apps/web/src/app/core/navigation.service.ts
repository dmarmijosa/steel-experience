import { Injectable, computed, inject, signal } from '@angular/core';
import type { AnchorName } from '@steel/motion-engine';
import { I18nService } from './i18n.service';
import { TimelineService } from './timeline.service';

export interface NavItem {
  readonly id: Exclude<AnchorName, 'nivel09-extract'>;
  readonly label: string;
}

@Injectable({ providedIn: 'root' })
export class NavigationService {
  private readonly timeline = inject(TimelineService);
  private readonly i18n = inject(I18nService);
  private readonly _quoteModalOpen = signal(false);

  readonly navItems = computed<readonly NavItem[]>(() => {
    const items = this.i18n.dict().nav.items;
    return [
      { id: 'obras', label: items.obras },
      { id: 'maquinaria', label: items.maquinaria },
      { id: 'planta', label: items.planta },
      { id: 'contacto', label: items.contacto },
    ];
  });

  readonly quoteModalOpen = this._quoteModalOpen.asReadonly();

  readonly activeNavId = computed<NavItem['id'] | null>(() => {
    const scene = this.timeline.state().activeScene;
    switch (scene) {
      case 'S05':
      case 'S06':
        return 'obras';
      case 'S07':
        return 'planta';
      case 'S08':
        return 'maquinaria';
      case 'S09':
        return 'contacto';
      default:
        return null;
    }
  });

  navigateTo(anchor: NavItem['id']): void {
    this.timeline.scrollToAnchor(anchor);
  }

  scrollToTop(): void {
    this.timeline.scrollToProgress(0);
  }

  openQuoteModal(): void {
    this._quoteModalOpen.set(true);
  }

  closeQuoteModal(): void {
    this._quoteModalOpen.set(false);
  }

  toggleQuoteModal(): void {
    this._quoteModalOpen.update((open) => !open);
  }
}
