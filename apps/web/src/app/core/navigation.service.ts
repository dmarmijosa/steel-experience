import { Injectable, computed, inject, signal } from '@angular/core';
import type { AnchorName } from '@steel/motion-engine';
import { TimelineService } from './timeline.service';

export interface NavItem {
  readonly id: Exclude<AnchorName, 'nivel09-extract'>;
  readonly label: string;
}

@Injectable({ providedIn: 'root' })
export class NavigationService {
  private readonly timeline = inject(TimelineService);
  private readonly _quoteModalOpen = signal(false);

  readonly navItems: readonly NavItem[] = [
    { id: 'obras', label: 'Obras' },
    { id: 'maquinaria', label: 'Maquinaria' },
    { id: 'planta', label: 'Planta' },
    { id: 'contacto', label: 'Contacto' },
  ];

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
