import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthenticatedUser, ResetPasswordRequest, SignInRequest, SignUpRequest, UpdateProfileRequest, UserProfileDetails } from '../domain/model/auth.entity';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private readonly apiUrl = `${environment.apiUrl}/authentication`;
  private readonly usersUrl = `${environment.apiUrl}/users`;
  private readonly STORAGE_KEY = 'famicare_auth_user';

  readonly currentUser = signal<AuthenticatedUser | null>(this.loadStoredUser());
  readonly isAuthenticated = computed(() => Boolean(this.currentUser()?.token));
  readonly token = computed(() => this.currentUser()?.token ?? null);
  readonly isEditProfileOpen = signal(false);

  openEditProfile(): void {
    this.isEditProfileOpen.set(true);
  }

  closeEditProfile(): void {
    this.isEditProfileOpen.set(false);
  }

  signIn(payload: SignInRequest, rememberMe = false): Observable<AuthenticatedUser> {
    return this.http.post<AuthenticatedUser>(`${this.apiUrl}/sign-in`, payload).pipe(
      tap((user) => {
        this.persistUser(user, rememberMe);
        this.currentUser.set(user);
      }),
    );
  }

  signUp(payload: SignUpRequest): Observable<unknown> {
    return this.http.post(`${this.apiUrl}/sign-up`, payload);
  }

  resetPassword(payload: ResetPasswordRequest): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/reset-password`, payload);
  }

  getUserProfile(userId: number): Observable<UserProfileDetails> {
    return this.http.get<UserProfileDetails>(`${this.usersUrl}/${userId}`);
  }

  updateProfile(userId: number, payload: UpdateProfileRequest): Observable<AuthenticatedUser> {
    return this.http.put<AuthenticatedUser>(`${this.usersUrl}/${userId}`, payload).pipe(
      tap((updatedUser) => {
        const useLocal = Boolean(localStorage.getItem(this.STORAGE_KEY));
        this.persistUser(updatedUser, useLocal);
        this.currentUser.set(updatedUser);
      }),
    );
  }

  logout(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    sessionStorage.removeItem(this.STORAGE_KEY);
    this.isEditProfileOpen.set(false);
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }

  private persistUser(user: AuthenticatedUser, rememberMe: boolean): void {
    localStorage.removeItem(this.STORAGE_KEY);
    sessionStorage.removeItem(this.STORAGE_KEY);
    const serialized = JSON.stringify(user);
    if (rememberMe) {
      localStorage.setItem(this.STORAGE_KEY, serialized);
    } else {
      sessionStorage.setItem(this.STORAGE_KEY, serialized);
    }
  }

  private loadStoredUser(): AuthenticatedUser | null {
    const raw = localStorage.getItem(this.STORAGE_KEY) ?? sessionStorage.getItem(this.STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as AuthenticatedUser;
    } catch {
      return null;
    }
  }
}
