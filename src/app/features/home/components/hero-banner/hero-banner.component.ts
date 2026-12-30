import { Component, DestroyRef, ElementRef, NgZone, computed, inject, input, signal } from '@angular/core';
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

const AUTOPLAY_MS = 5000;
const MAX_TILES = 9;
const FALLBACK: ClothingShape[] = ['hood', 'pants', 'shoe', 'tee', 'cap', 'dress', 'shorts', 'beanie'];

interface Tile { id: number; imageUrl: string | null; name: string; price: number | null; off: number; paths: readonly string[]; }

/**
 * Banner grande da home (ocupa a tela, fica parado e a página sobe por cima dele): troca sozinho de slide, pausa com mouse/foco.
 *
 * Arte: cada produto é UM cartão fixo (a foto é baixada uma vez); a cada slide os cartões só trocam de posição
 * (3 em destaque, 5 escurecidos ao fundo), com transição de CSS. Sem foto, entram silhuetas de roupa.
 *
 * Movimento suave: o scroll e o mouse alimentam variáveis CSS (--p, --mx, --my) com inércia, atualizadas
 * num requestAnimationFrame fora do Angular (sem detecção de mudanças a cada quadro).
 */
@Component({
  selector: 'app-hero-banner',
  standalone: true,
  imports: [RouterLink, ButtonComponent, IconComponent, ProductThumbComponent, BrlPipe],
  templateUrl: './hero-banner.component.html',
  styleUrl: './hero-banner.component.scss',
})
export class HeroBannerComponent {
  /** Produtos da vitrine: as fotos deles viram a arte do banner (sem fotos, aparecem silhuetas). */
  readonly products = input<Product[]>([]);
  protected readonly slides = SLIDES;
  protected readonly autoplayMs = AUTOPLAY_MS;
  protected readonly i = signal(0);
  protected readonly paused = signal(false);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly zone = inject(NgZone);
  /** `true` quando a página já cobriu o banner: ele para de animar pra não pesar no scroll. */
  protected readonly covered = signal(false);

  constructor() {
    // autoplay sempre ligado: o "reduzir animações" do Windows desligava o carrossel; as transições já são tratadas no CSS
    if (typeof window === 'undefined') return;
    const timer = setInterval(() => {
      if (!this.paused() && !this.covered()) this.i.update((n) => (n + 1) % SLIDES.length);
    }, AUTOPLAY_MS);
    const destroy = inject(DestroyRef);
    const checkCovered = () => {
      const h = this.host.nativeElement.offsetHeight;
      this.covered.set(h > 0 && window.scrollY >= h);
    };
    window.addEventListener('scroll', checkCovered, { passive: true });
    destroy.onDestroy(() => {
      clearInterval(timer);
      window.removeEventListener('scroll', checkCovered);
    });
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.zone.runOutsideAngular(() => this.initMotion(destroy));
    }
  }

  /** Um cartão por produto com foto (até 9); sem fotos, 8 silhuetas. */
  protected readonly tiles = computed<Tile[]>(() => {
    const withImg = this.products().filter((p) => p.imageUrl).slice(0, MAX_TILES);
    if (!withImg.length) {
      return FALLBACK.map((shape, k) => ({ id: k + 1, imageUrl: null, name: '', price: null, off: 0, paths: CLOTHING_SHAPES[shape] }));
    }
    return withImg.map((p) => ({
      id: p.id,
      imageUrl: p.imageUrl,
      name: p.name,
      price: p.price,
      off: p.originalPrice && p.originalPrice > p.price ? Math.round((1 - p.price / p.originalPrice) * 100) : 0,
      paths: CLOTHING_SHAPES[shapeForCategory(p.category.name)],
    }));
  });

  /** Posição do cartão `k` no slide atual: 0–2 = destaque, 3–7 = fundo, 8 = escondido. A cada slide todos andam 3 posições. */
  protected slot(k: number): number {
    const n = this.tiles().length;
    return (((k - this.i() * 3) % n) + n) % n;
  }

  /** Título quebrado em [antes, destaque, depois] pra pintar o destaque de laranja. */
  protected titleParts(s: Slide): [string, string, string] {
    const at = s.title.indexOf(s.hl);
    return at < 0 ? [s.title, '', ''] : [s.title.slice(0, at), s.hl, s.title.slice(at + s.hl.length)];
  }

  protected step(d: -1 | 1): void { this.i.update((n) => (n + d + SLIDES.length) % SLIDES.length); }

  protected go(n: number): void { this.i.set(n); }

  /**
   * Scroll e mouse com inércia: o alvo muda na hora, o valor mostrado "persegue" o alvo (12% e 8% por quadro).
   * Assim a roda do mouse (que anda aos solavancos) vira um movimento contínuo. O laço para sozinho quando assenta.
   */
  private initMotion(destroy: DestroyRef): void {
    const el = this.host.nativeElement;
    // com scroll-driven animations o CSS faz o efeito de saída, sem atraso; o JS fica só com o mouse
    const cssScroll = CSS.supports('animation-timeline: scroll()');
    let p = 0, tp = 0, mx = 0, tmx = 0, my = 0, tmy = 0, raf = 0;
    const tick = () => {
      p += (tp - p) * 0.12;
      mx += (tmx - mx) * 0.08;
      my += (tmy - my) * 0.08;
      const done = Math.abs(tp - p) < 0.0005 && Math.abs(tmx - mx) < 0.001 && Math.abs(tmy - my) < 0.001;
      if (done) { p = tp; mx = tmx; my = tmy; }
      if (!cssScroll) el.style.setProperty('--p', p.toFixed(4));
      el.style.setProperty('--mx', mx.toFixed(4));
      el.style.setProperty('--my', my.toFixed(4));
      raf = done ? 0 : requestAnimationFrame(tick);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const onScroll = () => { tp = Math.min(1, window.scrollY / (window.innerHeight * 0.85)); kick(); };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const r = el.getBoundingClientRect();
      tmx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      tmy = ((e.clientY - r.top) / r.height - 0.5) * 2;
      kick();
    };
    const onLeave = () => { tmx = 0; tmy = 0; kick(); };
    if (!cssScroll) window.addEventListener('scroll', onScroll, { passive: true });
    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave);
    if (!cssScroll) onScroll();
    destroy.onDestroy(() => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    });
  }
}
