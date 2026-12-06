import { Component, ElementRef, ViewChild, effect, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../../../../shared/models/product';
import { IconComponent } from '../../../../shared/ui/icon/icon.component';
import { ProductCardComponent } from '../../../../shared/ui/product-card/product-card.component';
import { SwapComponent } from '../../../../shared/ui/swap/swap.component';

/**
 * Carrossel de produtos: rolagem horizontal com snap (funciona com dedo, mouse, teclado e roda),
 * setas pra desktop e esqueleto enquanto `products = null`. `query = null` esconde o "Ver todas".
 */
@Component({
  selector: 'app-product-carousel',
  standalone: true,
  imports: [RouterLink, IconComponent, ProductCardComponent, SwapComponent],
  templateUrl: './product-carousel.component.html',
  styleUrl: './product-carousel.component.scss',
})
export class ProductCarouselComponent {
  readonly title = input.required<string>();
  readonly products = input.required<Product[] | null>();
  readonly query = input<Record<string, string | number> | null>(null);
  readonly add = output<Product>();

  @ViewChild('track') private track?: ElementRef<HTMLElement>;
  protected readonly canPrev = signal(false);
  protected readonly canNext = signal(false);

  constructor() {
    // quando os produtos chegam (ou mudam), recalcula se dá pra rolar
    effect(() => {
      this.products();
      setTimeout(() => this.update());
    });
  }

  protected update(): void {
    const el = this.track?.nativeElement;
    if (!el) return;
    this.canPrev.set(el.scrollLeft > 4);
    this.canNext.set(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }

  protected scroll(direction: -1 | 1): void {
    const el = this.track?.nativeElement;
    if (!el) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: direction * el.clientWidth * 0.9, behavior: reduce ? 'auto' : 'smooth' });
  }
}
