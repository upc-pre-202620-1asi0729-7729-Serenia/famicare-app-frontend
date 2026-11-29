import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CreateElderlyProfilePayload } from '../../../application/elderly-profile.store';

@Component({
  selector: 'app-assign-elderly-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="modal-backdrop" (click)="close.emit()">
      <div class="modal-box" (click)="$event.stopPropagation()">
        <p class="eyebrow">PERFIL DEL ADULTO MAYOR</p>
        <h2>Asignar adulto mayor</h2>
        <p class="sub">Registra los datos de la persona a quien vas a cuidar para iniciar.</p>

        @if (errorMessage) {
          <div class="error-banner">{{ errorMessage }}</div>
        }

        <form (ngSubmit)="submit()">
          <label>
            <span>Nombre completo</span>
            <input
              type="text"
              name="fullName"
              [(ngModel)]="fullName"
              placeholder="Ej. Carlos Mendoza"
              maxlength="150"
              required
            />
          </label>

          <label>
            <span>Edad (40 - 120 años)</span>
            <input
              type="number"
              name="age"
              [(ngModel)]="age"
              min="40"
              max="120"
              placeholder="78"
              required
            />
          </label>

          <label>
            <span>Notas médicas o rutina (opcional)</span>
            <textarea
              name="medicalNotes"
              [(ngModel)]="medicalNotes"
              rows="3"
              maxlength="500"
              placeholder="Ej. Hipertensión controlada, caminatas matutinas"
            ></textarea>
          </label>

          <div class="actions">
            <button type="button" class="wide-secondary" (click)="close.emit()">Cancelar</button>
            <button type="submit" class="primary-btn" [disabled]="isSaving">
              {{ isSaving ? 'Guardando...' : 'Guardar y asignar' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [
    `
      .modal-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 20, 0.55);
        display: grid;
        place-items: center;
        padding: 20px;
        z-index: 1200;
      }
      .modal-box {
        width: 100%;
        max-width: 440px;
        background: #ffffff;
        color: #14211b;
        border-radius: 16px;
        padding: 26px;
        box-shadow: 0 20px 45px rgba(0, 0, 0, 0.22);
      }
      :host-context(.dark) .modal-box,
      :host-context([data-theme='dark']) .modal-box {
        background: #16241e;
        color: #eef5f1;
        border: 1px solid color-mix(in srgb, var(--muted) 25%, transparent);
      }
      .modal-box h2 {
        margin: 4px 0 6px;
        font-size: 22px;
      }
      .sub {
        margin: 0 0 18px;
        font-size: 13.5px;
        color: var(--muted, #5f6f67);
      }
      form {
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      label {
        display: flex;
        flex-direction: column;
        gap: 6px;
        font-size: 13px;
        font-weight: 600;
      }
      input,
      textarea {
        padding: 10px 12px;
        border-radius: 10px;
        border: 1px solid color-mix(in srgb, var(--muted) 30%, transparent);
        background: color-mix(in srgb, var(--muted) 7%, transparent);
        color: inherit;
        font-family: inherit;
        font-size: 14px;
      }
      .actions {
        display: flex;
        gap: 10px;
        margin-top: 8px;
      }
      .actions button {
        flex: 1;
      }
      .error-banner {
        background: #fee2e2;
        color: #991b1b;
        padding: 10px 12px;
        border-radius: 8px;
        font-size: 13px;
        margin-bottom: 12px;
      }
    `,
  ],
})
export class AssignElderlyModalComponent {
  @Input() isSaving = false;
  @Input() errorMessage: string | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() created = new EventEmitter<CreateElderlyProfilePayload>();

  fullName = '';
  age: number | null = null;
  medicalNotes = '';

  submit(): void {
    if (!this.fullName.trim() || !this.age || this.age < 40 || this.age > 120) {
      return;
    }
    this.created.emit({
      fullName: this.fullName.trim(),
      age: Number(this.age),
      medicalNotes: this.medicalNotes.trim() || undefined,
    });
  }
}
