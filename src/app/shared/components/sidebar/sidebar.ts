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
import { NgOptimizedImage } from '@angular/common';

@Component({
  selector: 'vmb-sidebar',
  imports: [RouterLink, NgOptimizedImage],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarComponent {
  private readonly router = inject(Router);
  protected readonly transfersExpanded = signal(false);

  protected readonly activeRoute = toSignal(
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd),
      map(() => this.router.url),
    ),
    { initialValue: this.router.url },
  );

  protected readonly isTransfersOpen = computed(
    () => this.transfersExpanded() || this.activeRoute().includes('/transfers'),
  );

  protected toggleTransfers(): void {
    this.transfersExpanded.update((expanded) => !expanded);
  }
}
