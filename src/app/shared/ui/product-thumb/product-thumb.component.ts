import { Component, computed, input } from '@angular/core';
import { IconComponent } from '../icon/icon.component';

/** [fundo, traço] — o ciclo bate com as telas do Figma (Produto 01 = índigo, 02 = rosa...). */
/** [fundo escuro, ícone escuro, fundo claro, ícone claro] */
const TINTS: [string, string, string, string][] = [
  ['#2b3527', '#7c8f6e', '#dfe7d4', '#5f7352'], ['#35302a', '#e39a6a', '#f5e3d1', '#c8702f'],
  ['#273127', '#8fa67f', '#d9e5d0', '#5f7a50'], ['#38312a', '#eaaa81', '#f3e2cf', '#c07a45'],
  ['#2a352f', '#86a08f', '#d7e6dd', '#4f7561'], ['#332f28', '#d9a77f', '#efe2d3', '#a8703f'],
  ['#2e3a28', '#9bb08b', '#dbe8cc', '#62804d'], ['#3a322b', '#e3b08a', '#f2e3d3', '#b67b4a'],
];

const WIDTHS = [160, 320, 480, 800];

/** Pede ao CDN (Pexels/Unsplash) a imagem já na largura certa; outras URLs ficam como estão. */
export function resized(url: string, width: number): string {
  if (!/^https:\/\/(images\.pexels\.com|images\.unsplash\.com)\//.test(url)) return url;
  return /([?&])w=\d+/.test(url) ? url.replace(/([?&])w=\d+/, `$1w=${width}`) : `${url}${url.includes('?') ? '&' : '?'}w=${width}`;
}

/** Mostra a imagem do produto ou, sem imagem, o placeholder colorido com o cubo. */
@Component({
  selector: 'ui-product-thumb',
  standalone: true,
  imports: [IconComponent],
  templateUrl: './product-thumb.component.html',
  host: { '[style.--t-bg]': 'tint()[0]', '[style.--t-fg]': 'tint()[1]', '[style.--t-bg-l]': 'tint()[2]', '[style.--t-fg-l]': 'tint()[3]' },
  styleUrl: './product-thumb.component.scss',
})
export class ProductThumbComponent {
  readonly seed = input.required<number>();
  readonly imageUrl = input<string | null>(null);
  readonly alt = input('');
  readonly iconSize = input(48);
  /** Largura pedida: miniaturas pequenas (carrinho, pedidos) não baixam a foto de 800px. */
  protected readonly width = computed(() => (this.iconSize() <= 40 ? 160 : this.iconSize() >= 100 ? 800 : 480));
  protected readonly src = computed(() => resized(this.imageUrl() ?? '', this.width()));
  protected readonly srcset = computed(() => {
    const url = this.imageUrl() ?? '';
    return resized(url, 160) === url ? null : WIDTHS.map((w) => `${resized(url, w)} ${w}w`).join(', ');
  });
  protected readonly sizes = computed(() =>
    this.width() === 160 ? '96px' : this.width() === 800 ? '(max-width: 960px) 100vw, 60vw' : '(max-width: 960px) 50vw, 25vw');
  protected readonly tint = computed(() => TINTS[(this.seed() - 1 + TINTS.length) % TINTS.length]);
}
