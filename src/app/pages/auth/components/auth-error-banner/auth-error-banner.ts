import { Component, inject } from '@angular/core';
import { AuthStore } from '@core/store/auth.store';
import { SvgIcon } from '@shared/components/svg-icon/svg-icon';
import { SafeHtmlPipe } from '@shared/pipes/safe-html.pipe';

@Component({
  selector: 'vmb-auth-error-banner',
  imports: [SvgIcon, SafeHtmlPipe],
  templateUrl: './auth-error-banner.html',
  styleUrl: './auth-error-banner.scss',
})
export class AuthErrorBanner {
  authStore = inject(AuthStore);
}
