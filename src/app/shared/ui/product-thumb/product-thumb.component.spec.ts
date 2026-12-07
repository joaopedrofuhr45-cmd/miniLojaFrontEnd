import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ProductThumbComponent, resized } from './product-thumb.component';

describe('ProductThumbComponent', () => {
  let fixture: ComponentFixture<ProductThumbComponent>;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [ProductThumbComponent],
      providers: [provideRouter([{ path: '**', children: [] }]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductThumbComponent);
    fixture.componentRef.setInput('seed', 1);
    fixture.detectChanges();
  });

  it('deve renderizar', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('carrega a imagem de forma preguiçosa e no tamanho certo', () => {
    fixture.componentRef.setInput('imageUrl', 'https://images.pexels.com/photos/1/pexels-photo-1.jpeg?auto=compress&cs=tinysrgb&w=800');
    fixture.detectChanges();
    const img: HTMLImageElement = fixture.nativeElement.querySelector('img');
    expect(img.getAttribute('loading')).toBe('lazy');
    expect(img.getAttribute('decoding')).toBe('async');
    expect(img.src).toContain('w=480');
    expect(img.getAttribute('srcset')).toContain('w=160 160w');
  });

  it('não mexe em URLs de outros sites', () => {
    expect(resized('https://exemplo.com/foto.jpg', 320)).toBe('https://exemplo.com/foto.jpg');
    expect(resized('https://images.unsplash.com/photo-1?ixlib=rb-4&w=1200', 320)).toContain('w=320');
  });

  it('eager carrega já, com a prioridade pedida', () => {
    fixture.componentRef.setInput('imageUrl', 'https://images.pexels.com/photos/1/pexels-photo-1.jpeg');
    fixture.componentRef.setInput('eager', true);
    fixture.componentRef.setInput('fetchPriority', 'high');
    fixture.detectChanges();
    const img = fixture.nativeElement.querySelector('img') as HTMLImageElement;
    expect(img.getAttribute('loading')).toBe('eager');
    expect(img.getAttribute('fetchpriority')).toBe('high');
  });

  it('aparece com fade só depois de carregar', () => {
    fixture.componentRef.setInput('imageUrl', 'https://images.pexels.com/photos/1/pexels-photo-1.jpeg');
    fixture.detectChanges();
    const img = fixture.nativeElement.querySelector('img') as HTMLImageElement;
    expect(img.classList).not.toContain('ready');
    img.dispatchEvent(new Event('load'));
    fixture.detectChanges();
    expect(img.classList).toContain('ready');
  });

  it('se a foto falha tenta de novo uma vez e, falhando de novo, mostra o placeholder', fakeAsync(() => {
    fixture.componentRef.setInput('imageUrl', 'https://images.pexels.com/photos/1/pexels-photo-1.jpeg');
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    el.querySelector('img')!.dispatchEvent(new Event('error'));
    tick(1200);
    fixture.detectChanges();
    const retry = el.querySelector('img')!;
    expect(retry.getAttribute('src')).toContain('r=1'); // URL diferente: não reaproveita a resposta com erro
    retry.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(el.querySelector('img')).toBeNull();
    expect(el.querySelector('ui-icon')).not.toBeNull();
  }));
});
