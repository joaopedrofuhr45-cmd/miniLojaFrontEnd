import { APP_INITIALIZER, ApplicationConfig, inject } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling, withViewTransitions } from '@angular/router';

import { routes } from './app.routes';
import { AuthApi } from './core/auth/services/auth.api';
import { AuthStore } from './core/auth/services/auth.store';
import { errorInterceptor } from './core/http/error.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes, withComponentInputBinding(), withInMemoryScrolling({ scrollPositionRestoration: 'top' }), withViewTransitions({ skipInitialTransition: true })),
    provideHttpClient(withInterceptors([errorInterceptor])),
    {
      provide: APP_INITIALIZER,
      multi: true,
      useFactory: () => {
        const api = inject(AuthApi);
        const auth = inject(AuthStore);
        // não espera a resposta: o app abre mesmo com o back fora do ar
        return () => {
          api.csrf().subscribe({ error: () => {} });
          auth.checkSession();
        };
      },
    },
  ],
};
