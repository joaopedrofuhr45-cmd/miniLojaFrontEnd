import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AdminProductFormPage } from './admin-product-form.page';

describe('AdminProductFormPage', () => {
  let fixture: ComponentFixture<AdminProductFormPage>;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [AdminProductFormPage],
      providers: [provideRouter([{ path: '**', children: [] }]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminProductFormPage);
    fixture.detectChanges();
  });

  it('deve renderizar', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('ao editar, envia o estoque que foi carregado', () => {
    const http = TestBed.inject(HttpTestingController);
    fixture.componentRef.setInput('id', '7');
    fixture.detectChanges();
    http.expectOne('/api/admin/products/7').flush({ id: 7, name: 'P', description: '', price: 10, originalPrice: null, stock: 10, imageUrl: null, active: true, category: { id: 1, name: 'C' } });

    (fixture.componentInstance as unknown as { save(): void }).save();

    expect(http.expectOne('/api/admin/products/7').request.body.previousStock).toBe(10);
  });
});
