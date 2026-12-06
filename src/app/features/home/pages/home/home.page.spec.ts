import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Product } from '../../../../shared/models/product';
import { ShowcaseSection } from '../../../../shared/models/showcase';
import { HomePage, catalogQuery } from './home.page';

const product = (id: number): Product => ({
  id, name: `Produto ${id}`, description: '', price: 50, originalPrice: null, stock: 5, imageUrl: null, active: true,
  category: { id: 1, name: 'Camisetas' },
});
const section = (over: Partial<ShowcaseSection>): ShowcaseSection => ({
  key: 'k', title: 'T', layout: 'grid', categoryId: null, onSale: false, minPrice: null, maxPrice: null, sort: null,
  products: [product(1), product(2), product(3), product(4)], ...over,
});

describe('HomePage', () => {
  let fixture: ComponentFixture<HomePage>;
  let http: HttpTestingController;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [HomePage],
      providers: [provideRouter([{ path: '**', children: [] }]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(HomePage);
    fixture.detectChanges();
  });

  it('deve renderizar', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('monta uma seção por item da vitrine: grid vira showcase e carousel vira carrossel', () => {
    http.match((r) => r.url.endsWith('/categories')).forEach((r) => r.flush([]));
    http.expectOne((r) => r.url.endsWith('/products/showcase')).flush({
      totalProducts: 40,
      sections: [section({ key: 'a', title: 'Ofertas', onSale: true }), section({ key: 'b', title: 'Lançamentos', layout: 'carousel', sort: 'newest' })],
    });
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelectorAll('app-product-showcase').length).toBe(1);
    expect(el.querySelectorAll('app-product-carousel').length).toBe(1);
  });

  it('só monta as 2 primeiras seções de cara; o resto espera aparecer na tela (@defer)', () => {
    http.match((r) => r.url.endsWith('/categories')).forEach((r) => r.flush([]));
    http.expectOne((r) => r.url.endsWith('/products/showcase')).flush({
      totalProducts: 80,
      sections: [1, 2, 3, 4, 5].map((n) => section({ key: `s${n}`, title: `Seção ${n}` })),
    });
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelectorAll('app-product-showcase').length).toBe(2);
    expect(el.querySelectorAll('.defer-slot').length).toBe(3);
  });

  it('banco sem produtos: não mostra nenhuma vitrine', () => {
    http.match((r) => r.url.endsWith('/categories')).forEach((r) => r.flush([]));
    http.expectOne((r) => r.url.endsWith('/products/showcase')).flush({ totalProducts: 0, sections: [] });
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelectorAll('app-product-showcase, app-product-carousel').length).toBe(0);
  });
});

describe('catalogQuery', () => {
  it('traduz os filtros da seção pros parâmetros do catálogo', () => {
    expect(catalogQuery(section({ onSale: true }))).toEqual({ desconto: 1 });
    expect(catalogQuery(section({ categoryId: 3 }))).toEqual({ categoria: 3 });
    expect(catalogQuery(section({ maxPrice: 100, sort: 'price_asc' }))).toEqual({ ate: 100, ordem: 'menor-preco' });
    expect(catalogQuery(section({ minPrice: 200, sort: 'price_desc' }))).toEqual({ de: 200, ordem: 'maior-preco' });
  });

  it('seção sem filtro nenhum fica sem "Ver todas"', () => {
    expect(catalogQuery(section({}))).toBeNull();
  });
});
