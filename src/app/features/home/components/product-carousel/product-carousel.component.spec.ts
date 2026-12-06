import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Product } from '../../../../shared/models/product';
import { ProductCarouselComponent } from './product-carousel.component';

const product = (id: number): Product => ({
  id, name: `Produto ${id}`, description: '', price: 50, originalPrice: null, stock: 5, imageUrl: null, active: true,
  category: { id: 1, name: 'Camisetas' },
});

describe('ProductCarouselComponent', () => {
  let fixture: ComponentFixture<ProductCarouselComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductCarouselComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(ProductCarouselComponent);
    fixture.componentRef.setInput('title', 'Lançamentos');
  });

  it('renderiza um card por produto', () => {
    fixture.componentRef.setInput('products', [product(1), product(2), product(3)]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('ui-product-card').length).toBe(3);
  });

  it('mostra esqueleto enquanto os produtos carregam', () => {
    fixture.componentRef.setInput('products', null);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.skeleton').length).toBe(4);
    expect(fixture.nativeElement.querySelectorAll('ui-product-card').length).toBe(0);
  });

  it('esconde o "Ver todas" quando não há filtro', () => {
    fixture.componentRef.setInput('products', [product(1)]);
    fixture.componentRef.setInput('query', null);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('a.all')).toBeNull();

    fixture.componentRef.setInput('query', { desconto: 1 });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('a.all')).not.toBeNull();
  });

  it('tem setas laterais e a seta de voltar na primeira página não fica desabilitada (vai pro fim)', () => {
    fixture.componentRef.setInput('products', [product(1), product(2)]);
    fixture.detectChanges();
    const prev = fixture.nativeElement.querySelector('button.prev') as HTMLButtonElement;
    const next = fixture.nativeElement.querySelector('button.next') as HTMLButtonElement;
    expect(prev.disabled).toBeFalse();
    expect(next.disabled).toBeFalse();
  });
});
