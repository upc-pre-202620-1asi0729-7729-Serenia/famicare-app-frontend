import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LeafletMapComponent } from '../../components/leaflet-map/leaflet-map.component';
import { IconComponent } from '../../../../shared/presentation/components/icon/icon.component';
import { MonitoringStore } from '../../../application/monitoring.store';
import { DevicesService } from '../../../../devices/application/devices.service';
import { ElderlyProfileStore } from '../../../../care-network/application/elderly-profile.store';
import { I18nService } from '../../../../shared/services/i18n.service';

@Component({
  selector: 'app-location-view',
  standalone: true,
  imports: [CommonModule, RouterLink, LeafletMapComponent, IconComponent],
  template: `
    <div class="content">
      <div class="page-heading inner">
        <div>
          <p class="eyebrow">{{ i18n.t('location.eyebrow') }}</p>
          <h1>
            {{ isHistory() ? i18n.t('location.historyTitle') : i18n.t('location.realtimeTitle') }}
          </h1>
          <p>
            {{
              isHistory()
                ? i18n.t('location.historySubtitle')
                : i18n.t('location.realtimeSubtitle') + ' (' + currentTime() + ')'
            }}
          </p>
        </div>
        @if (devicesService.currentDevice()) {
          <button class="primary-btn" (click)="toggleHistory()">
            {{ isHistory() ? i18n.t('location.btnReturn') : i18n.t('location.btnHistory') }}
          </button>
        }
      </div>

      @if (!devicesService.currentDevice()) {
        <section class="card locked-location" routerLink="/devices">
          <div class="lock-icon"><app-icon [name]="'watch'" [size]="32"></app-icon></div>
          <h2>{{ i18n.t('location.unlockDeviceTitle') }}</h2>
          <p>{{ i18n.t('location.unlockDeviceSubtitle') }}</p>
          <button type="button" class="primary-btn">
            {{ i18n.t('location.unlockDeviceBtn') }}
          </button>
        </section>
      } @else if (!isHistory()) {
        <div class="full-map-card">
          <app-leaflet-map [large]="true"></app-leaflet-map>

          <div class="floating-person">
            <div class="avatar elder">{{ elderlyStore.elderInitials() }}</div>
            <div>
              <small>{{ i18n.t('location.currentTag') }}</small>
              <strong>{{ elderlyStore.assignedElder()?.fullName ?? 'Adulto mayor' }}</strong>
              <span>{{ i18n.t('location.precision') }} 8 m</span>
            </div>
            <span class="status-pill safe">{{ i18n.t('location.inSafeZone') }}</span>
          </div>
        </div>
      } @else {
        <div class="split-layout">
          <section class="card route-panel">
            <div class="date-selector">
              ‹ <strong>{{ i18n.t('location.historyDateRange') }}</strong> ›
            </div>
            <div class="route-stats">
              <div>
                <strong>4,2 km</strong><span>{{ i18n.t('location.distance') }}</span>
              </div>
              <div>
                <strong>58 min</strong><span>{{ i18n.t('location.duration') }}</span>
              </div>
              <div>
                <strong>3</strong><span>{{ i18n.t('location.stops') }}</span>
              </div>
            </div>
            <h3>{{ i18n.t('location.routeHeading') }}</h3>
            @for (point of store.routePoints(); track point.time; let idx = $index) {
              <div class="timeline">
                <b>{{ idx + 1 }}</b>
                <div>
                  <small>{{ point.time }}</small>
                  <strong>{{ point.placeName }}</strong>
                  <span>{{ point.status }}</span>
                </div>
              </div>
            }
          </section>

          <app-leaflet-map [large]="true"></app-leaflet-map>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .locked-location {
        min-height: 360px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        gap: 10px;
        padding: 40px 24px;
        cursor: pointer;
      }
      .locked-location h2 {
        margin: 6px 0 0;
        font-size: 20px;
      }
      .locked-location p {
        margin: 0 0 10px;
        max-width: 440px;
        color: var(--muted);
        font-size: 14px;
      }
      .lock-icon {
        width: 64px;
        height: 64px;
        border-radius: 16px;
        background: rgba(47, 125, 50, 0.12);
        color: #2f7d32;
        display: grid;
        place-items: center;
      }
    `,
  ],
})
export class LocationViewComponent implements OnInit, OnDestroy {
  i18n = inject(I18nService);
  store = inject(MonitoringStore);
  devicesService = inject(DevicesService);
  elderlyStore = inject(ElderlyProfileStore);

  isHistory = signal(false);
  currentTime = signal<string>('10:42 AM');
  private intervalTimer: any;

  ngOnInit(): void {
    this.updateClock();
    this.intervalTimer = setInterval(() => {
      this.updateClock();
    }, 60000);
  }

  ngOnDestroy(): void {
    if (this.intervalTimer) clearInterval(this.intervalTimer);
  }

  private updateClock(): void {
    const now = new Date();
    const locale = this.i18n.currentLang() === 'en' ? 'en-US' : 'es-PE';
    this.currentTime.set(
      now.toLocaleTimeString(locale, {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }),
    );
  }

  toggleHistory(): void {
    this.isHistory.update((v) => !v);
  }
}
