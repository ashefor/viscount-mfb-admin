import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject, OnDestroy,
  OnInit,
  output,
  signal
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AppButtonComponent } from '@shared/components/app-button/app-button';
import { AppInputComponent } from '@shared/components/app-input/app-input';
import { OtpInputComponent } from '@shared/components/otp-input/otp-input';
import { AuthErrorBanner } from "@pages/auth/components/auth-error-banner/auth-error-banner";
import { AuthStore } from '@core/store/auth.store';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'vmb-step2-reset',
  imports: [ReactiveFormsModule, AppButtonComponent, AppInputComponent, OtpInputComponent, AuthErrorBanner],
  templateUrl: './step2-reset.html',
  styleUrl: './step2-reset.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Step2ResetComponent implements OnInit, OnDestroy {
  success = output<void>();
  back = output<void>();

  protected readonly loading = signal(false);
  protected readonly resendCooldown = signal(0);

  private readonly formBuilder = inject(NonNullableFormBuilder);

  protected readonly form = this.formBuilder.group({
    reset_code: [''],
    password: ['', [Validators.required, Validators.minLength(8), Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/)]],
    confirmPassword: ['', [Validators.required, Validators.minLength(8), Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/)]],
  });

  protected readonly passwordValue = toSignal(
    this.form.get('password')!.valueChanges,
    { initialValue: '' },
  );

  protected readonly confirmPasswordValue = toSignal(
    this.form.get('confirmPassword')!.valueChanges,
    { initialValue: '' },
  );

  protected readonly hasLength = computed(() => (this.passwordValue() ?? '').length >= 8);
  protected readonly hasUpper = computed(() => /[A-Z]/.test(this.passwordValue() ?? ''));
  protected readonly hasNumber = computed(() => /[0-9]/.test(this.passwordValue() ?? ''));
  protected readonly hasSpecial = computed(() => /[^a-zA-Z0-9]/.test(this.passwordValue() ?? ''));

  protected readonly passwordsMatch = computed(
    () => (this.confirmPasswordValue() ?? '').length > 0 && this.passwordValue() === this.confirmPasswordValue(),
  );

  protected readonly passwordsMismatch = computed(
    () => (this.confirmPasswordValue() ?? '').length > 0 && this.passwordValue() !== this.confirmPasswordValue(),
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

  private readonly authStore = inject(AuthStore);

  ngOnInit(): void {
    this.startCooldown(45);
  }

  ngOnDestroy(): void {
    if (this.resendInterval) clearInterval(this.resendInterval);
  }

  startCooldown(seconds: number): void {
    this.resendCooldown.set(seconds);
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


  protected async onResend(): Promise<void> {
    if (this.resendCooldown() > 0) return;
     try {
      await firstValueFrom(
        this.authStore.resendActivationCode({
          user_id: this.authStore.pendingUserId()!
        })
      );

      // this.toast.success('Activation code sent');

      this.startCooldown(45);

    } catch {
      // this.toast.error('Failed to resend code');
    }
  }

  protected onUseOtherEmail(): void {
    if (this.resendInterval) {
      clearInterval(this.resendInterval);
      this.resendInterval = null;
    }
    this.back.emit();
  }

  protected async onSubmit(): Promise<void> {
    if (this.form.invalid || this.loading() || this.passwordsMismatch()) return;
    try {
      const formValue = this.form.getRawValue();
      await firstValueFrom(
        this.authStore.completePasswordReset({
        user_id: this.authStore.pendingUserId()!,
        reset_code: formValue.reset_code,
        password: formValue.password,
      })
      )
      this.success.emit();
    } catch (error) {
      // Handle error (e.g., show error message)
    }
  }
}
