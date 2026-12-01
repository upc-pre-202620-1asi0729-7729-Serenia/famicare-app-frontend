import { Component, OnInit, OnDestroy, inject, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { IconComponent } from '../../../../shared/presentation/components/icon/icon.component';
import { LeafletMapComponent } from '../../components/leaflet-map/leaflet-map.component';
import { LocalDbService } from '../../../../core/infrastructure/local-db.service';
import { AlertsStore } from '../../../../alerts/application/alerts.store';
import { CareNetworkStore } from '../../../../care-network/application/care-network.store';
import { ElderlyProfileStore } from '../../../../care-network/application/elderly-profile.store';
import { DevicesService } from '../../../../devices/application/devices.service';
import { AuthService } from '../../../../iam/application/auth.service';
import { I18nService } from '../../../../shared/services/i18n.service';

@Component({
  selector: 'app-dashboard-view',
  standalone: true,
  imports: [CommonModule, RouterLink, IconComponent, LeafletMapComponent],
  template: `
    <div class="content">
      <div class="page-heading">
        <div>
          <p class="eyebrow">{{ i18n.t('dashboard.eyebrow') }}</p>
          <h1>
            {{ i18n.t('dashboard.greeting') }}
            @if (auth.currentUser()?.firstName; as name) {
              {{ name }}
            }
          </h1>
          <p>
            @if (!elderlyStore.assignedElder()) {
              {{ i18n.t('dashboard.assignSeniorSubtitle') }}
            } @else if (hasCriticalAlert()) {
              {{ i18n.t('dashboard.criticalAlertPrefix') }} {{ elderlyStore.elderFirstName() }}.
            } @else {
              {{ i18n.t('dashboard.safeMessagePrefix') }} {{ elderlyStore.elderFirstName() }}
              {{ i18n.t('dashboard.safeMessageSuffix') }}
            }
          </p>
        </div>
        <button class="outline-btn" routerLink="/devices">
          <span class="online-dot"></span>
          {{
            device()?.status === 'CONECTADA'
              ? i18n.t('dashboard.systemOperational')
              : i18n.t('dashboard.deviceDisconnected')
          }}
        </button>
      </div>

      @if (!elderlyStore.assignedElder()) {
        <section
          class="safe-banner onboarding-banner"
          [routerLink]="['/care-network']"
          [queryParams]="{ action: 'assign' }"
        >
          <div class="safe-icon"><app-icon [name]="'users'" [size]="25"></app-icon></div>
          <div>
            <span class="status-pill safe">PASO 1 · CONFIGURACIÓN INICIAL</span>
            <h2>{{ i18n.t('dashboard.assignSeniorTitle') }}</h2>
            <p>{{ i18n.t('dashboard.assignSeniorSubtitle') }}</p>
          </div>
          <div class="safe-time">
            <button type="button" class="primary-btn">
              {{ i18n.t('dashboard.assignSeniorBtn') }}
            </button>
          </div>
        </section>
      } @else {
        <section class="safe-banner">
          <div class="safe-icon"><app-icon [name]="'shield'" [size]="25"></app-icon></div>
          <div>
            <span class="status-pill safe">{{ i18n.t('dashboard.currentStatus') }}</span>
            <h2>
              {{
                currentZone()
                  ? elderlyStore.elderFirstName() + ' ' + i18n.t('dashboard.seniorSafeSuffix')
                  : i18n.t('dashboard.monitoringLocation')
              }}
            </h2>
            <p>
              {{
                currentZone()
                  ? i18n.t('dashboard.insideSafeZone') + ' · ' + currentZone()?.name
                  : i18n.t('dashboard.habitualLocation')
              }}
            </p>
          </div>
          <div class="safe-time">
            <small>{{ i18n.t('dashboard.lastUpdate') }}</small>
            <strong>{{ currentTime() }}</strong>
            <span>{{ device()?.lastSync ?? 'Sin sincronizar' }}</span>
          </div>
        </section>
      }

      <div class="dashboard-grid">
        <section class="card location-card">
          <div class="card-head">
            <div>
              <h3>{{ i18n.t('dashboard.currentLocation') }}</h3>
              <p>
                {{
                  device()
                    ? i18n.t('dashboard.gpsSignal') + ' ' + device()?.gpsSignal
                    : i18n.t('dashboard.deviceDisconnected')
                }}
              </p>
            </div>
            @if (device()) {
              <button class="text-btn" routerLink="/monitoring/location">
                {{ i18n.t('dashboard.seeMap') }} <app-icon [name]="'arrow'" [size]="16"></app-icon>
              </button>
            }
          </div>

          @if (device()) {
            <app-leaflet-map></app-leaflet-map>

            @if (currentZone(); as zone) {
              <div class="place-row">
                <div class="place-icon"><app-icon [name]="zone.iconType"></app-icon></div>
                <div>
                  <strong>{{ zone.name }}</strong>
                  <span>{{ zone.address }}</span>
                </div>
                <span class="status-pill safe">{{ i18n.t('dashboard.safeZonePill') }}</span>
              </div>
            }
          } @else {
            <div class="locked-feature" routerLink="/devices">
              <div class="lock-badge"><app-icon [name]="'watch'" [size]="28"></app-icon></div>
              <h4>{{ i18n.t('location.unlockDeviceTitle') }}</h4>
              <p>{{ i18n.t('location.unlockDeviceSubtitle') }}</p>
              <button type="button" class="primary-btn">
                {{ i18n.t('location.unlockDeviceBtn') }}
              </button>
            </div>
          }
        </section>

        <section class="side-stack">
          <div class="card">
            <div class="card-head">
              <div>
                <h3>{{ i18n.t('dashboard.todaySummary') }}</h3>
                <p>{{ i18n.t('dashboard.activityRegistered') }}</p>
              </div>
              <app-icon [name]="'pulse'"></app-icon>
            </div>
            <div class="metrics">
              <div>
                <span class="metric-icon mint"><app-icon [name]="'steps'"></app-icon></span>
                <strong>{{ device() ? '3.842' : '0' }}</strong>
                <small>{{ i18n.t('dashboard.stepsToday') }}</small>
              </div>
              <div>
                <span class="metric-icon peach"><app-icon [name]="'battery'"></app-icon></span>
                <strong>{{ device()?.battery ?? 0 }}%</strong>
                <small>{{ i18n.t('dashboard.battery') }}</small>
              </div>
            </div>
            <div class="progress">
              <span [style.width]="device() ? '62%' : '0%'"></span>
            </div>
            <p class="goal">{{ i18n.t('dashboard.goalText') }}</p>
          </div>

          <div class="card alert-mini">
            <div class="card-head">
              <div>
                <h3>{{ i18n.t('dashboard.recentAlert') }}</h3>
                <p>{{ i18n.t('dashboard.requiresAttention') }}</p>
              </div>
              @if (recentAlert(); as al) {
                <span [class]="'status-pill ' + (al.status === 'Pendiente' ? 'danger' : 'safe')">
                  {{ al.status }}
                </span>
              }
            </div>

            @if (recentAlert(); as al) {
              <div class="alert-content">
                <span class="warn-icon">
                  <app-icon [name]="al.type === 'warning' ? 'battery' : 'bell'"></app-icon>
                </span>
                <div>
                  <strong>{{ al.title }}</strong>
                  <p>{{ al.description }}</p>
                  <small>{{ al.timestamp }}</small>
                </div>
              </div>
              <button class="wide-secondary" routerLink="/alerts">
                {{ i18n.t('dashboard.reviewAlert') }}
              </button>
            } @else {
              <p class="empty-text">{{ i18n.t('dashboard.noAlerts') }}</p>
            }
          </div>
        </section>
      </div>

      <section class="card caregivers">
        <div class="card-head">
          <div>
            <h3>{{ i18n.t('dashboard.careNetwork') }}</h3>
            <p>
              {{ careNetworkStore.caregivers().length }}
              {{ i18n.t('dashboard.registeredCaregivers') }}
            </p>
          </div>
          <button class="text-btn" routerLink="/care-network">
            {{ i18n.t('dashboard.manageNetwork') }}
            <app-icon [name]="'arrow'" [size]="16"></app-icon>
          </button>
        </div>
        <div class="caregiver-list">
          @for (c of careNetworkStore.caregivers(); track c.name; let i = $index) {
            <div class="caregiver">
              <div [class]="'avatar av' + (i % 3)">{{ c.initials }}</div>
              <div>
                <strong>{{ c.name }}</strong>
                <span>{{ c.role }}</span>
              </div>
              <span class="availability"><i></i>{{ c.availability }}</span>
            </div>
          }
        </div>
      </section>
    </div>
  `,
  styles: [
    `
      .empty-text {
        color: var(--muted);
        font-size: 13px;
        padding: 12px 0;
      }
      .onboarding-banner {
        cursor: pointer;
      }
      .locked-feature {
        min-height: 260px;
        border: 1.5px dashed color-mix(in srgb, var(--muted) 35%, transparent);
        border-radius: 14px;
        background: color-mix(in srgb, var(--muted) 8%, transparent);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        padding: 28px 20px;
        gap: 8px;
        cursor: pointer;
      }
      .locked-feature h4 {
        margin: 4px 0 0;
        font-size: 16px;
      }
      .locked-feature p {
        margin: 0 0 8px;
        max-width: 380px;
        font-size: 13px;
        color: var(--muted);
      }
      .lock-badge {
        width: 52px;
        height: 52px;
        border-radius: 14px;
        background: rgba(47, 125, 50, 0.12);
        color: #2f7d32;
        display: grid;
        place-items: center;
      }
    `,
  ],
})
export class DashboardViewComponent implements OnInit, OnDestroy {
  i18n = inject(I18nService);
  auth = inject(AuthService);
  elderlyStore = inject(ElderlyProfileStore);
  devicesService = inject(DevicesService);
  private db = inject(LocalDbService);
  private alertsStore = inject(AlertsStore);
  careNetworkStore = inject(CareNetworkStore);

  readonly device = this.devicesService.currentDevice;
  readonly currentZone = computed(() => this.db.safeZones().find((z) => z.isActive) ?? null);

  readonly recentAlert = computed(() => {
    const list = this.alertsStore.alerts();
    return list.find((a) => a.status === 'Pendiente') || list[0] || null;
  });

  readonly hasCriticalAlert = computed(() => {
    return this.alertsStore.alerts().some((a) => a.status === 'Pendiente' && a.type === 'critical');
  });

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
}
