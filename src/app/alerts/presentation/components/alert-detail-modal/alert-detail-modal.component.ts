import { Component, EventEmitter, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconComponent } from '../../../../shared/presentation/components/icon/icon.component';
import { LeafletMapComponent } from '../../../../monitoring/presentation/components/leaflet-map/leaflet-map.component';
import { AlertsStore } from '../../../application/alerts.store';
import { I18nService } from '../../../../shared/services/i18n.service';

@Component({
  selector: 'app-alert-detail-modal',
  standalone: true,
  imports: [CommonModule, IconComponent, LeafletMapComponent],
  template: `
    @if (store.selectedAlert(); as alert) {
      <div class="modal-backdrop" (mousedown)="close.emit()">
        <div class="modal alert-modal" (mousedown)="$event.stopPropagation()">
          <button class="modal-close" (click)="close.emit()" aria-label="Cerrar modal">
            <app-icon name="close"></app-icon>
          </button>

          <p class="eyebrow">
            {{
              alert.type === 'critical'
                ? i18n.t('alerts.modal.critical')
                : i18n.t('alerts.modal.warning')
            }}
          </p>
          <h2>{{ alert.title }}</h2>
          <p class="modal-sub">{{ alert.description }} · {{ alert.timestamp }}</p>

          <div class="alert-map-wrapper">
            <app-leaflet-map></app-leaflet-map>
          </div>

          <div class="action-log">
            <h3>{{ i18n.t('alerts.modal.actionLog') }}</h3>
            <p>
              <i></i> {{ i18n.t('alerts.modal.reportedBy') }}
              <small>{{ alert.timestamp }}</small>
            </p>
            <p>
              <i></i> {{ i18n.t('alerts.modal.currentStatus') }}
              <strong>
                {{
                  alert.status === 'Pendiente'
                    ? i18n.t('alerts.status.pending')
                    : alert.status === 'Resuelta'
                      ? i18n.t('alerts.status.resolved')
                      : i18n.t('alerts.status.attended')
                }}
              </strong>
            </p>
          </div>

          @if (alert.status !== 'Resuelta') {
            <button class="primary-btn" (click)="resolve.emit()">
              {{ i18n.t('alerts.modal.markResolved') }}
            </button>
          } @else {
            <button class="primary-btn" (click)="close.emit()">
              {{ i18n.t('alerts.modal.close') }}
            </button>
          }

          <button class="wide-secondary" (click)="attendAlert(alert.id)">
            {{ i18n.t('alerts.modal.markAttended') }}
          </button>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .alert-map-wrapper {
        margin: 14px 0;
      }
    `,
  ],
})
export class AlertDetailModalComponent {
  @Output() close = new EventEmitter<void>();
  @Output() resolve = new EventEmitter<void>();

  store = inject(AlertsStore);
  i18n = inject(I18nService);

  attendAlert(id: string): void {
    this.store.attendAlert(id);
    this.close.emit();
  }
}
