import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { I18nService } from '../../../../shared/services/i18n.service';
import { ActivityStore } from '../../../application/activity.store';
import { ElderlyProfileStore } from '../../../../care-network/application/elderly-profile.store';
import { IconComponent } from '../../../../shared/presentation/components/icon/icon.component';

@Component({
  selector: 'app-activity-view',
  standalone: true,
  imports: [CommonModule, IconComponent],
  template: `
    <div class="content">
      <div class="page-heading inner">
        <div>
          <p class="eyebrow">{{ i18n.t('activity.eyebrow') }}</p>
          <h1>{{ i18n.t('activity.title') }}</h1>
          <p>{{ i18n.t('activity.subtitle') }}</p>
        </div>
      </div>

      @if (!store.hasAssignedElder()) {
        <section class="card empty-state-card">
          <div class="empty-icon">
            <app-icon name="users" [size]="28"></app-icon>
          </div>
          <h3>{{ i18n.t('activity.emptyElderTitle') }}</h3>
          <p>{{ i18n.t('activity.emptyElderDesc') }}</p>
          <button class="primary-btn" (click)="goToAssignElder()">
            {{ i18n.t('activity.emptyElderCta') }}
          </button>
        </section>
      } @else if (!store.hasLinkedDevice()) {
        <section class="card empty-state-card">
          <div class="empty-icon">
            <app-icon name="watch" [size]="28"></app-icon>
          </div>
          <h3>{{ i18n.t('activity.emptyDeviceTitle') }}</h3>
          <p>{{ i18n.t('activity.emptyDeviceDesc') }}</p>
          <button class="primary-btn" (click)="goToDevices()">
            {{ i18n.t('activity.emptyDeviceCta') }}
          </button>
        </section>
      } @else {
        <div class="two-col">
          <section class="card chart-card">
            <h3>{{ i18n.t('activity.chartTitle') }}</h3>
            <p>
              {{ i18n.t('activity.avgStepsPrefix') }} {{ store.formattedSteps() }}
              {{ i18n.t('activity.avgStepsSuffix') }}
            </p>
            <div class="bars">
              @for (bar of store.bars(); track bar.key) {
                <div>
                  <span [style.height.%]="bar.percent"></span>
                  <small>{{ i18n.t(bar.key) }}</small>
                </div>
              }
            </div>
          </section>

          <section class="card routine-card">
            <h3>{{ i18n.t('activity.routinesTitle') }}</h3>
            <div>
              <span>{{ i18n.t('activity.activeTime') }}</span>
              <strong>{{ store.formattedActiveTime() }}</strong>
              <small>{{
                store.summary()?.activeTimeTrend ?? i18n.t('activity.noVariation')
              }}</small>
            </div>
            <div>
              <span>{{ i18n.t('activity.estimatedRest') }}</span>
              <strong>{{ store.formattedRestTime() }}</strong>
              <small>{{ store.summary()?.restStatus ?? i18n.t('activity.normal') }}</small>
            </div>
            <div>
              <span>{{ i18n.t('activity.outings') }}</span>
              <strong>{{ store.summary()?.weeklyOutings ?? 0 }}</strong>
              <small>{{ i18n.t('activity.thisWeek') }}</small>
            </div>
            <div>
              <span>{{ i18n.t('activity.unusualInactivity') }}</span>
              <strong>
                {{ store.summary()?.unusualInactivityEvents ?? 0 }}
                {{
                  (store.summary()?.unusualInactivityEvents ?? 0) === 1
                    ? i18n.t('activity.eventSingular')
                    : i18n.t('activity.eventPlural')
                }}
              </strong>
              <small>{{ i18n.t('activity.reviewed') }}</small>
            </div>
          </section>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .empty-state-card {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        padding: 48px 24px;
        gap: 12px;
      }
      .empty-icon {
        width: 56px;
        height: 56px;
        border-radius: 16px;
        background: rgba(27, 122, 94, 0.12);
        color: #1b7a5e;
        display: grid;
        place-items: center;
      }
      .empty-state-card h3 {
        margin: 4px 0 0;
      }
      .empty-state-card p {
        max-width: 440px;
        margin: 0 0 8px;
        opacity: 0.8;
      }
    `,
  ],
})
export class ActivityViewComponent implements OnInit {
  private router = inject(Router);
  i18n = inject(I18nService);
  store = inject(ActivityStore);
  elderlyStore = inject(ElderlyProfileStore);

  ngOnInit(): void {
    const elderId = this.elderlyStore.assignedElder()?.id;
    if (elderId) {
      this.store.refreshForElder(elderId);
    }
  }

  goToAssignElder(): void {
    this.router.navigate(['/care-network'], { queryParams: { action: 'assign' } });
  }

  goToDevices(): void {
    this.router.navigate(['/devices']);
  }
}
