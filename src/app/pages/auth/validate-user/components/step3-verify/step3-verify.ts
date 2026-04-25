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
import { interval } from 'rxjs';
import { AppButtonComponent } from '../../../../../shared/components/app-button/app-button';
import { OtpInputComponent } from '../../../../../shared/components/otp-input/otp-input';

@Component({
  selector: 'app-step3-verify',
  imports: [AppButtonComponent, OtpInputComponent],
  templateUrl: './step3-verify.html',
  styleUrl: './step3-verify.css',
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
  protected readonly otpError = signal<boolean>(false);

  protected readonly timerBackground = signal<string>(
    `conic-gradient(var(--gold) 0%, rgba(212, 168, 67, 0.15) 0%)`
  );

  ngOnInit(): void {
    interval(1000)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.tick());
    this.tick();
  }

  private tick(): void {
    const secs = 30 - (Math.floor(Date.now() / 1000) % 30);
    const pct = ((30 - secs) / 30) * 100;
    this.timerSeconds.set(secs);
    this.timerPercent.set(pct);
    this.timerBackground.set(
      `conic-gradient(var(--gold) ${pct}%, rgba(212, 168, 67, 0.15) ${pct}%)`
    );
  }

  protected onCodeChange(value: string): void {
    this.totpCode.set(value);
  }

  protected onCodeComplete(value: string): void {
    this.totpCode.set(value);
    // Auto-submit
    setTimeout(() => {
      if (this.totpCode().length === 6 && !this.loading()) {
        this.submit();
      }
    }, 200);
  }

  protected submit(): void {
    if (this.totpCode().length !== 6 || this.loading()) return;
    this.loading.set(true);
    this.showError.set(false);

    setTimeout(() => {
      // Demo: '000000' simulates rejection
      if (this.totpCode() === '000000') {
        this.showError.set(true);
        this.otpError.set(true);
        setTimeout(() => this.otpError.set(false), 500);
        this.loading.set(false);
        return;
      }
      this.loading.set(false);
      this.next.emit();
    }, 900);
  }

  protected onRestart(): void {
    this.totpCode.set('');
    this.showError.set(false);
    this.restart.emit();
  }
}
