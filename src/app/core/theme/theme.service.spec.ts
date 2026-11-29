import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  beforeEach(() => localStorage.clear());

  it('começa escuro e alterna para claro aplicando data-theme', () => {
    const s = TestBed.inject(ThemeService);
    TestBed.flushEffects();
    expect(document.documentElement.dataset['theme']).toBe('dark');
    s.toggle();
    TestBed.flushEffects();
    expect(document.documentElement.dataset['theme']).toBe('light');
    expect(localStorage.getItem('miniloja.theme')).toBe('light');
  });
});
