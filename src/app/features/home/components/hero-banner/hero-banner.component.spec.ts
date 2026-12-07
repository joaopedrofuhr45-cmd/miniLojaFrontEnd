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

  const prod = (id: number): Product => ({ id, name: `P${id}`, description: '', price: 10, originalPrice: null, stock: 1, imageUrl: `https://x.test/${id}.jpg`, active: true, category: { id: 1, name: 'C' } });
  const slots = (el: HTMLElement) => Array.from(el.querySelectorAll('.tile')).map((t) => t.getAttribute('data-slot'));

  it('sem fotos mostra 8 silhuetas de roupa', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.tile').length).toBe(8);
    expect(el.querySelectorAll('.tile svg').length).toBe(8);
    expect(el.querySelectorAll('.tile img').length).toBe(0);
  });

  it('com fotos: um cartão por produto, 3 em destaque e fotos carregadas já (eager)', () => {
    const el = fixture.nativeElement as HTMLElement;
    fixture.componentRef.setInput('products', [prod(1), prod(2), prod(3), prod(4), prod(5)]);
    fixture.detectChanges();
    expect(el.querySelectorAll('.tile').length).toBe(5);
    expect(el.querySelectorAll('.tile.main').length).toBe(3);
    expect(el.querySelectorAll('.tile.main .price').length).toBe(3);
    const imgs = Array.from(el.querySelectorAll('.tile img'));
    expect(imgs.length).toBe(5);
    imgs.forEach((i) => expect(i.getAttribute('loading')).toBe('eager'));
    expect(imgs[0].getAttribute('fetchpriority')).toBe('high');
    expect(imgs[4].getAttribute('fetchpriority')).toBe('low');
  });

  it('ao trocar de slide os cartões só mudam de posição (não são recriados)', () => {
    const el = fixture.nativeElement as HTMLElement;
    fixture.componentRef.setInput('products', [prod(1), prod(2), prod(3), prod(4), prod(5), prod(6)]);
    fixture.detectChanges();
    const before = Array.from(el.querySelectorAll('.tile'));
    const slotsBefore = slots(el);
    (el.querySelector('button.next') as HTMLButtonElement).click();
    fixture.detectChanges();
    const after = Array.from(el.querySelectorAll('.tile'));
    expect(after.every((t, k) => t === before[k])).toBeTrue(); // mesmos elementos
    expect(slots(el)).not.toEqual(slotsBefore);
  });

  it('as setas trocam de slide e dão a volta; só o texto do slide ativo fica visível', () => {
    const el = fixture.nativeElement as HTMLElement;
    const active = () => el.querySelector('.copy.on .tag')?.textContent;
    const first = active();
    expect(el.querySelectorAll('.copy').length).toBe(3);
    expect(el.querySelectorAll('.copy[inert]').length).toBe(2);
    (el.querySelector('button.next') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(active()).not.toBe(first);
    (el.querySelector('button.prev') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(active()).toBe(first);
  });

  it('pinta o destaque do título', () => {
    const em = (fixture.nativeElement as HTMLElement).querySelector('.copy.on h1 em');
    expect(em?.textContent).toBe('30% OFF');
  });
});
