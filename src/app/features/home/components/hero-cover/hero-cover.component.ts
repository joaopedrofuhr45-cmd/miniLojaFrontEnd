import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ThemeService } from '../../../../core/theme/theme.service';
import { ButtonComponent } from '../../../../shared/ui/button/button.component';

/** Silhuetas simples de roupa (viewBox 100x100). Cada uma pode ter mais de um traçado. */
const SHAPES = {
  tee: ['M30 12L12 24L20 38L30 33V88H70V33L80 38L88 24L70 12Q50 24 30 12Z'],
  hood: ['M32 12L8 62L20 68L32 42V90H68V42L80 68L92 62L68 12Q50 26 32 12Z', 'M50 26V90'],
  pants: ['M30 8H70L74 92H56L50 36L44 92H26Z'],
  dress: ['M38 8H62L58 36L80 92H20L42 36Z'],
  cap: ['M14 62Q14 28 50 28Q86 28 86 62L96 66V72H14Z'],
  shorts: ['M28 20H72L76 70H54L50 44L46 70H24Z'],
  beanie: ['M22 66Q22 24 50 24Q78 24 78 66Z', 'M18 66H82V78H18Z'],
} as const;

type Shape = keyof typeof SHAPES;

/** x/y em %, size em px, rot = posição de repouso; dx/dy/dr = para onde a peça vai ao rolar. */
interface Spot { shape: Shape; x: number; y: number; size: number; rot: number; dx: number; dy: number; dr: number; }
interface Piece extends Spot { id: string; paths: readonly string[]; }

/** Tema escuro = peças de frio; tema claro = peças de calor. */
const DARK: Spot[] = [
  { shape: 'hood', x: 4, y: 10, size: 140, rot: -12, dx: -140, dy: -90, dr: -30 },
  { shape: 'pants', x: 80, y: 8, size: 120, rot: 10, dx: 130, dy: -100, dr: 28 },
  { shape: 'beanie', x: 86, y: 56, size: 100, rot: -8, dx: 150, dy: 40, dr: 22 },
  { shape: 'hood', x: 1, y: 54, size: 150, rot: 9, dx: -150, dy: 70, dr: -26 },
  { shape: 'pants', x: 68, y: 72, size: 90, rot: 14, dx: 90, dy: 120, dr: 30 },
  { shape: 'beanie', x: 22, y: 76, size: 80, rot: -14, dx: -80, dy: 120, dr: -24 },
];
const LIGHT: Spot[] = [
  { shape: 'tee', x: 4, y: 10, size: 140, rot: -12, dx: -140, dy: -90, dr: -30 },
  { shape: 'cap', x: 80, y: 8, size: 120, rot: 10, dx: 130, dy: -100, dr: 28 },
  { shape: 'dress', x: 86, y: 52, size: 120, rot: -8, dx: 150, dy: 40, dr: 22 },
  { shape: 'shorts', x: 1, y: 54, size: 130, rot: 9, dx: -150, dy: 70, dr: -26 },
  { shape: 'tee', x: 68, y: 72, size: 90, rot: 14, dx: 90, dy: 120, dr: 30 },
  { shape: 'cap', x: 22, y: 76, size: 90, rot: -14, dx: -80, dy: 120, dr: -24 },
];

/**
 * Capa da home: ocupa a tela, fica parada ("sticky") e o resto da página sobe por cima dela.
 * As peças de roupa do fundo trocam com o tema e se espalham conforme o scroll
 * (animation-timeline em CSS, sem JS — onde não há suporte, a capa só fica parada).
 */
@Component({
  selector: 'app-hero-cover',
  standalone: true,
  imports: [RouterLink, ButtonComponent],
  templateUrl: './hero-cover.component.html',
  styleUrl: './hero-cover.component.scss',
})
export class HeroCoverComponent {
  private readonly themeSvc = inject(ThemeService);

  protected readonly pieces = computed<Piece[]>(() =>
    (this.themeSvc.theme() === 'dark' ? DARK : LIGHT).map((s, i) => ({ ...s, id: `${s.shape}-${i}`, paths: SHAPES[s.shape] })),
  );
}
