import { CLOTHING_SHAPES, shapeForCategory } from './clothing-shapes';

describe('shapeForCategory', () => {
  it('escolhe a silhueta pelo nome, ignorando acento e maiúsculas', () => {
    expect(shapeForCategory('Calçados')).toBe('shoe');
    expect(shapeForCategory('CALÇAS')).toBe('pants');
    expect(shapeForCategory('Acessórios')).toBe('cap');
    expect(shapeForCategory('Ofertas')).toBe('tag');
    expect(shapeForCategory('Lançamentos')).toBe('spark');
  });

  it('usa camiseta quando não reconhece o nome', () => {
    expect(shapeForCategory('Eletrônicos')).toBe('tee');
  });

  it('toda silhueta tem pelo menos um traçado', () => {
    Object.values(CLOTHING_SHAPES).forEach((paths) => expect(paths.length).toBeGreaterThan(0));
  });
});
