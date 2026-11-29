import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, of, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../iam/application/auth.service';

export interface ElderlyProfile {
  id: number;
  fullName: string;
  age: number;
  medicalNotes?: string;
  createdAt?: string;
}

export interface CreateElderlyProfilePayload {
  fullName: string;
  age: number;
  medicalNotes?: string;
}

@Injectable({ providedIn: 'root' })
export class ElderlyProfileStore {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private readonly apiUrl = `${environment.apiUrl}/elderly-profiles`;

  readonly assignedElder = signal<ElderlyProfile | null>(null);
  readonly elderlyProfileId = computed(() => this.assignedElder()?.id ?? null);
  readonly elderFirstName = computed(() => {
    const full = this.assignedElder()?.fullName?.trim();
    return full ? full.split(/\s+/)[0] : '';
  });
  readonly elderInitials = computed(() => {
    const parts = (this.assignedElder()?.fullName ?? '').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '--';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  });

  constructor() {
    effect(
      () => {
        const user = this.authService.currentUser();
        if (!user) {
          this.assignedElder.set(null);
          return;
        }
        const cached = this.loadFromStorage(user.id);
        this.assignedElder.set(cached);
        if (cached?.id) {
          this.refreshProfile(cached.id, user.id);
        }
      },
      { allowSignalWrites: true },
    );
  }

  assignElder(payload: CreateElderlyProfilePayload): Observable<ElderlyProfile> {
    return this.http.post<ElderlyProfile>(this.apiUrl, payload).pipe(
      tap((created) => {
        this.assignedElder.set(created);
        const userId = this.authService.currentUser()?.id;
        if (userId) {
          this.saveToStorage(userId, created);
        }
      }),
    );
  }

  private refreshProfile(profileId: number, userId: number): void {
    this.http
      .get<ElderlyProfile>(`${this.apiUrl}/${profileId}`)
      .pipe(catchError(() => of(null)))
      .subscribe((profile) => {
        if (profile) {
          this.assignedElder.set(profile);
          this.saveToStorage(userId, profile);
        } else {
          this.assignedElder.set(null);
          localStorage.removeItem(this.storageKey(userId));
        }
      });
  }

  private storageKey(userId: number): string {
    return `famicare_elderly_profile_${userId}`;
  }

  private saveToStorage(userId: number, profile: ElderlyProfile): void {
    localStorage.setItem(this.storageKey(userId), JSON.stringify(profile));
  }

  private loadFromStorage(userId: number): ElderlyProfile | null {
    const raw = localStorage.getItem(this.storageKey(userId));
    if (!raw) return null;
    try {
      return JSON.parse(raw) as ElderlyProfile;
    } catch {
      return null;
    }
  }
}
