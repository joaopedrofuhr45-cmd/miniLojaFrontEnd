import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { AuthResponse, UserProfile } from '../../../shared/models/user';

@Injectable({ providedIn: 'root' })
export class AuthApi {
  private readonly http = inject(HttpClient);
  private readonly url = environment.apiUrl;

  login(body: { email: string; password: string }) { return this.http.post<AuthResponse>(`${this.url}/auth/login`, body); }
  register(body: { name: string; email: string; password: string }) { return this.http.post<AuthResponse>(`${this.url}/auth/register`, body); }
  google(credential: string) { return this.http.post<AuthResponse>(`${this.url}/auth/google`, { credential }); }
  logout() { return this.http.post<void>(`${this.url}/auth/logout`, {}); }
  /** Só para receber o cookie XSRF-TOKEN; o HttpClient o devolve no header sozinho. */
  csrf() { return this.http.get<void>(`${this.url}/auth/csrf`); }
  me(context?: HttpContext) { return this.http.get<UserProfile>(`${this.url}/users/me`, { context }); }
}
