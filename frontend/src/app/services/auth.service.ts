import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from './api.service';
import { StorageService } from './storage.service';
import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUser: User | null = null;

  constructor(
    private api: ApiService,
    private storage: StorageService
  ) {
    // Restore user data from storage on service creation
    const stored = this.storage.get('user_data');
    if (stored) {
      try {
        this.currentUser = JSON.parse(stored);
      } catch {
        // ignore corrupt data
      }
    }
  }

  login(email: string, password: string): Observable<{ access_token: string; user: User }> {
    return this.api.post<{ access_token: string; user: User }>('/auth/login', { email, password })
      .pipe(
        map(response => {
          this.storage.set('jwt_token', response.access_token);
          this.currentUser = response.user;
          this.storeUserData(response.user);
          return response;
        })
      );
  }

  register(data: { email: string; password: string; full_name: string; role: string }): Observable<{ access_token: string; user: User }> {
    return this.api.post<{ access_token: string; user: User }>('/auth/register', data)
      .pipe(
        map(response => {
          this.storage.set('jwt_token', response.access_token);
          this.currentUser = response.user;
          this.storeUserData(response.user);
          return response;
        })
      );
  }

  logout(): void {
    this.storage.remove('jwt_token');
    this.storage.remove('user_data');
    this.currentUser = null;
  }

  getToken(): string | null {
    return this.storage.get('jwt_token');
  }

  isLoggedIn(): boolean {
    const token = this.getToken();
    if (!token) return false;

    try {
      const payload = this.decodeToken(token);
      const now = Math.floor(Date.now() / 1000);
      return payload.exp > now;
    } catch {
      return false;
    }
  }

  getCurrentUser(): Observable<User> {
    return this.api.get<User>('/auth/me');
  }

  getUserRole(): string | null {
    const token = this.getToken();
    if (!token) return null;

    try {
      const payload = this.decodeToken(token);
      return payload.role || null;
    } catch {
      return null;
    }
  }

  getUserId(): string | null {
    const token = this.getToken();
    if (!token) return null;

    try {
      const payload = this.decodeToken(token);
      return payload.id || payload._id || null;
    } catch {
      return null;
    }
  }

  private storeUserData(user: User): void {
    this.storage.set('user_data', JSON.stringify(user));
  }

  getUserName(): string | null {
    return this.currentUser?.full_name || null;
  }

  getUserStatus(): string | null {
    return this.currentUser?.status || null;
  }

  /** Update cached user data (used after profile changes) */
  updateUserData(data: Partial<User>): void {
    if (this.currentUser) {
      this.currentUser = { ...this.currentUser, ...data };
    } else {
      this.currentUser = data as User;
    }
    this.storeUserData(this.currentUser);
  }

  getUserInitial(): string {
    const name = this.getUserName();
    return name ? name.charAt(0).toUpperCase() : '?';
  }

  private decodeToken(token: string): any {
    const parts = token.split('.');
    if (parts.length !== 3) throw new Error('Invalid token');
    const payload = atob(parts[1]);
    return JSON.parse(payload);
  }
}
