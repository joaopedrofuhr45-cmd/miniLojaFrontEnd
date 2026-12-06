import { Component, DestroyRef, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../../../../shared/models/product';
import { BrlPipe } from '../../../../shared/pipes/brl/brl.pipe';
import { ButtonComponent } from '../../../../shared/ui/button/button.component';
import { CLOTHING_SHAPES, ClothingShape, shapeForCategory } from '../../../../shared/ui/clothing/clothing-shapes';
import { IconComponent } from '../../../../shared/ui/icon/icon.component';
import { ProductThumbComponent } from '../../../../shared/ui/product-thumb/product-thumb.component';

interface Slide { tag: string; title: string; hl: string; text: string; cta: string; hover: string; query: Record<string, string | number>; bg: string; bgLight: string; }

const SLIDES: Slide[] = [
  { tag: 'OFERTAS DA SEMANA', title: 'Até 30% OFF em produtos selecionados', hl: '30% OFF', text: 'Frete grátis acima de R$ 199 e parcelamento em até 10x sem juros.', cta: 'Ver ofertas', hover: 'Bora economizar', query: { desconto: 1 }, bg: 'linear-gradient(100deg, #2b3527 0%, #3a4a33 50%, #5c6e50 100%)', bgLight: 'linear-gradient(100deg, #e1e8d6 0%, #cddabf 50%, #b6c8a4 100%)' },
  { tag: 'LANÇAMENTOS', title: 'Novidades chegando toda semana', hl: 'toda semana', text: 'Veja primeiro o que acabou de entrar no catálogo.', cta: 'Ver lançamentos', hover: 'Quero ver primeiro', query: { ordem: 'lancamentos' }, bg: 'linear-gradient(100deg, #232b20 0%, #2b3527 50%, #4b5a44 100%)', bgLight: 'linear-gradient(100deg, #ece8d6 0%, #dcdfc7 50%, #c5d1b0 100%)' },
  { tag: 'MENOR PREÇO', title: 'Achados para o seu bolso', hl: 'seu bolso', text: 'Ordene do menor preço e compre sem pesar no orçamento.', cta: 'Ver menores preços', hover: 'Quero pagar menos', query: { ordem: 'menor-preco' }, bg: 'linear-gradient(100deg, #3a2a1e 0%, #6b4a33 50%, #b57a52 100%)', bgLight: 'linear-gradient(100deg, #f7e6d4 0%, #f1d2b2 50%, #e8b98f 100%)' },
];

const AUTOPLAY_MS = 6500;

const FALLBACK: ClothingShape[] = ['hood', 'pants', 'shoe', 'tee', 'cap', 'dress', 'shorts', 'beanie'];

interface Photo { id: number; imageUrl: string | null; name: string; price: number | null; off: number; paths: readonly string[]; }

/**
 * Banner grande da home (ocupa a tela, fica parado e a página sobe por cima dele): troca sozinho de slide,
 * pausa com mouse/foco. A arte são as fotos dos produtos da vitrine — 3 cartões na frente e 5 escurecidos no fundo;
 * sem foto, entram silhuetas de roupa no lugar.
 */
@Component({
  selector: 'app-hero-banner',
  standalone: true,
  imports: [RouterLink, ButtonComponent, IconComponent, ProductThumbComponent, BrlPipe],
  templateUrl: './hero-banner.component.html',
  styleUrl: './hero-banner.component.scss',
})
export class HeroBannerComponent {
  /** Produtos da vitrine: as fotos deles viram a arte do banner (sem fotos, aparece o placeholder). */
  readonly products = input<Product[]>([]);
  protected readonly slides = SLIDES;
  protected readonly autoplayMs = AUTOPLAY_MS;
  protected readonly i = signal(0);
  protected readonly paused = signal(false);

  constructor() {
    // autoplay sempre ligado: o "reduzir animações" do Windows desligava o carrossel; as transições já são tratadas no CSS
    if (typeof window === 'undefined') return;
    const timer = setInterval(() => {
      if (!this.paused()) this.i.update((n) => (n + 1) % SLIDES.length);
    }, AUTOPLAY_MS);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  /** Fotos do slide atual: `main` (3 cartões em destaque) e `bg` (5 ao fundo), trocando de produtos a cada slide. */
  protected readonly photos = computed(() => {
    const withImg = this.products().filter((p) => p.imageUrl);
    const base = this.i() * 3;
    const pick = (n: number): Photo => {
      const p = withImg.length ? withImg[(base + n) % withImg.length] : null;
      const shape = p ? shapeForCategory(p.category.name) : FALLBACK[(base + n) % FALLBACK.length];
      const off = p?.originalPrice && p.originalPrice > p.price ? Math.round((1 - p.price / p.originalPrice) * 100) : 0;
      return { id: p?.id ?? n + 1, imageUrl: p?.imageUrl ?? null, name: p?.name ?? '', price: p?.price ?? null, off, paths: CLOTHING_SHAPES[shape] };
    };
    return { main: [0, 1, 2].map(pick), bg: [3, 4, 5, 6, 7].map(pick) };
  });

  /** Título quebrado em [antes, destaque, depois] pra pintar o destaque de laranja. */
  protected titleParts(s: Slide): [string, string, string] {
    const at = s.title.indexOf(s.hl);
    return at < 0 ? [s.title, '', ''] : [s.title.slice(0, at), s.hl, s.title.slice(at + s.hl.length)];
  }

  protected slide(): Slide { return SLIDES[this.i()]; }

  protected step(d: -1 | 1): void { this.i.update((n) => (n + d + SLIDES.length) % SLIDES.length); }

  protected go(n: number): void { this.i.set(n); }
}
