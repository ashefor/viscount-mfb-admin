import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'vmb-auth-topbar',
  templateUrl: './auth-topbar.html',
  styleUrl: './auth-topbar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthTopbarComponent {}
