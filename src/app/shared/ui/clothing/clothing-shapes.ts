/** Silhuetas simples de roupa (viewBox 100x100). Cada uma pode ter mais de um traçado. */
export const CLOTHING_SHAPES = {
  tee: ['M30 12L12 24L20 38L30 33V88H70V33L80 38L88 24L70 12Q50 24 30 12Z'],
  hood: ['M32 12L8 62L20 68L32 42V90H68V42L80 68L92 62L68 12Q50 26 32 12Z', 'M50 26V90'],
  pants: ['M30 8H70L74 92H56L50 36L44 92H26Z'],
  dress: ['M38 8H62L58 36L80 92H20L42 36Z'],
  cap: ['M14 62Q14 28 50 28Q86 28 86 62L96 66V72H14Z'],
  shorts: ['M28 20H72L76 70H54L50 44L46 70H24Z'],
  beanie: ['M22 66Q22 24 50 24Q78 24 78 66Z', 'M18 66H82V78H18Z'],
  shoe: ['M8 34H30L34 50Q46 56 62 56Q82 58 92 66V78H8Z', 'M8 66H92'],
  tag: ['M12 14H48L88 54L54 88L14 48Z', 'M28 28a4 4 0 1 0 .01 0Z'],
  spark: ['M50 10L58 42L90 50L58 58L50 90L42 58L10 50L42 42Z'],
} as const;

export type ClothingShape = keyof typeof CLOTHING_SHAPES;

/** Escolhe a silhueta pelo nome da categoria (sem acento, minúsculo); sem match usa camiseta. */
export function shapeForCategory(name: string): ClothingShape {
  const n = name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const rules: [RegExp, ClothingShape][] = [
    [/oferta|promo|desconto/, 'tag'],
    [/lancamento|novidade/, 'spark'],
    [/calcad|tenis|sapato|sandalia|bota/, 'shoe'],
    [/calca|jeans/, 'pants'],
    [/short|bermuda/, 'shorts'],
    [/vestido|saia/, 'dress'],
    [/moletom|casaco|jaqueta|blusa/, 'hood'],
    [/bone|chapeu|gorro|touca/, 'cap'],
    [/acessorio|bolsa|cinto|mochila/, 'cap'],
  ];
  return rules.find(([re]) => re.test(n))?.[1] ?? 'tee';
}
