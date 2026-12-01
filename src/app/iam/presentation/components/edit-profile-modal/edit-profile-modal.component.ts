import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../application/auth.service';

@Component({
  selector: 'app-edit-profile-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="profile-modal-backdrop" (click)="auth.closeEditProfile()">
      <div class="profile-modal-box" (click)="$event.stopPropagation()">
        <p class="eyebrow">MI CUENTA</p>
        <h2>Editar perfil</h2>
        <p class="sub">Actualiza tus datos personales y credenciales de acceso.</p>

        @if (errorMessage()) {
          <div class="feedback-banner error">{{ errorMessage() }}</div>
        }
        @if (successMessage()) {
          <div class="feedback-banner success">{{ successMessage() }}</div>
        }

        <form (ngSubmit)="onSubmit()">
          <div class="row-2">
            <label>
              <span>Nombres</span>
              <input
                type="text"
                name="firstName"
                [(ngModel)]="firstName"
                maxlength="100"
                required
              />
            </label>

            <label>
              <span>Apellidos</span>
              <input type="text" name="lastName" [(ngModel)]="lastName" maxlength="100" required />
            </label>
          </div>

          <label>
            <span>Fecha de nacimiento</span>
            <input type="date" name="birthDate" [(ngModel)]="birthDate" />
          </label>

          <label>
            <span>Correo electrónico</span>
            <input type="email" name="email" [(ngModel)]="email" maxlength="150" required />
          </label>

          <label>
            <span>Nueva contraseña (opcional)</span>
            <input
              type="password"
              name="password"
              [(ngModel)]="password"
              placeholder="Dejar en blanco para mantener la actual"
              autocomplete="new-password"
            />
          </label>

          <div class="actions">
            <button type="button" class="wide-secondary" (click)="auth.closeEditProfile()">
              Cancelar
            </button>
            <button type="submit" class="primary-btn" [disabled]="isSaving()">
              {{ isSaving() ? 'Guardando...' : 'Guardar cambios' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [
    `
      .profile-modal-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 20, 0.55);
        display: grid;
        place-items: center;
        padding: 20px;
        z-index: 1300;
      }
      .profile-modal-box {
        width: 100%;
        max-width: 460px;
        background: #ffffff;
        color: #14211b;
        border-radius: 16px;
        padding: 26px;
        box-shadow: 0 20px 45px rgba(0, 0, 0, 0.24);
      }
      :host-context(.dark) .profile-modal-box,
      :host-context([data-theme='dark']) .profile-modal-box {
        background: #16241e;
        color: #eef5f1;
        border: 1px solid color-mix(in srgb, var(--muted) 25%, transparent);
      }
      .profile-modal-box h2 {
        margin: 4px 0 6px;
        font-size: 22px;
      }
      .sub {
        margin: 0 0 18px;
        font-size: 13.5px;
        color: var(--muted);
      }
      form {
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .row-2 {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
      }
      label {
        display: flex;
        flex-direction: column;
        gap: 6px;
        font-size: 13px;
        font-weight: 600;
      }
      input {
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
      .feedback-banner {
        padding: 10px 12px;
        border-radius: 8px;
        font-size: 13px;
        margin-bottom: 12px;
      }
      .feedback-banner.error {
        background: #fee2e2;
        color: #991b1b;
      }
      .feedback-banner.success {
        background: #dcfce7;
        color: #166534;
      }
    `,
  ],
})
export class EditProfileModalComponent implements OnInit {
  auth = inject(AuthService);

  firstName = '';
  lastName = '';
  birthDate = '';
  email = '';
  password = '';

  isSaving = signal(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  ngOnInit(): void {
    const current = this.auth.currentUser();
    if (!current) return;

    this.firstName = current.firstName;
    this.lastName = current.lastName;
    this.email = current.email;

    this.auth.getUserProfile(current.id).subscribe({
      next: (details) => {
        this.firstName = details.firstName;
        this.lastName = details.lastName;
        this.birthDate = details.birthDate ?? '';
        this.email = details.email;
      },
    });
  }

  onSubmit(): void {
    const current = this.auth.currentUser();
    if (!current) return;

    if (!this.firstName.trim() || !this.lastName.trim() || !this.email.trim()) {
      this.errorMessage.set('Completa tus nombres, apellidos y correo electrónico.');
      return;
    }
    if (this.password && this.password.length < 6) {
      this.errorMessage.set('La nueva contraseña debe tener al menos 6 caracteres.');
      return;
    }

    this.isSaving.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    this.auth
      .updateProfile(current.id, {
        firstName: this.firstName.trim(),
        lastName: this.lastName.trim(),
        birthDate: this.birthDate || undefined,
        email: this.email.trim(),
        password: this.password.trim() || undefined,
      })
      .subscribe({
        next: () => {
          this.isSaving.set(false);
          this.password = '';
          this.successMessage.set('Perfil actualizado correctamente.');
          setTimeout(() => this.auth.closeEditProfile(), 700);
        },
        error: (err) => {
          this.isSaving.set(false);
          this.errorMessage.set(
            err.status === 409
              ? 'Este correo electrónico ya está en uso por otra cuenta.'
              : 'No se pudieron guardar los cambios. Verifica tus datos.',
          );
        },
      });
  }
}
