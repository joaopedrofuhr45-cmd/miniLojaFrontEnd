import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { catchError, filter, map, of } from 'rxjs';
import { BrlPipe } from '../../pipes/brl/brl.pipe';
import { Category } from '../../models/category';
import { IconComponent } from '../../ui/icon/icon.component';
import { LogoComponent } from '../../ui/logo/logo.component';
import { ThemeService } from '../../../core/theme/theme.service';
import { AuthStore } from '../../../core/auth/services/auth.store';
import { CartStore } from '../../../features/cart/services/cart.store';
import { CategoriesApi } from '../../../features/catalog/services/categories.api';
import { StoreInfoStore } from '../../services/store-info.store';
import { ShopFooterComponent } from '../shop-footer/shop-footer.component';
import { SwapComponent } from '../../ui/swap/swap.component';

/** Layout da loja: faixa de benefícios, header com busca, menu de categorias, conteúdo e footer. */
@Component({
  selector: 'app-shop-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, BrlPipe, IconComponent, LogoComponent, ShopFooterComponent, SwapComponent],
  templateUrl: './shop-shell.component.html',
  styleUrl: './shop-shell.component.scss',
})
export class ShopShellComponent {
  protected readonly auth = inject(AuthStore);
  protected readonly cart = inject(CartStore);
  protected readonly themeSvc = inject(ThemeService);
  private readonly router = inject(Router);
  private readonly url = toSignal(
    this.router.events.pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd), map((e) => e.urlAfterRedirects)),
    { initialValue: this.router.url },
  );
  /** Botão "Voltar para a home" em toda página da loja, menos na própria home. */
  protected readonly showBack = computed(() => this.url().split(/[?#]/)[0] !== '/');
  protected readonly info = inject(StoreInfoStore).info;
  protected readonly categories = toSignal(inject(CategoriesApi).list().pipe(catchError(() => of([] as Category[]))), { initialValue: [] as Category[] });

  protected search(e: Event, term: string): void {
    e.preventDefault();
    this.router.navigate(['/catalogo'], { queryParams: { q: term.trim() || null } });
  }

  protected logout(): void { this.auth.logout(); this.router.navigate(['/']); }
}
