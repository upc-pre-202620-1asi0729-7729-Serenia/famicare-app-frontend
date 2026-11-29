import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../application/auth.service';

@Component({
  selector: 'app-reset-password-view',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  styleUrls: ['../../styles/auth-shared.css'],
  template: `
    <div class="auth-page">
      <section class="auth-card" aria-labelledby="reset-title">
        <h1 id="reset-title" class="auth-title">Restablecer contraseña</h1>

        @if (feedbackMessage()) {
          <div class="auth-feedback success" style="margin-bottom: 16px;">
            {{ feedbackMessage() }}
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

          <button type="submit" class="auth-submit-btn" [disabled]="isLoading()">
            {{ isLoading() ? 'Enviando...' : 'Reestablecer' }}
          </button>
        </form>

        <div class="auth-footer">
          <a routerLink="/login" class="auth-link">Volver</a>
        </div>
      </section>
    </div>
  `,
})
export class ResetPasswordViewComponent {
  private authService = inject(AuthService);

  email = '';
  isLoading = signal(false);
  feedbackMessage = signal('');

  onSubmit(): void {
    if (!this.email.trim()) return;
    this.isLoading.set(true);

    this.authService.resetPassword({ email: this.email.trim() }).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.feedbackMessage.set(
          'Si el e-mail está registrado, recibiras instrucciones para restablecer tu contraseña.',
        );
      },
      error: () => {
        this.isLoading.set(false);
        this.feedbackMessage.set(
          'Si el e-mail está registrado, recibiras instrucciones para restablecer tu contraseña.',
        );
      },
    });
  }
}
