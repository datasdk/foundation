import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, finalize, map, Observable, of, tap } from 'rxjs';
import { environment } from '@env/environment';
import { AdminUser, UserSession } from '../models/user-session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly tokenKey = 'datas_admin_token';
  private readonly userKey = 'datas_admin_user';

  readonly currentUser = signal<AdminUser | null>(this.readUser());
  readonly isLoggingOut = signal(false);

  constructor(private readonly http: HttpClient, private readonly router: Router) {}

  login(email: string, password: string, remember = true): Observable<UserSession> {
    return this.http.post<UserSession>(`${environment.apiBaseUrl}/auth/login`, { email, password, remember }).pipe(
      tap((session) => this.persistSession(session))
    );
  }

  logout(): Observable<boolean> {
    this.isLoggingOut.set(true);

    return this.http.post(`${environment.apiBaseUrl}/auth/logout`, {}).pipe(
      map(() => true),
      catchError(() => of(true)),
      tap(() => {
        localStorage.removeItem(this.tokenKey);
        localStorage.removeItem(this.userKey);
        this.currentUser.set(null);
      }),
      finalize(() => {
        this.isLoggingOut.set(false);
        void this.router.navigateByUrl('/login');
      })
    );
  }

  isAuthenticated(): boolean {
    return Boolean(localStorage.getItem(this.tokenKey));
  }

  firstName(): string {
    return this.currentUser()?.first_name || this.currentUser()?.username || 'admin';
  }

  email(): string {
    return this.currentUser()?.email || '';
  }

  image(): string {
    return this.currentUser()?.image || '';
  }

  initials(): string {
    const user = this.currentUser();
    const name = [user?.first_name, user?.last_name].filter(Boolean).join(' ') || user?.email || 'A';

    return name.slice(0, 1).toUpperCase();
  }

  private persistSession(session: UserSession): void {
    localStorage.setItem(this.tokenKey, session.token);
    localStorage.setItem(this.userKey, JSON.stringify(session.user));
    this.currentUser.set(session.user);
  }

  private readUser(): AdminUser | null {
    const raw = localStorage.getItem(this.userKey);

    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as AdminUser;
    } catch {
      return null;
    }
  }
}
