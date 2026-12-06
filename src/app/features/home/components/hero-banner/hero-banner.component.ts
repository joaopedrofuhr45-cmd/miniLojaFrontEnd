import { Component, DestroyRef, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../../../../shared/models/product';
import { ButtonComponent } from '../../../../shared/ui/button/button.component';
import { IconComponent } from '../../../../shared/ui/icon/icon.component';
import { ProductThumbComponent } from '../../../../shared/ui/product-thumb/product-thumb.component';

interface Slide { tag: string; title: string; text: string; cta: string; hover: string; query: Record<string, string | number>; bg: string; bgLight: string; }

const SLIDES: Slide[] = [
  { tag: 'OFERTAS DA SEMANA', title: 'Até 30% OFF em produtos selecionados', text: 'Frete grátis acima de R$ 199 e parcelamento em até 10x sem juros.', cta: 'Ver ofertas', hover: 'Bora economizar', query: { desconto: 1 }, bg: 'linear-gradient(100deg, #2b3527 0%, #3a4a33 50%, #5c6e50 100%)', bgLight: 'linear-gradient(100deg, #e1e8d6 0%, #cddabf 50%, #b6c8a4 100%)' },
  { tag: 'LANÇAMENTOS', title: 'Novidades chegando toda semana', text: 'Veja primeiro o que acabou de entrar no catálogo.', cta: 'Ver lançamentos', hover: 'Quero ver primeiro', query: { ordem: 'lancamentos' }, bg: 'linear-gradient(100deg, #232b20 0%, #2b3527 50%, #4b5a44 100%)', bgLight: 'linear-gradient(100deg, #ece8d6 0%, #dcdfc7 50%, #c5d1b0 100%)' },
  { tag: 'MENOR PREÇO', title: 'Achados para o seu bolso', text: 'Ordene do menor preço e compre sem pesar no orçamento.', cta: 'Ver menores preços', hover: 'Quero pagar menos', query: { ordem: 'menor-preco' }, bg: 'linear-gradient(100deg, #3a2a1e 0%, #6b4a33 50%, #b57a52 100%)', bgLight: 'linear-gradient(100deg, #f7e6d4 0%, #f1d2b2 50%, #e8b98f 100%)' },
];

const AUTOPLAY_MS = 6500;

/** Banner da home: troca sozinho de slide (e de cor), pausa com mouse/foco e respeita movimento reduzido. */
@Component({
  selector: 'app-hero-banner',
  standalone: true,
  imports: [RouterLink, ButtonComponent, IconComponent, ProductThumbComponent],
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

  /** 3 fotos por slide, trocando de produtos a cada slide. */
  protected readonly photos = computed(() => {
    const withImg = this.products().filter((p) => p.imageUrl);
    return [0, 1, 2].map((k) => {
      const p = withImg.length ? withImg[(this.i() * 3 + k) % withImg.length] : null;
      return { id: p?.id ?? k + 1, imageUrl: p?.imageUrl ?? null, name: p?.name ?? '' };
    });
  });

  protected slide(): Slide { return SLIDES[this.i()]; }

  protected step(d: -1 | 1): void { this.i.update((n) => (n + d + SLIDES.length) % SLIDES.length); }

  protected go(n: number): void { this.i.set(n); }
}
