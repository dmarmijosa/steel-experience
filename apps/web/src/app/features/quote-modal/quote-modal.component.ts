import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  ViewChild,
  effect,
  inject,
  signal,
} from '@angular/core';
import { I18nService, type TranslationKey } from '../../core/i18n.service';
import { NavigationService } from '../../core/navigation.service';

interface QuoteFormState {
  name: string;
  company: string;
  email: string;
  phone: string;
  scope: string;
  message: string;
}

interface QuoteFormErrors {
  name?: TranslationKey;
  email?: TranslationKey;
  message?: TranslationKey;
}

@Component({
  selector: 'steel-quote-modal',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './quote-modal.component.html',
  styleUrl: './quote-modal.component.scss',
})
export class QuoteModalComponent {
  @ViewChild('dialogEl') private dialogRef?: ElementRef<HTMLDivElement>;
  @ViewChild('firstInput') private firstInputRef?: ElementRef<HTMLInputElement>;

  readonly nav = inject(NavigationService);
  readonly i18n = inject(I18nService);

  readonly form = signal<QuoteFormState>({
    name: '',
    company: '',
    email: '',
    phone: '',
    scope: 'acero',
    message: '',
  });

  readonly errors = signal<QuoteFormErrors>({});
  readonly submitted = signal(false);
  readonly referenceCode = signal('300-2026');

  private previouslyFocused: HTMLElement | null = null;

  constructor() {
    effect(() => {
      if (this.nav.quoteModalOpen()) {
        this.previouslyFocused =
          typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
            ? document.activeElement
            : null;
        this.submitted.set(false);
        this.errors.set({});
        queueMicrotask(() => {
          this.firstInputRef?.nativeElement.focus();
        });
      } else if (this.previouslyFocused) {
        this.previouslyFocused.focus();
        this.previouslyFocused = null;
      }
    });
  }

  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (!this.nav.quoteModalOpen()) {
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      this.close();
      return;
    }
    if (event.key === 'Tab') {
      this.trapFocus(event);
    }
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.close();
    }
  }

  updateField(field: keyof QuoteFormState, event: Event): void {
    const target = event.target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
    this.form.update((prev) => ({ ...prev, [field]: target.value }));
    if (field === 'name' || field === 'email' || field === 'message') {
      this.errors.update((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  onSubmit(event: Event): void {
    event.preventDefault();
    const current = this.form();
    const nextErrors: QuoteFormErrors = {};

    if (current.name.trim().length < 2) {
      nextErrors.name = 'quoteModal.errors.name';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(current.email.trim())) {
      nextErrors.email = 'quoteModal.errors.email';
    }
    if (current.message.trim().length < 10) {
      nextErrors.message = 'quoteModal.errors.message';
    }

    if (Object.keys(nextErrors).length > 0) {
      this.errors.set(nextErrors);
      return;
    }

    const hash = Math.abs(
      Array.from(current.email + current.name).reduce(
        (acc, char) => (acc * 31 + char.charCodeAt(0)) | 0,
        7,
      ),
    );
    this.referenceCode.set(String(1000 + (hash % 9000)));
    this.submitted.set(true);
  }

  close(): void {
    this.nav.closeQuoteModal();
  }

  private trapFocus(event: KeyboardEvent): void {
    const dialog = this.dialogRef?.nativeElement;
    if (!dialog) {
      return;
    }
    const focusables = Array.from(
      dialog.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((el) => !el.hasAttribute('disabled'));

    if (focusables.length === 0) {
      return;
    }

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;

    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }
}
