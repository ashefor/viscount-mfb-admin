import {
    ChangeDetectionStrategy,
    Component,
    computed,
    inject,
    signal,
} from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { BreadcrumbService } from '@core/services/breadcrumb.service';

@Component({
  selector: 'vmb-top-nav',
  imports: [RouterLink],
  templateUrl: './top-nav.html',
  styleUrl: './top-nav.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TopNavComponent {
  private readonly router = inject(Router);
  private readonly breadcrumbService = inject(BreadcrumbService);
  private readonly currentHour = signal(new Date().getHours());

  private readonly activeUrl = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => this.router.url),
    ),
    { initialValue: this.router.url },
  );

  protected readonly isDashboard = computed(() => {
    const url = this.activeUrl();
    return url === '/dashboard' || url === '/' || url === '';
  });

  protected readonly crumbs = computed(() => this.breadcrumbService.crumbs());

  protected readonly greeting = computed<string>(() => {
    const hour = this.currentHour();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  });

  protected signOut(): void {
    this.router.navigate(['/auth/login']);
  }
}
