import {
  ChangeDetectionStrategy,
  Component, inject,
  OnDestroy,
  output,
  signal
} from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AppButtonComponent } from '@shared/components/app-button/app-button';
import { AppInputComponent } from '@shared/components/app-input/app-input';
import { OtpInputComponent } from '@shared/components/otp-input/otp-input';
import { NoteAlertCard } from "@shared/components/note-alert-card/note-alert-card";
import { SvgIcon } from '@shared/components/svg-icon/svg-icon';
import { AuthStore } from '@core/store/auth.store';
import { firstValueFrom } from 'rxjs';
import { AuthErrorBanner } from '@pages/auth/components/auth-error-banner/auth-error-banner';


@Component({
  selector: 'app-step1-identity',
  imports: [ReactiveFormsModule, AppButtonComponent, AppInputComponent, OtpInputComponent, AuthErrorBanner, NoteAlertCard, SvgIcon],
  templateUrl: './step1-identity.html',
  styleUrl: './step1-identity.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Step1IdentityComponent implements OnDestroy {
  next = output<number>();

  protected readonly loading = signal<boolean>(false);
  protected readonly resendCooldown = signal<number>(0);

  private resendInterval: ReturnType<typeof setInterval> | null = null;


  authStore = inject(AuthStore);
  private formBuilder = inject(NonNullableFormBuilder);

  form = this.formBuilder.group({
    user_id: ['', [Validators.required]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    activation_code: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6)]],
  });

  ngOnDestroy(): void {
    if (this.resendInterval) {
      clearInterval(this.resendInterval);
    }
  }

  startCooldown(seconds: number) {
    this.resendCooldown.set(seconds);

    this.resendInterval = setInterval(() => {
      this.resendCooldown.update(count => {
        if (count <= 1) {
          clearInterval(this.resendInterval!);
          this.resendInterval = null;
          return 0;
        }
        return count - 1;
      });
    }, 1000);
  }

  async onResend(): Promise<void> {
    if (this.resendCooldown() > 0) return;

    try {
      await firstValueFrom(
        this.authStore.resendActivationCode({
          user_id: this.authStore.pendingUserId() || this.form.get('user_id')?.getRawValue() || '',
        })
      );

      // this.toast.success('Activation code sent');

      this.startCooldown(45);

    } catch {
      // this.toast.error('Failed to resend code');
    }
  }

  protected async onSubmit(): Promise<void> {
    if (this.form.invalid || this.loading()) return;

    this.loading.set(true);
    try {
      await firstValueFrom(
        this.authStore.activateUser(this.form.getRawValue())
      );

      await firstValueFrom(
        this.authStore.initiateTwoFactorSetup({
          user_id: this.authStore.pendingUserId() || this.form.get('user_id')?.getRawValue() || '',
        })
      );

      this.next.emit(2);

    } catch {
      // this.toast.error('Activation failed. Please check your code and try again.');
    } finally {
      this.loading.set(false);
    }
  }
}
