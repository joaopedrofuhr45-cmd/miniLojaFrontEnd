import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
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
});
