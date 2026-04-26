import {
  ChangeDetectionStrategy,
  Component, computed, inject, output,
  signal
} from '@angular/core';
import { AuthStore } from '@core/store/auth.store';
import { AppButtonComponent } from '@shared/components/app-button/app-button';
import { NoteAlertCard } from '@shared/components/note-alert-card/note-alert-card';

@Component({
  selector: 'app-step2-authenticator',
  imports: [AppButtonComponent, NoteAlertCard],
  templateUrl: './step2-authenticator.html',
  styleUrl: './step2-authenticator.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Step2AuthenticatorComponent {
  next = output<void>();
  back = output<void>();

  protected readonly copied = signal<boolean>(false);
  protected readonly manualKey = computed(() => this.authStore.twoFactorSetupData() ? this.authStore.twoFactorSetupData()!['secret'] : '');
  qrCodeUrlFromBase64 = computed(() => `data:image/png;base64,${this.authStore.twoFactorSetupData() ? this.authStore.twoFactorSetupData()!['qr_code'] : ''}`);
  private copyTimeout: ReturnType<typeof setTimeout> | null = null;
  authStore = inject(AuthStore);

  protected copyKey(): void {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(this.manualKey()).catch(() => {});
    }
    this.copied.set(true);
    if (this.copyTimeout) clearTimeout(this.copyTimeout);
    this.copyTimeout = setTimeout(() => this.copied.set(false), 1800);
  }
}
