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
    :host {
      display: block;
      height: 100vh;
      overflow: hidden;
    }
    .app {
      position: relative;
      z-index: 1;
      height: 100vh;
      display: grid;
      grid-template-columns: 260px minmax(0, 1fr);
      gap: 0;
    }
    vmb-sidebar {
      position: sticky;
      top: 0;
      height: 100vh;
      overflow: hidden;
    }
    .main {
      display: flex;
      flex-direction: column;
      min-width: 0;
      height: 100vh;
      overflow-x: hidden;
      overflow-y: auto;
    }
    vmb-top-nav {
      position: sticky;
      top: 0;
      z-index: 20;
    }
    @media (max-width: 900px) {
      :host {
        height: auto;
        overflow: auto;
      }
      .app { grid-template-columns: 1fr; }
      .main {
        height: auto;
        min-height: 100vh;
      }
      vmb-sidebar { display: none; }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthenticatedLayoutComponent {}
