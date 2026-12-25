import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CartStore } from './cart.store';

describe('CartStore.refresh', () => {
  const item = (productId: number) => ({
    productId, name: 'Antigo', categoryName: 'C', price: 10, originalPrice: null, imageUrl: null, stock: 5, quantity: 3,
  });

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
  });

  it('atualiza preço e estoque e tira produto que não existe mais', () => {
    const cart = TestBed.inject(CartStore);
    const http = TestBed.inject(HttpTestingController);
    cart.items.set([item(1), item(2)]);

    cart.refresh();
    http.expectOne('/api/products/1').flush({ id: 1, name: 'Novo', price: 20, originalPrice: null, stock: 2, imageUrl: null, category: { id: 1, name: 'C' } });
    http.expectOne('/api/products/2').flush({}, { status: 404, statusText: 'Not Found' });

    expect(cart.items().length).toBe(1);
    expect(cart.items()[0].price).toBe(20);
    expect(cart.items()[0].quantity).toBe(2);
  });
});
