import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ThemeService } from '../../../../core/theme/theme.service';
import { HeroCoverComponent } from './hero-cover.component';

describe('HeroCoverComponent', () => {
  let fixture: ComponentFixture<HeroCoverComponent>;
  let theme: ThemeService;

  const pieces = () => fixture.nativeElement.querySelectorAll('.piece') as NodeListOf<SVGElement>;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [HeroCoverComponent],
      providers: [provideRouter([{ path: '**', children: [] }])],
    }).compileComponents();

    theme = TestBed.inject(ThemeService);
    fixture = TestBed.createComponent(HeroCoverComponent);
    fixture.detectChanges();
  });

  it('deve renderizar', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('desenha as peças de roupa do fundo e esconde elas de leitores de tela', () => {
    expect(pieces().length).toBeGreaterThan(0);
    expect(fixture.nativeElement.querySelector('.pieces').getAttribute('aria-hidden')).toBe('true');
  });

  it('troca as peças quando o tema muda', () => {
    const dark = Array.from(pieces()).map((p) => p.querySelector('path')?.getAttribute('d'));
    theme.theme.set('light');
    fixture.detectChanges();
    const light = Array.from(pieces()).map((p) => p.querySelector('path')?.getAttribute('d'));
    expect(light).not.toEqual(dark);
  });
});
