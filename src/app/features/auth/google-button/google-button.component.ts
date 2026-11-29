import { HttpErrorResponse } from '@angular/common/http';
import { AfterViewInit, Component, ElementRef, ViewChild, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { AuthApi } from '../../../core/auth/services/auth.api';
import { AuthStore } from '../../../core/auth/services/auth.store';
import { safeReturnUrl } from '../auth-form';

interface GoogleIdApi {
  initialize(cfg: { client_id: string; callback: (r: { credential: string }) => void }): void;
  renderButton(el: HTMLElement, opts: Record<string, unknown>): void;
}

const GIS_SRC = 'https://accounts.google.com/gsi/client';

/** Carrega o script do Google uma vez só. */
let gisLoading: Promise<GoogleIdApi> | null = null;
function loadGis(): Promise<GoogleIdApi> {
  gisLoading ??= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = GIS_SRC;
    s.async = true;
    s.onload = () => resolve((window as any).google.accounts.id as GoogleIdApi);
    s.onerror = () => { gisLoading = null; reject(new Error('gis')); };
    document.head.appendChild(s);
  });
  return gisLoading;
}

/**
 * Botão "Entrar com Google" (Google Identity Services). O Google devolve um ID token (JWT);
 * mandamos para POST /api/auth/google e recebemos o mesmo {token, user} do login normal.
 * Sem googleClientId no environment, não renderiza nada.
 */
@Component({
  selector: 'app-google-button',
  standalone: true,
  template: `
    @if (enabled) {
      <div class="google-sep"><span>ou</span></div>
      @if (error()) { <p class="alert error" role="alert">{{ error() }}</p> }
      <div #host class="google-host"></div>
    }
  `,
  styles: [`
    .google-sep { display: flex; align-items: center; gap: .75rem; margin: 1rem 0; color: var(--muted); font-size: .85rem; }
    .google-sep::before, .google-sep::after { content: ''; flex: 1; height: 1px; background: var(--line); }
    .google-host { display: flex; justify-content: center; min-height: 44px; }
  `],
})
export class GoogleButtonComponent implements AfterViewInit {
  private readonly api = inject(AuthApi);
  private readonly store = inject(AuthStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly enabled = !!environment.googleClientId;
  protected readonly error = signal('');
  @ViewChild('host') private host?: ElementRef<HTMLElement>;

  ngAfterViewInit(): void {
    if (!this.enabled) return;
    loadGis()
      .then((gis) => {
        gis.initialize({ client_id: environment.googleClientId, callback: (r) => this.onCredential(r.credential) });
        if (this.host) {
          gis.renderButton(this.host.nativeElement, {
            type: 'standard', theme: 'outline', size: 'large', text: 'continue_with', shape: 'pill', locale: 'pt-BR', width: 320,
          });
        }
      })
      .catch(() => this.error.set('Não foi possível carregar o login do Google.'));
  }

  private onCredential(credential: string): void {
    this.error.set('');
    this.api.google(credential).subscribe({
      next: (res) => {
        this.store.login(res);
        this.router.navigateByUrl(safeReturnUrl(this.route.snapshot.queryParamMap.get('returnUrl')));
      },
      error: (e: HttpErrorResponse) =>
        this.error.set(e.status === 0 ? 'Sem conexão com o servidor. Tente de novo.' : (e.error?.message ?? 'Não foi possível entrar com Google.')),
    });
  }
}
