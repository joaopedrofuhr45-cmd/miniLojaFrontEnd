import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Category } from '../../../../shared/models/category';
import { CLOTHING_SHAPES, ClothingShape, shapeForCategory } from '../../../../shared/ui/clothing/clothing-shapes';

interface Shortcut { label: string; query: Record<string, string | number>; shape: ClothingShape; paths: readonly string[]; hue: number; }

const make = (label: string, query: Record<string, string | number>, shape: ClothingShape, hue: number): Shortcut =>
  ({ label, query, shape, paths: CLOTHING_SHAPES[shape], hue });

@Component({
  selector: 'app-category-shortcuts',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './category-shortcuts.component.html',
  styleUrl: './category-shortcuts.component.scss',
})
export class CategoryShortcutsComponent {
  readonly categories = input.required<Category[]>();
  protected readonly shortcuts = computed<Shortcut[]>(() => [
    ...this.categories().slice(0, 3).map((c, i) => make(c.name, { categoria: c.id }, shapeForCategory(c.name), i)),
    make('Ofertas', { desconto: 1 }, 'tag', 3),
    make('Lançamentos', { ordem: 'lancamentos' }, 'spark', 4),
  ]);
}
