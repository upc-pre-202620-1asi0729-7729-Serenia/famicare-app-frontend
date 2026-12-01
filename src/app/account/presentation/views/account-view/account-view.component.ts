import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { IconComponent } from '../../../../shared/presentation/components/icon/icon.component';
import { I18nService } from '../../../../shared/services/i18n.service';
import { SubscriptionsService } from '../../../application/subscriptions.service';
import { AuthService } from '../../../../iam/application/auth.service';
import { ElderlyProfileStore } from '../../../../care-network/application/elderly-profile.store';
import { SubscriptionModalComponent } from '../../components/subscription-modal/subscription-modal.component';

@Component({
  selector: 'app-account-view',
  standalone: true,
  imports: [CommonModule, IconComponent, SubscriptionModalComponent],
  template: `
    <div class="content">
      <div class="page-heading inner">
        <div>
          <p class="eyebrow">{{ i18n.t('account.eyebrow') }}</p>
          <h1>{{ i18n.t('account.title') }}</h1>
          <p>{{ i18n.t('account.subtitle') }}</p>
        </div>
      </div>

      <div class="two-col account">
        <section class="card">
          <h3>{{ i18n.t('account.details') }}</h3>
          <div class="account-profile">
            <div class="avatar big">
              {{ auth.currentUser()?.firstName?.slice(0, 1) ?? 'F'
              }}{{ auth.currentUser()?.lastName?.slice(0, 1) ?? 'C' }}
            </div>
            <div>
              <strong>
                {{ auth.currentUser()?.firstName ?? 'Usuario' }}
                {{ auth.currentUser()?.lastName ?? '' }}
              </strong>
              <span>{{ auth.currentUser()?.email ?? '' }}</span>
            </div>
            <button class="outline-btn" (click)="auth.openEditProfile()">
              {{ i18n.t('account.edit') }}
            </button>
          </div>
          <hr />
          <h3>{{ i18n.t('account.assignedElders') }}</h3>
          @if (elderlyStore.assignedElder(); as elder) {
            <div class="assigned" (click)="goToCareNetwork()" style="cursor: pointer;">
              <div class="avatar elder">{{ elderlyStore.elderInitials() }}</div>
              <div>
                <strong>{{ elder.fullName }}</strong>
                <span>{{ elder.age }} años · Perfil principal</span>
              </div>
              <app-icon name="arrow"></app-icon>
            </div>
          } @else {
            <div class="assigned" (click)="goToAssignElder()" style="cursor: pointer;">
              <div class="avatar elder">+</div>
              <div>
                <strong>{{ i18n.t('dashboard.assignSeniorTitle') }}</strong>
                <span>{{ i18n.t('dashboard.assignSeniorSubtitle') }}</span>
              </div>
              <app-icon name="arrow"></app-icon>
            </div>
          }
        </section>

        <section class="card plan-card">
          <span class="status-pill safe">
            {{
              subService.subscription().isCancelled
                ? 'Cancelado'
                : i18n.t('account.activePlanBadge')
            }}
          </span>
          <h2>{{ subService.subscription().planType }}</h2>
          <p>{{ i18n.t('account.planFeatures') }}</p>
          <strong class="price">
            S/ {{ subService.subscription().priceMonthly | number: '1.2-2' }}
            <small>{{ i18n.t('account.perMonth') }}</small>
          </strong>
          @if (subService.subscription().renewalDate; as renewDate) {
            <div class="renew"><app-icon name="check"></app-icon> Válido hasta {{ renewDate }}</div>
          } @else if (subService.subscription().planType === 'Free') {
            <div class="renew">
              <app-icon name="check"></app-icon> Plan gratuito activo · Sin cobros recurrentes
            </div>
          }
          @if (subService.subscription().savedCard; as card) {
            <div class="payment">
              <span>VISA</span>
              <div>
                <strong>•••• {{ card.cardNumber.slice(-4) }}</strong>
                <small>Vence {{ card.expDate }}</small>
              </div>
              <button class="text-btn" (click)="openModal('update-card')">
                {{ i18n.t('account.updateCard') }}
              </button>
            </div>
          }
          <button class="primary-btn" (click)="openModal('upgrade')">
            {{ i18n.t('account.changePlan') }}
          </button>
          @if (!subService.subscription().isCancelled && subService.subscriptionId()) {
            <button class="link-danger" (click)="subService.cancelSubscription()">
              {{ i18n.t('account.cancelSub') }}
            </button>
          }
        </section>
      </div>
    </div>

    @if (modalOpen()) {
      <app-subscription-modal
        [mode]="modalMode()"
        (close)="modalOpen.set(false)"
      ></app-subscription-modal>
    }
  `,
  styles: [
    `
      .two-col.account .account-profile {
        margin-top: 14px;
      }
      .two-col.account hr {
        border: none;
        border-top: 1px solid color-mix(in srgb, var(--muted) 22%, transparent);
        margin: 22px 0 20px;
      }
      .two-col.account .assigned {
        margin-top: 14px;
      }
    `,
  ],
})
export class AccountViewComponent {
  private router = inject(Router);
  i18n = inject(I18nService);
  auth = inject(AuthService);
  elderlyStore = inject(ElderlyProfileStore);
  subService = inject(SubscriptionsService);

  modalOpen = signal(false);
  modalMode = signal<'upgrade' | 'update-card'>('upgrade');

  openModal(mode: 'upgrade' | 'update-card'): void {
    this.modalMode.set(mode);
    this.modalOpen.set(true);
  }

  goToCareNetwork(): void {
    this.router.navigate(['/care-network']);
  }

  goToAssignElder(): void {
    this.router.navigate(['/care-network'], { queryParams: { action: 'assign' } });
  }
}
