import { Component, EventEmitter, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { IconComponent } from '../icon/icon.component';
import { I18nService } from '../../../services/i18n.service';
import { AuthService } from '../../../../iam/application/auth.service';
import { ElderlyProfileStore } from '../../../../care-network/application/elderly-profile.store';
import { AlertsStore } from '../../../../alerts/application/alerts.store';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, IconComponent],
  template: `
    <header>
      <button
        class="icon-btn mobile-menu"
        (click)="openMenu.emit()"
        [attr.aria-label]="i18n.t('header.openMenu')"
      >
        <app-icon name="menu"></app-icon>
      </button>
      <div class="mobile-logo">
        <div class="logo-mark"><app-icon name="pulse" [size]="20"></app-icon></div>
      </div>

      @if (elderlyStore.assignedElder(); as elder) {
        <div class="profile-select" (click)="goToCareNetwork()" style="cursor: pointer;">
          <div class="avatar elder">{{ elderlyStore.elderInitials() }}</div>
          <div>
            <small>{{ i18n.t('header.caringFor') }}</small>
            <strong>{{ elder.fullName }}</strong>
          </div>
          <span class="chevron">⌄</span>
        </div>
      } @else {
        <div
          class="profile-select"
          (click)="goToAssignElder()"
          style="cursor: pointer;"
          [title]="i18n.t('header.assignSeniorCta')"
        >
          <div class="avatar elder">+</div>
          <div>
            <small>{{ i18n.t('header.caringFor') }}</small>
            <strong>{{ i18n.t('header.assignSeniorCta') }}</strong>
          </div>
        </div>
      }

      <button
        class="notification"
        (click)="goToAlerts()"
        [attr.aria-label]="i18n.t('header.notifications')"
      >
        <app-icon name="bell"></app-icon>
        @if (alertsStore.pendingAlertsCount() > 0) {
          <i>{{ alertsStore.pendingAlertsCount() }}</i>
        }
      </button>
      <div class="user-profile">
        <div class="avatar">
          {{ auth.currentUser()?.firstName?.slice(0, 1) ?? 'F'
          }}{{ auth.currentUser()?.lastName?.slice(0, 1) ?? 'C' }}
        </div>
        <div>
          <strong>
            {{ auth.currentUser()?.firstName ?? 'Cuidador' }}
            {{ auth.currentUser()?.lastName ?? '' }}
          </strong>
          <small>{{ i18n.t('header.role') }}</small>
        </div>
      </div>
    </header>
  `,
})
export class HeaderComponent {
  @Output() openMenu = new EventEmitter<void>();
  private router = inject(Router);
  i18n = inject(I18nService);
  auth = inject(AuthService);
  elderlyStore = inject(ElderlyProfileStore);
  alertsStore = inject(AlertsStore);

  goToAlerts(): void {
    this.router.navigate(['/alerts']);
  }

  goToCareNetwork(): void {
    this.router.navigate(['/care-network']);
  }

  goToAssignElder(): void {
    this.router.navigate(['/care-network'], { queryParams: { action: 'assign' } });
  }
}
