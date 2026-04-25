import {
    ChangeDetectionStrategy,
    Component,
    computed,
    inject,
    input,
    OnDestroy,
    OnInit,
    output,
    signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AppButtonComponent } from '@shared/components/app-button/app-button';
import { AppInputComponent } from '@shared/components/app-input/app-input';
import { OtpInputComponent } from '@shared/components/otp-input/otp-input';

@Component({
  selector: 'vmb-step2-reset',
  imports: [ReactiveFormsModule, AppButtonComponent, AppInputComponent, OtpInputComponent],
  templateUrl: './step2-reset.html',
  styleUrl: './step2-reset.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Step2ResetComponent implements OnInit, OnDestroy {
  email = input.required<string>();
  success = output<void>();
  back = output<void>();

  protected readonly loading = signal(false);
  protected readonly resendCooldown = signal(0);

  private readonly fb = inject(FormBuilder);

  protected readonly form = this.fb.group({
    token: [''],
    password: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', [Validators.required]],
  });

  protected readonly passwordValue = toSignal(
    this.form.get('password')!.valueChanges,
    { initialValue: '' },
  );

  protected readonly confirmValue = toSignal(
    this.form.get('confirmPassword')!.valueChanges,
    { initialValue: '' },
  );

  protected readonly tokenValue = toSignal(
    this.form.get('token')!.valueChanges,
    { initialValue: '' },
  );

  protected readonly hasLength = computed(() => (this.passwordValue() ?? '').length >= 8);
  protected readonly hasUpper = computed(() => /[A-Z]/.test(this.passwordValue() ?? ''));
  protected readonly hasNumber = computed(() => /[0-9]/.test(this.passwordValue() ?? ''));
  protected readonly hasSpecial = computed(() => /[^a-zA-Z0-9]/.test(this.passwordValue() ?? ''));

  protected readonly passwordsMatch = computed(
    () => (this.confirmValue() ?? '').length > 0 && this.passwordValue() === this.confirmValue(),
  );

  protected readonly passwordsMismatch = computed(
    () => (this.confirmValue() ?? '').length > 0 && this.passwordValue() !== this.confirmValue(),
  );

  protected readonly resendDisplay = computed(() => {
    const secs = this.resendCooldown();
    if (secs <= 0) return '';
    const m = Math.floor(secs / 60);
    const s = String(secs % 60).padStart(2, '0');
    return `· ${m}:${s}`;
  });

  protected readonly tokenCellStyle =
    'font-family: var(--serif); font-size: 22px; font-weight: 700; color: var(--navy); caret-color: var(--red); text-transform: uppercase;';

  private resendInterval: ReturnType<typeof setInterval> | null = null;

  ngOnInit(): void {
    this.startResendTimer();
  }

  ngOnDestroy(): void {
    if (this.resendInterval) clearInterval(this.resendInterval);
  }

  protected startResendTimer(): void {
    this.resendCooldown.set(45);
    if (this.resendInterval) clearInterval(this.resendInterval);
    this.resendInterval = setInterval(() => {
      this.resendCooldown.update((v) => {
        if (v <= 1) {
          clearInterval(this.resendInterval!);
          this.resendInterval = null;
          return 0;
        }
        return v - 1;
      });
    }, 1000);
  }

  protected onResend(): void {
    if (this.resendCooldown() > 0) return;
    this.startResendTimer();
  }

  protected onUseOtherEmail(): void {
    if (this.resendInterval) {
      clearInterval(this.resendInterval);
      this.resendInterval = null;
    }
    this.back.emit();
  }

  protected onSubmit(): void {
    const token = this.tokenValue() ?? '';
    if (token.length !== 6 || this.loading()) return;
    if (!this.passwordsMatch() || !this.hasLength()) return;
    this.loading.set(true);
    // TODO: replace with real API call
    setTimeout(() => {
      this.loading.set(false);
      this.success.emit();
    }, 1200);
  }
}
