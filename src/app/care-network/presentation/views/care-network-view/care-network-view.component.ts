import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { InviteCaregiverModalComponent } from '../../components/invite-caregiver-modal/invite-caregiver-modal.component';
import { AssignElderlyModalComponent } from '../../components/assign-elderly-modal/assign-elderly-modal.component';
import { CareNetworkStore } from '../../../application/care-network.store';
import { CreateElderlyProfilePayload, ElderlyProfileStore } from '../../../application/elderly-profile.store';
import { I18nService } from '../../../../shared/services/i18n.service';

@Component({
  selector: 'app-care-network-view',
  standalone: true,
  imports: [CommonModule, InviteCaregiverModalComponent, AssignElderlyModalComponent],
  template: `
    <div class="content">
      <div class="page-heading inner">
        <div>
          <p class="eyebrow">{{ i18n.t('network.eyebrow') }}</p>
          <h1>{{ i18n.t('network.title') }}</h1>
          <p>
            @if (elderlyStore.assignedElder(); as elder) {
              {{ store.caregivers().length }} {{ i18n.t('network.activeCaregivers') }} ({{
                elder.fullName
              }})
            } @else {
              {{ i18n.t('dashboard.assignSeniorTitle') }}
            }
          </p>
        </div>

        @if (elderlyStore.assignedElder()) {
          <button class="primary-btn" (click)="openInviteModal()">
            {{ i18n.t('network.inviteBtn') }}
          </button>
        } @else {
          <button class="primary-btn" (click)="openAssignModal()">
            {{ i18n.t('dashboard.assignSeniorBtn') }}
          </button>
        }
      </div>

      @if (!elderlyStore.assignedElder()) {
        <section class="card empty-onboarding" (click)="openAssignModal()">
          <div class="avatar big elder">--</div>
          <h3>{{ i18n.t('dashboard.assignSeniorTitle') }}</h3>
          <p>{{ i18n.t('dashboard.assignSeniorSubtitle') }}</p>
          <button class="primary-btn" type="button">
            {{ i18n.t('dashboard.assignSeniorBtn') }}
          </button>
        </section>
      } @else {
        @if (elderlyStore.assignedElder(); as elder) {
          <section class="card elder-summary">
            <div class="avatar big elder">{{ elderlyStore.elderInitials() }}</div>
            <div class="elder-info">
              <span class="status-pill safe">ADULTO MAYOR ASIGNADO</span>
              <h3>{{ elder.fullName }}</h3>
              <p>
                {{ elder.age }} años · {{ elder.medicalNotes || 'Sin notas médicas adicionales' }}
              </p>
            </div>
          </section>
        }

        <div class="people-grid">
          @for (c of store.caregivers(); track c.id ?? c.name; let i = $index) {
            <section class="card person-card">
              <div [class]="'avatar big av' + (i % 3)">{{ c.initials }}</div>
              <span class="availability"><i></i>{{ c.availability }}</span>
              <h3>{{ c.name }}</h3>
              <p>{{ c.role }}</p>
              <hr />
              <small>{{ i18n.t('network.availability') }}</small>
              <strong>{{ c.schedule }}</strong>

              @if (c.id && c.status === 'PENDING') {
                <button class="primary-btn" (click)="store.acceptInvitation(c.id)">
                  Aceptar invitación
                </button>
              }
              @if (c.id && c.roleType !== 'ADMINISTRATOR') {
                <button class="wide-secondary" (click)="store.revokeAccess(c.id)">
                  Quitar acceso
                </button>
              } @else {
                <button class="wide-secondary" disabled>
                  {{ i18n.t('network.managePermissions') }}
                </button>
              }
            </section>
          }
        </div>
      }
    </div>

    @if (store.isInviteModalOpen()) {
      <app-invite-caregiver-modal
        [errorMessage]="store.errorMessage()"
        (close)="store.isInviteModalOpen.set(false)"
        (invited)="store.invite($event)"
      >
      </app-invite-caregiver-modal>
    }

    @if (isAssignModalOpen()) {
      <app-assign-elderly-modal
        [isSaving]="isSavingElder()"
        [errorMessage]="assignError()"
        (close)="isAssignModalOpen.set(false)"
        (created)="handleCreateElder($event)"
      >
      </app-assign-elderly-modal>
    }
  `,
  styles: [
    `
      .empty-onboarding {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        gap: 10px;
        padding: 40px 24px;
        cursor: pointer;
      }
      .elder-summary {
        display: flex;
        align-items: center;
        gap: 16px;
        margin-bottom: 20px;
      }
      .elder-info h3 {
        margin: 4px 0 2px;
      }
      .elder-info p {
        margin: 0;
        color: var(--muted);
        font-size: 13.5px;
      }
    `,
  ],
})
export class CareNetworkViewComponent implements OnInit {
  private route = inject(ActivatedRoute);
  i18n = inject(I18nService);
  store = inject(CareNetworkStore);
  elderlyStore = inject(ElderlyProfileStore);

  isAssignModalOpen = signal(false);
  isSavingElder = signal(false);
  assignError = signal<string | null>(null);

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      if (params.get('action') === 'assign' && !this.elderlyStore.assignedElder()) {
        this.openAssignModal();
      }
    });
  }

  openAssignModal(): void {
    this.assignError.set(null);
    this.isAssignModalOpen.set(true);
  }

  openInviteModal(): void {
    this.store.errorMessage.set(null);
    this.store.isInviteModalOpen.set(true);
  }

  handleCreateElder(payload: CreateElderlyProfilePayload): void {
    this.isSavingElder.set(true);
    this.assignError.set(null);

    this.elderlyStore.assignElder(payload).subscribe({
      next: (created) => {
        this.isSavingElder.set(false);
        this.isAssignModalOpen.set(false);
        this.store.registerPrimaryCaregiver(created.id);
      },
      error: () => {
        this.isSavingElder.set(false);
        this.assignError.set('No se pudo registrar el adulto mayor. Verifica los datos.');
      },
    });
  }
}
