import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar';
import { TopNavComponent } from '../top-nav/top-nav';

@Component({
  selector: 'vmb-authenticated-layout',
  imports: [RouterOutlet, SidebarComponent, TopNavComponent],
  template: `
    <div class="app">
      <vmb-sidebar />
      <div class="main">
        <vmb-top-nav />
        <router-outlet />
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .app {
      position: relative;
      z-index: 1;
      min-height: 100vh;
      display: grid;
      grid-template-columns: 260px 1fr;
      gap: 0;
    }
    .main {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }
    @media (max-width: 900px) {
      .app { grid-template-columns: 1fr; }
      vmb-sidebar { display: none; }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthenticatedLayoutComponent {}
