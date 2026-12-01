import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ElderlyProfileStore } from '../../care-network/application/elderly-profile.store';

export interface ActivitySummaryDto {
  id: number;
  elderlyProfileId: number;
  averageDailySteps: number;
  monPercent: number;
  tuePercent: number;
  wedPercent: number;
  thuPercent: number;
  friPercent: number;
  satPercent: number;
  sunPercent: number;
  activeTimeMinutes: number;
  activeTimeTrend: string;
  estimatedRestMinutes: number;
  restStatus: string;
  weeklyOutings: number;
  unusualInactivityEvents: number;
}

@Injectable({ providedIn: 'root' })
export class ActivityStore {
  private http = inject(HttpClient);
  private elderlyStore = inject(ElderlyProfileStore);

  private readonly activityUrl = `${environment.apiUrl}/activity-summaries`;
  private readonly devicesUrl = `${environment.apiUrl}/devices`;

  readonly hasLinkedDevice = signal<boolean>(false);
  readonly summary = signal<ActivitySummaryDto | null>(null);
  readonly loading = signal<boolean>(false);

  readonly hasAssignedElder = computed(() => Boolean(this.elderlyStore.assignedElder()?.id));
  readonly isReady = computed(() => this.hasAssignedElder() && this.hasLinkedDevice());

  readonly bars = computed(() => {
    const s = this.summary();
    return [
      { key: 'day.mon', percent: s?.monPercent ?? 0 },
      { key: 'day.tue', percent: s?.tuePercent ?? 0 },
      { key: 'day.wed', percent: s?.wedPercent ?? 0 },
      { key: 'day.thu', percent: s?.thuPercent ?? 0 },
      { key: 'day.fri', percent: s?.friPercent ?? 0 },
      { key: 'day.sat', percent: s?.satPercent ?? 0 },
      { key: 'day.sun', percent: s?.sunPercent ?? 0 },
    ];
  });

  readonly formattedSteps = computed(() => {
    const steps = this.summary()?.averageDailySteps ?? 0;
    return steps.toLocaleString('es-PE');
  });

  readonly formattedActiveTime = computed(() =>
    this.formatMinutes(this.summary()?.activeTimeMinutes ?? 0),
  );

  readonly formattedRestTime = computed(() =>
    this.formatMinutes(this.summary()?.estimatedRestMinutes ?? 0),
  );

  constructor() {
    effect(() => {
      const elder = this.elderlyStore.assignedElder();
      if (!elder?.id) {
        this.hasLinkedDevice.set(false);
        this.summary.set(null);
        return;
      }
      this.refreshForElder(elder.id);
    });
  }

  refreshForElder(elderlyProfileId: number): void {
    this.loading.set(true);

    this.http
      .get<unknown[]>(`${this.devicesUrl}?elderlyProfileId=${elderlyProfileId}`)
      .pipe(catchError(() => of([])))
      .subscribe((devices) => {
        const linked = Array.isArray(devices) && devices.length > 0;
        this.hasLinkedDevice.set(linked);

        if (!linked) {
          this.summary.set(null);
          this.loading.set(false);
          return;
        }

        this.http
          .get<ActivitySummaryDto>(`${this.activityUrl}?elderlyProfileId=${elderlyProfileId}`)
          .pipe(catchError(() => of(null)))
          .subscribe((data) => {
            this.summary.set(data);
            this.loading.set(false);
          });
      });
  }

  private formatMinutes(totalMinutes: number): string {
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    return `${hours} h ${mins} min`;
  }
}
