/**
 * Copyright (c) 2024 Princeps Credit Systems Limited
 *
 * This code is the property of Princeps Credit Systems Limited. Unauthorized copying,
 * sharing, or use of this code, via any medium, is strictly prohibited
 * without express permission from Princeps Credit Systems Limited.
 *
 * @author     Michael Ashefor
 * @license    Proprietary
 * @version    1.0.0
 * @link       https://www.princepscreditsystemslimited.com
 */

import {
  HttpInterceptorFn
} from '@angular/common/http';
import { inject } from '@angular/core';
import {
  catchError, throwError, finalize,
  BehaviorSubject
} from 'rxjs';
import { LoaderService } from '@core/services/loader.service';
import { SKIP_INTERCEPTOR, SKIP_LOADER } from './token';

let isRefreshing = false;
const refreshTokenSubject = new BehaviorSubject<string | null>(null);

export const jwtInterceptor: HttpInterceptorFn = (request, next) => {
  const loaderService = inject(LoaderService);

  // 1. Early Exit: Skip everything if requested
  if (request.context.get(SKIP_INTERCEPTOR)) {
    return next(request);
  }

  function generateRequestKey() {
    const now = new Date();
    const pad = (n: number, l = 2) => String(n).padStart(l, '0');
    const date = now.getFullYear()
      + pad(now.getMonth() + 1) + pad(now.getDate())
      + pad(now.getHours()) + pad(now.getMinutes())
      + pad(now.getSeconds());
    const numbers: number[] = [];
    let remaining = 1000;
    for (let i = 0; i < 6; i++) {
      const max = Math.min(remaining - (6 - i), 9999);
      const n = Math.floor(Math.random() * max) + 1;
      numbers.push(n);
      remaining -= n;
    }
    numbers.push(remaining);
    const numBlock = numbers.map(n => String(n).padStart(4, '0')).join('');
    const randChar = () => String.fromCharCode(65 + Math.floor(Math.random() * 26));
    const alpha1 = Array.from({ length: 7 }, randChar).join('');
    const digits = Array.from({ length: 30 }, () => Math.floor(Math.random() * 10)).join('');
    const alpha2 = Array.from({ length: 20 }, randChar).join('');
    console.log('Generated Request Key:', date + numBlock + alpha1 + digits + alpha2);
    return date + numBlock + alpha1 + digits + alpha2;
  }

  // 2. Loader Management
  const shouldShowLoader = !request.context.get(SKIP_LOADER);
  if (shouldShowLoader) {
    loaderService.show();
  }

 request = request.clone({
    setHeaders: {
      'Request-key': generateRequestKey()
    }
  });

  return next(request).pipe(
    catchError((error) => {
      // Re-throw so the component knows it failed
      return throwError(() => error);
    }),
    finalize(() => {
      if (shouldShowLoader) {
        loaderService.hide();
      }
    })
  );
};