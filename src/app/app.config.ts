import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideRouter, withComponentInputBinding } from '@angular/router';

import { routes } from './app.routes';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { jwtInterceptor } from '@core/interceptors/jwt.interceptor';
import { requestKeyInterceptor } from '@core/interceptors/request-key.interceptor';
import { loaderInterceptor } from '@core/interceptors/loader.interceptor';
import { AuthStore } from '@core/store/auth.store';


export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideAnimations(),
    provideHttpClient(withInterceptors([requestKeyInterceptor,jwtInterceptor, loaderInterceptor])),
    provideAppInitializer(() => {
      const authStore = inject(AuthStore);
      return authStore.loadTokens();
    }),
  ]
};
