import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { firstValueFrom, interval } from 'rxjs';
import { AppButtonComponent } from '@shared/components/app-button/app-button';
import { OtpInputComponent } from '@shared/components/otp-input/otp-input';
import { AuthStore } from '@core/store/auth.store';

@Component({
  selector: 'app-step3-verify',
  imports: [AppButtonComponent, OtpInputComponent],
  templateUrl: './step3-verify.html',
  styleUrl: './step3-verify.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Step3VerifyComponent implements OnInit {
  next = output<void>();
  back = output<void>();
  restart = output<void>();

  private readonly destroyRef = inject(DestroyRef);

  protected readonly totpCode = signal<string>('');
  protected readonly timerSeconds = signal<number>(30);
  protected readonly timerPercent = signal<number>(0);
  protected readonly loading = signal<boolean>(false);
  protected readonly showError = signal<boolean>(false);

  protected readonly timerBackground = signal<string>(
    `conic-gradient(var(--gold) 0%, rgba(212, 168, 67, 0.15) 0%)`
  );

  private readonly authStore = inject(AuthStore);

  ngOnInit(): void {
    interval(1000)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.tick());
    this.tick();
  }

  private tick(): void {
    const secs = 30 - (Math.floor(Date.now() / 1000) % 30);
    const percent = ((30 - secs) / 30) * 100;
    this.timerSeconds.set(secs);
    this.timerPercent.set(percent);
    this.timerBackground.set(
      `conic-gradient(var(--gold) ${percent}%, rgba(212, 168, 67, 0.15) ${percent}%)`
    );
  }

  protected onCodeChange(value: string): void {
    this.totpCode.set(value);
  }

  protected onCodeComplete(value: string): void {
    this.totpCode.set(value);
  }

  protected async submit(): Promise<void> {
    if (this.totpCode().length !== 6 || this.loading()) return;
    this.loading.set(true);
    this.showError.set(false);

    try {
      await firstValueFrom(
        this.authStore.completeTwoFactorSetup({
          user_id: this.authStore.pendingUserId() || '',
          code: this.totpCode(),
        })
      );
      this.next.emit();
    } catch (error) {
      this.showError.set(true);
    } finally {
      this.loading.set(false);
    }
  }

  protected onRestart(): void {
    this.totpCode.set('');
    this.showError.set(false);
    this.restart.emit();
  }
}
