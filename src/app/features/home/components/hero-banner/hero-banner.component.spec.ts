import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Product } from '../../../../shared/models/product';
import { HeroBannerComponent } from './hero-banner.component';

describe('HeroBannerComponent', () => {
  let fixture: ComponentFixture<HeroBannerComponent>;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [HeroBannerComponent],
      providers: [provideRouter([{ path: '**', children: [] }]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(HeroBannerComponent);
    fixture.detectChanges();
  });

  it('deve renderizar', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('usa as fotos dos produtos na arte e cai no placeholder sem fotos', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.art img').length).toBe(0);
    expect(el.querySelectorAll('.tile.main svg').length).toBe(3); // sem foto: silhuetas de roupa
    const p = (id: number): Product => ({ id, name: `P${id}`, description: '', price: 10, originalPrice: null, stock: 1, imageUrl: `https://x.test/${id}.jpg`, active: true, category: { id: 1, name: 'C' } });
    fixture.componentRef.setInput('products', [p(1), p(2), p(3), p(4)]);
    fixture.detectChanges();
    expect(el.querySelectorAll('.tile.main img').length).toBe(3);
    expect(el.querySelectorAll('.tile.bgt img').length).toBe(5);
    expect(el.querySelectorAll('.tile.main .price').length).toBe(3);
  });

  it('as setas trocam de slide e dão a volta', () => {
    const el = fixture.nativeElement as HTMLElement;
    const tag = () => el.querySelector('.tag')?.textContent;
    const first = tag();
    (el.querySelector('button.next') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(tag()).not.toBe(first);
    (el.querySelector('button.prev') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(tag()).toBe(first);
  });

  it('pinta o destaque do título', () => {
    const em = (fixture.nativeElement as HTMLElement).querySelector('h1 em');
    expect(em?.textContent).toBe('30% OFF');
  });
});
