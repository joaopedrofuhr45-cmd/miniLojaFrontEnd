import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { Product } from '../../../shared/models/product';
import { ProductsApi } from '../../catalog/services/products.api';
import { StoreInfoStore } from '../../../shared/services/store-info.store';

export interface CartItem {
  productId: number;
  name: string;
  categoryName: string;
  price: number;
  originalPrice: number | null;
  imageUrl: string | null;
  stock: number;
  quantity: number;
}

/**
 * Carrinho só no front (signal + localStorage). Fica em core porque catálogo, detalhe, home, carrinho,
 * checkout e pedidos usam. O preço guardado é só para exibir: o back recalcula no POST /orders.
 */
@Injectable({ providedIn: 'root' })
export class CartStore {
  private readonly KEY = 'miniloja.cart';
  private readonly storeInfo = inject(StoreInfoStore);
  private readonly products = inject(ProductsApi);

  readonly items = signal<CartItem[]>(this.load());
  readonly count = computed(() => this.items().reduce((n, i) => n + i.quantity, 0));
  readonly subtotal = computed(() => this.items().reduce((s, i) => s + i.price * i.quantity, 0));
  readonly originalSubtotal = computed(() => this.items().reduce((s, i) => s + (i.originalPrice ?? i.price) * i.quantity, 0));
  readonly shipping = computed(() => (this.items().length ? this.storeInfo.shippingFor(this.subtotal()) : 0));
  readonly total = computed(() => this.subtotal() + this.shipping());
  /** 0–100: quanto falta para o frete grátis (barra do carrinho). */
  readonly freeShippingProgress = computed(() => Math.min(100, (this.subtotal() / this.storeInfo.info().freeShippingThreshold) * 100));
  readonly missingForFreeShipping = computed(() => Math.max(0, this.storeInfo.info().freeShippingThreshold - this.subtotal()));

  constructor() {
    effect(() => {
      try { localStorage.setItem(this.KEY, JSON.stringify(this.items())); } catch { /* storage indisponível */ }
    });
  }

  add(p: Product, qty = 1): void {
    if (p.stock <= 0) return;
    this.items.update((list) => {
      const found = list.find((i) => i.productId === p.id);
      if (found) {
        return list.map((i) => (i.productId === p.id ? { ...i, stock: p.stock, quantity: Math.min(i.quantity + qty, p.stock) } : i));
      }
      return [...list, {
        productId: p.id, name: p.name, categoryName: p.category.name, price: p.price, originalPrice: p.originalPrice,
        imageUrl: p.imageUrl, stock: p.stock, quantity: Math.min(qty, p.stock),
      }];
    });
  }

  setQuantity(productId: number, quantity: number): void {
    if (quantity < 1) return this.remove(productId);
    this.items.update((l) => l.map((i) => (i.productId === productId ? { ...i, quantity: Math.min(quantity, i.stock) } : i)));
  }

  remove(productId: number): void { this.items.update((l) => l.filter((i) => i.productId !== productId)); }
  clear(): void { this.items.set([]); }

  /** Busca preço e estoque atuais; tira do carrinho o que não existe mais ou esgotou. */
  refresh(): void {
    for (const { productId } of this.items()) {
      this.products.get(productId).subscribe({
        next: (p) => this.sync(p),
        error: (e: HttpErrorResponse) => { if (e.status === 404) this.remove(productId); },
      });
    }
  }

  private sync(p: Product): void {
    if (p.stock <= 0) return this.remove(p.id);
    this.items.update((list) => list.map((i) => (i.productId === p.id
      ? {
          ...i, name: p.name, categoryName: p.category.name, price: p.price, originalPrice: p.originalPrice,
          imageUrl: p.imageUrl, stock: p.stock, quantity: Math.min(i.quantity, p.stock),
        }
      : i)));
  }

  private load(): CartItem[] {
    try { return JSON.parse(localStorage.getItem(this.KEY) ?? '[]'); } catch { return []; }
  }
}
