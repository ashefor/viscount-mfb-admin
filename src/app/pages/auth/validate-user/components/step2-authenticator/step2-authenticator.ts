import {
  ChangeDetectionStrategy,
  Component,
  output,
  signal,
} from '@angular/core';
import { AppButtonComponent } from '@shared/components/app-button/app-button';
import { NoteAlertCard } from '@shared/components/note-alert-card/note-alert-card';

@Component({
  selector: 'app-step2-authenticator',
  imports: [AppButtonComponent, NoteAlertCard],
  templateUrl: './step2-authenticator.html',
  styleUrl: './step2-authenticator.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Step2AuthenticatorComponent {
  next = output<void>();
  back = output<void>();

  protected readonly copied = signal<boolean>(false);
  protected readonly manualKey = 'JBSWY3DPEHPK3PXPJBSWY3DP';
  protected readonly displayKey = 'JBSW Y3DP EHPK 3PXP JBSW Y3DP';
  private copyTimeout: ReturnType<typeof setTimeout> | null = null;

  protected copyKey(): void {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(this.manualKey).catch(() => {});
    }
    this.copied.set(true);
    if (this.copyTimeout) clearTimeout(this.copyTimeout);
    this.copyTimeout = setTimeout(() => this.copied.set(false), 1800);
  }
}
