import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of, tap } from 'rxjs';
import { CartStore } from '../../../cart/services/cart.store';
import { CategoriesApi } from '../../../catalog/services/categories.api';
import { ProductsApi } from '../../../catalog/services/products.api';
import { Category } from '../../../../shared/models/category';
import { Product } from '../../../../shared/models/product';
import { ShowcaseSection } from '../../../../shared/models/showcase';
import { BenefitsStripComponent } from '../../components/benefits-strip/benefits-strip.component';
import { CategoryShortcutsComponent } from '../../components/category-shortcuts/category-shortcuts.component';
import { HeroBannerComponent } from '../../components/hero-banner/hero-banner.component';
import { ProductCarouselComponent } from '../../components/product-carousel/product-carousel.component';
import { ProductShowcaseComponent } from '../../components/product-showcase/product-showcase.component';

const ORDEM = { newest: 'lancamentos', price_asc: 'menor-preco', price_desc: 'maior-preco' } as const;

/** Traduz os filtros da seção pros parâmetros de URL do catálogo; `null` = seção sem "Ver todas". */
export function catalogQuery(s: ShowcaseSection): Record<string, string | number> | null {
  const q: Record<string, string | number> = {};
  if (s.categoryId !== null) q['categoria'] = s.categoryId;
  if (s.onSale) q['desconto'] = 1;
  if (s.minPrice !== null) q['de'] = s.minPrice;
  if (s.maxPrice !== null) q['ate'] = s.maxPrice;
  if (s.sort) q['ordem'] = ORDEM[s.sort];
  return Object.keys(q).length ? q : null;
}

const BANNER_CACHE_KEY = 'miniloja.banner';

function loadBannerCache(): Product[] {
  try {
    const list = JSON.parse(localStorage.getItem(BANNER_CACHE_KEY) ?? '[]');
    return Array.isArray(list) ? (list as Product[]) : [];
  } catch { return []; }
}

function saveBannerCache(list: Product[]): void {
  try { if (list.length) localStorage.setItem(BANNER_CACHE_KEY, JSON.stringify(list.slice(0, 9))); } catch { /* storage cheio/bloqueado: segue sem cache */ }
}

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [NgTemplateOutlet, HeroBannerComponent, BenefitsStripComponent, CategoryShortcutsComponent, ProductShowcaseComponent, ProductCarouselComponent],
  templateUrl: './home.page.html',
  styles: `
    :host {
      display: block;
    }
    /* as vitrines saem do limite do container e usam quase a tela toda (até 1600px) */
    @media (min-width: 961px) {
      app-product-carousel,
      app-product-showcase {
        margin-inline: calc(50% - min(50vw - 40px, 800px));
      }
    }
    /* cobre o banner sticky: precisa de fundo opaco e ficar acima dele */
    .curtain {
      position: relative;
      z-index: 1;
      background: var(--bg);
      border-radius: 20px 20px 0 0;
      box-shadow: 0 -18px 40px rgba(0, 0, 0, 0.3);
    }
  `,
})
export class HomePage {
  private readonly api = inject(ProductsApi);
  protected readonly cart = inject(CartStore);

  protected readonly categories = toSignal(inject(CategoriesApi).list().pipe(catchError(() => of([] as Category[]))), { initialValue: [] as Category[] });

  /** `null` = carregando; lista vazia = banco sem produtos (ou erro): a home não mostra vitrine. */
  protected readonly sections = toSignal<ShowcaseSection[] | null>(
    this.api.showcase().pipe(map((r): ShowcaseSection[] | null => r.sections), catchError(() => of<ShowcaseSection[] | null>([]))),
    { initialValue: null },
  );

  /** Busca as fotos do banner em paralelo, sem esperar a API montar todas as seções da home. */
  private readonly bannerApiProducts = toSignal(
    this.api.banner().pipe(
      tap((list) => saveBannerCache(list)),
      catchError(() => of([] as Product[])),
    ),
    // visita repetida: já começa com os produtos da última vez (as fotos aparecem na hora, vêm do cache do navegador)
    { initialValue: loadBannerCache() },
  );

  /** Até 9 produtos com foto (sem repetir) pra arte do banner. */
  protected readonly bannerProducts = computed<Product[]>(() => {
    const seen = new Set<number>();
    const products = this.bannerApiProducts().length
      ? this.bannerApiProducts()
      : (this.sections() ?? []).flatMap((s) => s.products);
    return products.filter((p) => p.imageUrl && !seen.has(p.id) && !!seen.add(p.id)).slice(0, 9);
  });

  protected readonly query = catalogQuery;
}
