import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { Page } from '../../../shared/models/page';
import { Product } from '../../../shared/models/product';
import { Showcase } from '../../../shared/models/showcase';

export type ProductSort = 'relevance' | 'price_asc' | 'price_desc' | 'newest' | 'best_sellers';

export interface ProductFilters {
  page?: number; // 0-based
  size?: number;
  search?: string;
  category?: number;
  minPrice?: number;
  maxPrice?: number;
  onSale?: boolean;
  sort?: ProductSort;
}

/** Fica em core porque home, catálogo, detalhe e pedidos usam (features não importam umas das outras). */
@Injectable({ providedIn: 'root' })
export class ProductsApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/products`;

  list(f: ProductFilters = {}) {
    let params = new HttpParams().set('page', f.page ?? 0).set('size', f.size ?? 8);
    if (f.search) params = params.set('search', f.search);
    if (f.category) params = params.set('category', f.category);
    if (f.minPrice != null) params = params.set('minPrice', f.minPrice);
    if (f.maxPrice != null) params = params.set('maxPrice', f.maxPrice);
    if (f.onSale) params = params.set('onSale', true);
    if (f.sort) params = params.set('sort', f.sort);
    return this.http.get<Page<Product>>(this.url, { params });
  }

  get(id: number) { return this.http.get<Product>(`${this.url}/${id}`); }

  /** Vitrine da home: o back decide quantas seções (até 15) e quais viram carrossel. */
  showcase() { return this.http.get<Showcase>(`${this.url}/showcase`); }

  /** Imagens para o banner; chega sem aguardar a montagem completa da vitrine. */
  banner() { return this.http.get<Product[]>(`${this.url}/banner`); }

  /** Produtos de verdade relacionados ao `id`; lista vazia se não houver nenhum. */
  related(id: number, limit = 8) {
    return this.http.get<Product[]>(`${this.url}/${id}/related`, { params: new HttpParams().set('limit', limit) });
  }
}
