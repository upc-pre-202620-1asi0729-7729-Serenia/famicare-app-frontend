import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../application/auth.service';

@Component({
  selector: 'app-register-view',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  styleUrls: ['../../styles/auth-shared.css'],
  template: `
    <div class="auth-page">
      <section class="auth-card" aria-labelledby="register-title">
        <h1 id="register-title" class="auth-title">Registro</h1>

        @if (errorMessage()) {
          <div class="auth-feedback error" style="margin-bottom: 16px;">
            {{ errorMessage() }}
          </div>
        }

        <form class="auth-form" (ngSubmit)="onSubmit()">
          <div class="auth-field">
            <input
              type="text"
              name="firstName"
              [(ngModel)]="firstName"
              placeholder="Nombres"
              class="auth-input"
              autocomplete="given-name"
              required
            />
          </div>

          <div class="auth-field">
            <input
              type="text"
              name="lastName"
              [(ngModel)]="lastName"
              placeholder="Apellidos"
              class="auth-input"
              autocomplete="family-name"
              required
            />
          </div>

          <div class="auth-field">
            <input
              [type]="birthDateInputType"
              name="birthDate"
              [(ngModel)]="birthDate"
              placeholder="Fecha de nacimiento"
              class="auth-input"
              (focus)="birthDateInputType = 'date'"
              (blur)="onBirthDateBlur()"
              required
            />
          </div>

          <div class="auth-field">
            <input
              type="email"
              name="email"
              [(ngModel)]="email"
              placeholder="E-mail"
              class="auth-input"
              autocomplete="email"
              required
            />
          </div>

          <div class="auth-field">
            <input
              type="email"
              name="confirmEmail"
              [(ngModel)]="confirmEmail"
              placeholder="Confirmar e-mail"
              class="auth-input"
              autocomplete="email"
              required
            />
          </div>

          <div class="auth-field">
            <input
              type="password"
              name="password"
              [(ngModel)]="password"
              placeholder="Contraseña"
              class="auth-input"
              autocomplete="new-password"
              required
            />
          </div>

          <div class="auth-field">
            <input
              type="password"
              name="confirmPassword"
              [(ngModel)]="confirmPassword"
              placeholder="Confirmar contraseña"
              class="auth-input"
              autocomplete="new-password"
              required
            />
          </div>

          <button type="submit" class="auth-submit-btn" [disabled]="isLoading()">
            {{ isLoading() ? 'Registrando...' : 'Registrarte' }}
          </button>
        </form>

        <div class="auth-footer">
          ¿Ya tienes cuenta?
          <a routerLink="/login" class="auth-link">Inicia sesión</a>
        </div>
      </section>
    </div>
  `,
})
export class RegisterViewComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  firstName = '';
  lastName = '';
  birthDate = '';
  birthDateInputType: 'text' | 'date' = 'text';
  email = '';
  confirmEmail = '';
  password = '';
  confirmPassword = '';
  isLoading = signal(false);
  errorMessage = signal('');

  onBirthDateBlur(): void {
    if (!this.birthDate) {
      this.birthDateInputType = 'text';
    }
  }

  onSubmit(): void {
    if (this.email.trim().toLowerCase() !== this.confirmEmail.trim().toLowerCase()) {
      this.errorMessage.set('Las direcciones de e-mails no coinciden.');
      return;
    }
    if (this.password !== this.confirmPassword) {
      this.errorMessage.set('Las contraseñas no coinciden.');
      return;
    }
    if (this.password.length < 6) {
      this.errorMessage.set('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    this.authService
      .signUp({
        firstName: this.firstName.trim(),
        lastName: this.lastName.trim(),
        birthDate: this.birthDate,
        email: this.email.trim(),
        password: this.password,
      })
      .subscribe({
        next: () => {
          this.isLoading.set(false);
          this.router.navigate(['/login']);
        },
        error: (err) => {
          this.isLoading.set(false);
          this.errorMessage.set(
            err.status === 409
              ? 'Este e-mail ya está registrado.'
              : 'No se pudo completar el registro. Verifica tus datos.',
          );
        },
      });
  }
}
