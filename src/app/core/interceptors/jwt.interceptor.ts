// auth.interceptor.ts (refined)
import { inject } from '@angular/core';
import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, switchMap, throwError, filter, BehaviorSubject } from 'rxjs';
import { ApiService } from '@core/services/api.service'; // or wherever refresh lives
import { AuthStore } from '@core/store/auth.store';
import { SKIP_INTERCEPTOR } from './token';

let isRefreshing = false;
let refreshTokenSubject = new BehaviorSubject<string | null>(null);

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const authStore = inject(AuthStore);
  const apiService = inject(ApiService);

  // Allow skipping
  if (req.context.get(SKIP_INTERCEPTOR)) {
    return next(req);
  }

  const token = authStore.token();   // computed signal, returns accessToken
  let authReq = req;
  if (token) {
    authReq = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
  }

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      // if (error.status === 401 && !isRefreshing) {
      //   const refreshToken = authStore.refreshToken(); // computed from store
      //   if (!refreshToken) {
      //     authStore.logout(); // no refresh token, force login
      //     return throwError(() => error);
      //   }

      //   isRefreshing = true;
      //   refreshTokenSubject.next(null);

      //   return apiService.refreshToken(refreshToken).pipe(
      //     switchMap((res: any) => {
      //       // Persist the new tokens
      //       const newAccessToken = res.access_token;
      //       const newRefreshToken = res.refresh_token ?? refreshToken;
      //       // Decode and update store (handleAuthSuccess equivalent)
      //       let exp = null;
      //       try {
      //         exp = jwtDecode(newAccessToken).exp * 1000;
      //       } catch {}
      //       patchState(authStore, {
      //         accessToken: newAccessToken,
      //         refreshToken: newRefreshToken,
      //         tokenExpiresAt: exp,
      //       });
      //       // Persist to localStorage
      //       authStore.persistTokens();
      //       refreshTokenSubject.next(newAccessToken);
      //       // Retry original request with new token
      //       return next(req.clone({ setHeaders: { Authorization: `Bearer ${newAccessToken}` } }));
      //     }),
      //     catchError((refreshError) => {
      //       authStore.logout();
      //       refreshTokenSubject.next(null);
      //       return throwError(() => refreshError);
      //     })
      //   ).pipe(finalize(() => { isRefreshing = false; })); // reset flag
      // }

      if (error.status === 401 && isRefreshing) {
        // Queue while refresh is in progress
        return refreshTokenSubject.pipe(
          filter(token => token !== null),
          switchMap(newToken => next(req.clone({ setHeaders: { Authorization: `Bearer ${newToken}` } })))
        );
      }

      return throwError(() => error);
    })
  );
};