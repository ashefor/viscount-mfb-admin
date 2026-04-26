import { Component, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { LazyLoadRouterLoaderService } from '@shared/components/lazy-loading-loader/lazy-loading';
import { LazyLoadingLoader } from '@shared/components/lazy-loading-loader/lazy-loading-loader';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, LazyLoadingLoader],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  loading = true;

  router = inject(Router);
  loadingService = inject(LazyLoadRouterLoaderService);
  isMobile = false;

  constructor() {
    this.loadingService.loading$
      .subscribe(loading => this.loading = loading);
  }
}
