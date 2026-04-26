import { Injectable, inject } from '@angular/core';
import { Router, NavigationStart, NavigationEnd, NavigationCancel, NavigationError, RouteConfigLoadStart, RouteConfigLoadEnd } from '@angular/router';
import { map, scan, distinctUntilChanged } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class LazyLoadRouterLoaderService {
  private router = inject(Router);

  loading$ = this.router.events.pipe(
    scan((state, event) => {
      if (event instanceof NavigationStart) {
        state.nav = true;
      }

      if (
        event instanceof NavigationEnd ||
        event instanceof NavigationCancel ||
        event instanceof NavigationError
      ) {
        state.nav = false;
      }

      if (event instanceof RouteConfigLoadStart) {
        state.lazy++;
      }

      if (event instanceof RouteConfigLoadEnd) {
        state.lazy = Math.max(0, state.lazy - 1);
      }

      return state;
    }, { nav: false, lazy: 0 }),

    map(state => state.nav || state.lazy > 0),

    distinctUntilChanged()
  );
}