import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { errorInterceptor } from '../../http/error.interceptor';
import { AuthStore } from './auth.store';

describe('AuthStore.checkSession', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('miniloja.user', JSON.stringify({ id: 1, name: 'Ana', email: 'a@a.com', role: 'USER' }));
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(withInterceptors([errorInterceptor])), provideHttpClientTesting()],
    });
  });

  it('desloga se o cookie venceu, sem mandar para o login', () => {
    const store = TestBed.inject(AuthStore);
    const http = TestBed.inject(HttpTestingController);
    const navigate = spyOn(TestBed.inject(Router), 'navigate');

    store.checkSession();
    http.expectOne('/api/users/me').flush({}, { status: 401, statusText: 'Unauthorized' });
    http.expectOne('/api/auth/logout').flush(null);

    expect(store.isLoggedIn()).toBeFalse();
    expect(navigate).not.toHaveBeenCalled();
  });
});
