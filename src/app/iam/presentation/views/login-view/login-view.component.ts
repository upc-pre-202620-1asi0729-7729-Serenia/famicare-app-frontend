import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../application/auth.service';

@Component({
  selector: 'app-login-view',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  styleUrls: ['../../styles/auth-shared.css'],
  template: `
    <div class="auth-page">
      <section class="auth-card" aria-labelledby="login-title">
        <div class="brand-header">
          <div class="brand-icon" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path
                d="M3 12H7.5L10 6.5L14 17.5L16.5 12H21"
                stroke="#FFFFFF"
                stroke-width="2.4"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </div>
          <span class="brand-text">
            <span class="brand-fami">Fami</span><span class="brand-care">Care</span>
          </span>
        </div>

        <h1 id="login-title" class="auth-title">Iniciar sesión</h1>

        @if (errorMessage()) {
          <div class="auth-feedback error" style="margin-bottom: 16px;">
            {{ errorMessage() }}
          </div>
        }

        <form class="auth-form" (ngSubmit)="onSubmit()">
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
              type="password"
              name="password"
              [(ngModel)]="password"
              placeholder="Contraseña"
              class="auth-input"
              autocomplete="current-password"
              required
            />
          </div>

          <label class="remember-row">
            <input type="checkbox" name="rememberMe" [(ngModel)]="rememberMe" />
            <span>Recordar inicio de sesión</span>
          </label>

          <button type="submit" class="auth-submit-btn" [disabled]="isLoading()">
            {{ isLoading() ? 'Ingresando...' : 'Ingresar' }}
          </button>
        </form>

        <div class="auth-footer">
          <div>
            ¿Olvidaste tu contraseña?
            <a routerLink="/reset-password" class="auth-link">Ingresa aquí</a>
          </div>
          <div>
            ¿Aún no tienes cuenta?
            <a routerLink="/register" class="auth-link">Regístrate</a>
          </div>
        </div>
      </section>
    </div>
  `,
})
export class LoginViewComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  email = '';
  password = '';
  rememberMe = false;
  isLoading = signal(false);
  errorMessage = signal('');

  onSubmit(): void {
    if (!this.email.trim() || !this.password.trim()) {
      this.errorMessage.set('Completa tu e-mail y contraseña.');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    this.authService
      .signIn({ email: this.email.trim(), password: this.password }, this.rememberMe)
      .subscribe({
        next: () => {
          this.isLoading.set(false);
          this.router.navigate(['/']);
        },
        error: () => {
          this.isLoading.set(false);
          this.errorMessage.set('Correo o contraseña incorrectos.');
        },
      });
  }
}
