import { TestBed } from '@angular/core/testing';
import { RevealService } from './reveal.service';

describe('RevealService', () => {
  it('anima o carrossel inteiro, sem esconder os cards um a um', () => {
    const root = document.createElement('div');
    root.innerHTML = `
      <app-product-carousel style="display:block;width:300px;height:100px">
        <ui-product-card style="display:block;width:100px;height:100px"></ui-product-card>
      </app-product-carousel>`;
    document.body.appendChild(root);
    spyOn(window, 'matchMedia').and.returnValue({ matches: false } as MediaQueryList);

    TestBed.inject(RevealService).start();

    expect(root.querySelector('app-product-carousel')!.getAttribute('data-rv')).toBe('1');
    expect(root.querySelector('ui-product-card')!.getAttribute('data-rv')).toBeNull();
    root.remove();
  });
});
