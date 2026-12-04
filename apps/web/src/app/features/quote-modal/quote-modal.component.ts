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
  name?: string;
  email?: string;
  message?: string;
}

@Component({
  selector: 'steel-quote-modal',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (nav.quoteModalOpen()) {
      <div
        class="modal-backdrop"
        (click)="onBackdropClick($event)"
        role="presentation"
      >
        <div
          #dialogEl
          class="modal-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quote-modal-title"
          tabindex="-1"
        >
          <div class="modal-header">
            <div>
              <p class="micro-eyebrow modal-eyebrow">NIVEL · GRUPO CONSTRUCTOR</p>
              <h2 id="quote-modal-title" class="modal-title">Pide presupuesto</h2>
            </div>
            <button
              type="button"
              class="modal-close"
              (click)="close()"
              aria-label="Cerrar diálogo de presupuesto"
            >
              ✕
            </button>
          </div>

          @if (submitted()) {
            <div class="modal-success" role="status" aria-live="polite">
              <div class="success-badge" aria-hidden="true">✓</div>
              <h3>Solicitud registrada</h3>
              <p>
                Nuestro equipo técnico en la Costa del Sol revisará los detalles de tu obra y se
                pondrá en contacto en menos de 24 horas laborables.
              </p>
              <p class="success-ref tabular-nums">REF: NVL-{{ referenceCode() }}</p>
              <button type="button" class="btn-primary" (click)="close()">
                Volver a la experiencia
              </button>
            </div>
          } @else {
            <form class="modal-form" (submit)="onSubmit($event)" novalidate>
              <div class="field-grid">
                <label class="field">
                  <span class="field-label">Nombre y apellidos *</span>
                  <input
                    #firstInput
                    type="text"
                    name="name"
                    [value]="form().name"
                    (input)="updateField('name', $event)"
                    placeholder="Ej. Carlos Mendoza"
                    autocomplete="name"
                    required
                    [attr.aria-invalid]="errors().name ? 'true' : null"
                  />
                  @if (errors().name) {
                    <span class="field-error" role="alert">{{ errors().name }}</span>
                  }
                </label>

                <label class="field">
                  <span class="field-label">Empresa / Promotora</span>
                  <input
                    type="text"
                    name="company"
                    [value]="form().company"
                    (input)="updateField('company', $event)"
                    placeholder="Promociones Costa S.L."
                    autocomplete="organization"
                  />
                </label>

                <label class="field">
                  <span class="field-label">Correo electrónico *</span>
                  <input
                    type="email"
                    name="email"
                    [value]="form().email"
                    (input)="updateField('email', $event)"
                    placeholder="nombre@empresa.es"
                    autocomplete="email"
                    required
                    [attr.aria-invalid]="errors().email ? 'true' : null"
                  />
                  @if (errors().email) {
                    <span class="field-error" role="alert">{{ errors().email }}</span>
                  }
                </label>

                <label class="field">
                  <span class="field-label">Teléfono</span>
                  <input
                    type="tel"
                    name="phone"
                    [value]="form().phone"
                    (input)="updateField('phone', $event)"
                    placeholder="+34 600 000 000"
                    autocomplete="tel"
                  />
                </label>
              </div>

              <label class="field">
                <span class="field-label">Disciplina principal</span>
                <select
                  name="scope"
                  [value]="form().scope"
                  (change)="updateField('scope', $event)"
                >
                  <option value="acero">Estructuras de acero (S355)</option>
                  <option value="hormigon">Hormigón armado y cimentación</option>
                  <option value="obra-civil">Obra civil e infraestructuras</option>
                  <option value="llave-en-mano">Edificio residencial llave en mano</option>
                </select>
              </label>

              <label class="field">
                <span class="field-label">Detalles del proyecto (ubicación, plazos, m²) *</span>
                <textarea
                  name="message"
                  rows="3"
                  [value]="form().message"
                  (input)="updateField('message', $event)"
                  placeholder="Describe brevemente el solar, superficie estimada o fase de obra..."
                  required
                  [attr.aria-invalid]="errors().message ? 'true' : null"
                ></textarea>
                @if (errors().message) {
                  <span class="field-error" role="alert">{{ errors().message }}</span>
                }
              </label>

              <div class="modal-actions">
                <button type="button" class="btn-ghost" (click)="close()">Cancelar</button>
                <button type="submit" class="btn-primary">
                  Enviar solicitud
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </form>
          }
        </div>
      </div>
    }
  `,
  styles: `
    .modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: var(--z-modal);
      display: grid;
      place-items: center;
      padding: var(--space-4);
      background: rgba(12, 15, 26, 0.78);
      backdrop-filter: blur(8px);
    }

    .modal-dialog {
      width: 100%;
      max-width: 580px;
      max-height: 90dvh;
      overflow-y: auto;
      background: var(--color-steel-900);
      color: var(--color-white);
      border: 1px solid var(--border-hairline-dark);
      border-radius: var(--radius-md);
      padding: var(--space-5);
      box-shadow: 0 28px 64px rgba(0, 0, 0, 0.45);
    }

    .modal-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: var(--space-3);
      padding-bottom: var(--space-4);
      border-bottom: 1px solid var(--border-hairline-dark);
      margin-bottom: var(--space-4);
    }

    .modal-eyebrow {
      color: var(--color-signal-red);
      margin-bottom: var(--space-1);
    }

    .modal-title {
      font-family: var(--font-display);
      font-size: 1.75rem;
      font-weight: 700;
      letter-spacing: -0.02em;
      line-height: 1.1;
    }

    .modal-close {
      width: 36px;
      height: 36px;
      display: grid;
      place-items: center;
      border: 1px solid var(--border-hairline-dark);
      border-radius: var(--radius-sm);
      background: transparent;
      color: var(--color-white);
      cursor: pointer;
      transition: background-color var(--duration-fast) ease;

      &:hover {
        background: rgba(255, 255, 255, 0.1);
      }
    }

    .modal-form {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
    }

    .field-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: var(--space-3);
    }

    .field {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .field-label {
      font-size: 0.75rem;
      font-weight: 500;
      color: var(--color-steel-200);
    }

    input,
    select,
    textarea {
      width: 100%;
      padding: 10px 12px;
      background: var(--color-steel-800);
      border: 1px solid var(--border-hairline-dark);
      border-radius: var(--radius-sm);
      color: var(--color-white);
      font-size: 0.875rem;
      transition: border-color var(--duration-fast) ease;

      &::placeholder {
        color: var(--color-steel-400);
      }

      &:focus {
        border-color: var(--color-forge-orange);
        outline: none;
      }
    }

    textarea {
      resize: vertical;
      min-height: 84px;
    }

    .field-error {
      font-size: 0.75rem;
      color: #ff7b6b;
    }

    .modal-actions {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: var(--space-3);
      margin-top: var(--space-2);
      padding-top: var(--space-3);
      border-top: 1px solid var(--border-hairline-dark);
    }

    .btn-ghost,
    .btn-primary {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      padding: 10px 18px;
      border-radius: var(--radius-pill);
      font-size: var(--text-nav);
      font-weight: 600;
      cursor: pointer;
      transition:
        background-color var(--duration-fast) ease,
        transform var(--duration-fast) ease;
    }

    .btn-ghost {
      background: transparent;
      border: 1px solid var(--border-hairline-dark);
      color: var(--color-steel-200);

      &:hover {
        background: rgba(255, 255, 255, 0.08);
      }
    }

    .btn-primary {
      background: var(--color-signal-red);
      border: none;
      color: var(--color-white);

      &:hover {
        background: var(--color-signal-red-hover);
        transform: translateY(-1px);
      }
    }

    .modal-success {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: var(--space-3);
      padding: var(--space-3) 0;

      h3 {
        font-family: var(--font-display);
        font-size: 1.375rem;
      }

      p {
        color: var(--color-steel-200);
        line-height: 1.5;
      }
    }

    .success-badge {
      width: 40px;
      height: 40px;
      display: grid;
      place-items: center;
      border-radius: var(--radius-sm);
      background: var(--color-signal-red);
      color: var(--color-white);
      font-weight: 700;
      font-size: 1.25rem;
    }

    .success-ref {
      font-family: var(--font-mono);
      font-size: var(--text-micro);
      letter-spacing: 0.1em;
      color: var(--color-forge-orange);
    }

    @media (max-width: 639px) {
      .modal-dialog {
        padding: var(--space-4);
      }

      .field-grid {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class QuoteModalComponent {
  @ViewChild('dialogEl') private dialogRef?: ElementRef<HTMLDivElement>;
  @ViewChild('firstInput') private firstInputRef?: ElementRef<HTMLInputElement>;

  readonly nav = inject(NavigationService);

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
      nextErrors.name = 'Introduce tu nombre completo.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(current.email.trim())) {
      nextErrors.email = 'Introduce un correo electrónico válido.';
    }
    if (current.message.trim().length < 10) {
      nextErrors.message = 'Añade al menos 10 caracteres sobre tu proyecto.';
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
