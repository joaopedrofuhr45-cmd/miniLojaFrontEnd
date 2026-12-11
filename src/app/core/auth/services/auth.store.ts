import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { AuthResponse, AuthUser } from '../../../shared/models/user';
import { AuthApi } from './auth.api';

const KEY = 'miniloja.user';
const OLD_KEY = 'miniloja.auth'; // versão anterior guardava o token aqui

/**
 * Dados do usuário logado, só para a tela. O token fica num cookie HttpOnly que o back grava:
 * o JavaScript não lê e o navegador envia sozinho.
 */
@Injectable({ providedIn: 'root' })
export class AuthStore {
  private readonly api = inject(AuthApi);
  private readonly state = signal<AuthUser | null>(this.load());

  readonly user = this.state.asReadonly();
  readonly isLoggedIn = computed(() => this.state() !== null);
  readonly isAdmin = computed(() => this.state()?.role === 'ADMIN');
  readonly firstName = computed(() => this.state()?.name.split(' ')[0] ?? '');

  constructor() {
    effect(() => {
      const u = this.state();
      try { u ? localStorage.setItem(KEY, JSON.stringify(u)) : localStorage.removeItem(KEY); } catch { /* storage indisponível */ }
    });
  }

  login(res: AuthResponse): void { this.state.set(res.user); }

  logout(): void {
    this.state.set(null);
    this.api.logout().subscribe({ error: () => { /* o cookie expira sozinho */ } });
  }

  private load(): AuthUser | null {
    try {
      localStorage.removeItem(OLD_KEY);
      return JSON.parse(localStorage.getItem(KEY) ?? 'null');
    } catch { return null; }
  }
}
