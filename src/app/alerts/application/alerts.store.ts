import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AlertCategory, AlertEvent } from '../domain/model/alert.entity';
import { ElderlyProfileStore } from '../../care-network/application/elderly-profile.store';

interface BackendAlertResource {
  id: number;
  elderlyProfileId: number;
  type: 'CRITICAL' | 'WARNING' | 'NEUTRAL';
  category: string;
  title: string;
  description: string;
  status: 'PENDING' | 'ATTENDED' | 'RESOLVED';
  attendedBy: string;
  createdAt: string;
  resolvedAt: string;
}

@Injectable({ providedIn: 'root' })
export class AlertsStore {
  private http = inject(HttpClient);
  private elderlyStore = inject(ElderlyProfileStore);
  private readonly apiUrl = `${environment.apiUrl}/alerts`;

  readonly filter = signal<string>('Todas');
  readonly selectedAlert = signal<AlertEvent | null>(null);
  readonly alerts = signal<AlertEvent[]>([]);

  constructor() {
    effect(() => {
      const elder = this.elderlyStore.assignedElder();
      if (elder?.id) {
        this.loadAlerts(elder.id);
      } else {
        this.alerts.set([]);
      }
    });
  }

  readonly pendingAlertsCount = computed(() => {
    return this.alerts().filter((a) => a.status === 'Pendiente').length;
  });

  readonly filteredAlerts = computed(() => {
    const f = this.filter();
    if (f === 'Todas') return this.alerts();
    if (f === 'Emergencias SOS') return this.alerts().filter((a) => a.category === 'sos');
    if (f === 'Salida de zona') return this.alerts().filter((a) => a.category === 'zone');
    if (f === 'Batería baja') return this.alerts().filter((a) => a.category === 'battery');
    if (f === 'Inactividad') return this.alerts().filter((a) => a.category === 'inactivity');
    return this.alerts();
  });

  loadAlerts(elderlyProfileId = this.elderlyStore.assignedElder()?.id): void {
    if (!elderlyProfileId) {
      this.alerts.set([]);
      return;
    }

    this.http
      .get<BackendAlertResource[]>(`${this.apiUrl}?elderlyProfileId=${elderlyProfileId}`)
      .pipe(catchError(() => of([])))
      .subscribe((items) => {
        this.alerts.set(items.map((item) => this.mapToEntity(item)));
      });
  }

  resolveAlert(id: string): void {
    this.http
      .patch<BackendAlertResource>(`${this.apiUrl}/${id}/resolve`, {})
      .subscribe((updated) => {
        this.alerts.update((prev) =>
          prev.map((a) => (a.id === id ? this.mapToEntity(updated) : a)),
        );
        if (this.selectedAlert()?.id === id) {
          this.selectedAlert.set(null);
        }
      });
  }

  attendAlert(id: string): void {
    this.http
      .patch<BackendAlertResource>(`${this.apiUrl}/${id}/attend`, { attendedBy: 'Valeria Ríos' })
      .subscribe((updated) => {
        this.alerts.update((prev) =>
          prev.map((a) => (a.id === id ? this.mapToEntity(updated) : a)),
        );
        if (this.selectedAlert()?.id === id) {
          this.selectedAlert.set(null);
        }
      });
  }

  resolveSelectedAlert(): void {
    const sel = this.selectedAlert();
    if (sel) {
      this.resolveAlert(sel.id);
    }
  }

  private mapToEntity(dto: BackendAlertResource): AlertEvent {
    const typeMap: Record<string, AlertEvent['type']> = {
      CRITICAL: 'critical',
      WARNING: 'warning',
      NEUTRAL: 'neutral',
    };
    const statusMap: Record<string, AlertEvent['status']> = {
      PENDING: 'Pendiente',
      ATTENDED: 'Atendida por Valeria',
      RESOLVED: 'Resuelta',
    };

    return {
      id: String(dto.id),
      type: typeMap[dto.type] ?? 'neutral',
      category: this.resolveCategory(dto),
      title: dto.title,
      description: dto.description,
      timestamp: this.formatTimestamp(dto.createdAt),
      status: statusMap[dto.status] ?? 'Pendiente',
    };
  }

  private resolveCategory(dto: BackendAlertResource): AlertCategory {
    const raw = `${dto.category ?? ''} ${dto.title ?? ''}`.toLowerCase();

    if (raw.includes('zone') || raw.includes('zona') || raw.includes('geofence')) {
      return 'zone';
    }
    if (raw.includes('batter') || raw.includes('bater')) {
      return 'battery';
    }
    if (raw.includes('inactiv')) {
      return 'inactivity';
    }
    if (
      raw.includes('sos') ||
      raw.includes('panic') ||
      raw.includes('pánico') ||
      raw.includes('emerg')
    ) {
      return 'sos';
    }

    if (dto.type === 'CRITICAL') return 'sos';
    if (dto.type === 'WARNING') return 'battery';
    return 'inactivity';
  }

  private formatTimestamp(iso: string): string {
    if (!iso) return 'Reciente';
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return iso;
    return date.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
  }
}
