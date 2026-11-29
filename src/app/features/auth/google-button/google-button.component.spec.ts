import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { GoogleButtonComponent } from './google-button.component';

describe('GoogleButtonComponent', () => {
  it('renderiza o container do botão quando há googleClientId', async () => {
    await TestBed.configureTestingModule({
      imports: [GoogleButtonComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    const fixture = TestBed.createComponent(GoogleButtonComponent);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('.google-host')).not.toBeNull();
  });
});
