import { Product } from './product';

/** Uma fileira da vitrine da home, já montada pelo back (GET /products/showcase). */
export interface ShowcaseSection {
  key: string;
  title: string;
  /** `grid` = 4 cards em linha; `carousel` = rolagem horizontal. */
  layout: 'grid' | 'carousel';
  /** Filtros do "Ver todas"; tudo vazio = a seção não tem link. */
  categoryId: number | null;
  onSale: boolean;
  minPrice: number | null;
  maxPrice: number | null;
  sort: 'newest' | 'price_asc' | 'price_desc' | null;
  products: Product[];
}

export interface Showcase {
  totalProducts: number;
  sections: ShowcaseSection[];
}
