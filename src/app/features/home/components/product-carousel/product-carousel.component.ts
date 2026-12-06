import { Component, DestroyRef, ElementRef, ViewChild, effect, inject, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../../../../shared/models/product';
import { IconComponent } from '../../../../shared/ui/icon/icon.component';
import { ProductCardComponent } from '../../../../shared/ui/product-card/product-card.component';
import { SwapComponent } from '../../../../shared/ui/swap/swap.component';

const AUTOPLAY_MS = 4500;

/**
 * Carrossel de produtos: rolagem horizontal com snap (funciona com dedo, mouse, teclado e roda),
 * passa sozinho de página em página (pausa com mouse/foco/toque e quando sai da tela, volta ao início no fim),
 * setas nas laterais e esqueleto enquanto `products = null`. `query = null` esconde o "Ver todas".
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
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly canPrev = signal(false);
  protected readonly canNext = signal(false);
  /** Páginas (grupos de cards visíveis) e página atual, para os pontinhos. */
  protected readonly pages = signal<number[]>([]);
  protected readonly page = signal(0);
  protected readonly hovering = signal(false);
  private visible = true;

  constructor() {
    // quando os produtos chegam (ou mudam), recalcula se dá pra rolar
    effect(() => {
      this.products();
      setTimeout(() => this.update());
    });
    if (typeof window === 'undefined') return;

    // autoplay: sem NgZone, só rola se estiver visível e sem o mouse em cima
    const timer = setInterval(() => {
      if (this.hovering() || !this.visible || document.hidden) return;
      this.step();
    }, AUTOPLAY_MS);
    let io: IntersectionObserver | undefined;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(([e]) => (this.visible = e.isIntersecting), { threshold: 0.3 });
      io.observe(this.host.nativeElement);
    }
    inject(DestroyRef).onDestroy(() => { clearInterval(timer); io?.disconnect(); });
  }

  protected update(): void {
    const el = this.track?.nativeElement;
    if (!el) return;
    this.canPrev.set(el.scrollLeft > 4);
    this.canNext.set(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    // tolerância de 48px: os gaps entre cards fazem o conteúdo passar um pouco de N páginas exatas
    const total = Math.max(1, Math.ceil((el.scrollWidth - 48) / el.clientWidth));
    if (this.pages().length !== total) this.pages.set(Array.from({ length: total }, (_, i) => i));
    this.page.set(Math.min(total - 1, Math.round(el.scrollLeft / el.clientWidth)));
  }

  /** Próxima página; no fim volta pro começo. */
  protected step(): void {
    const el = this.track?.nativeElement;
    if (!el) return;
    if (el.scrollWidth <= el.clientWidth + 4) return;
    if (this.canNext()) this.scroll(1);
    else this.goTo(0);
  }

  protected scroll(direction: -1 | 1): void {
    const el = this.track?.nativeElement;
    if (!el) return;
    // seta pra trás na primeira página vai pro fim (e vice-versa), como no site de referência
    if (direction === 1 && !this.canNext()) return this.goTo(0);
    if (direction === -1 && !this.canPrev()) return this.goTo(this.pages().length - 1);
    el.scrollBy({ left: direction * el.clientWidth, behavior: this.behavior() });
  }

  protected goTo(page: number): void {
    const el = this.track?.nativeElement;
    if (el) el.scrollTo({ left: page * el.clientWidth, behavior: this.behavior() });
  }

  private behavior(): ScrollBehavior {
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  }
}
