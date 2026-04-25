import {
  ChangeDetectionStrategy,
  Component,
  computed,
  OnDestroy,
  output,
  signal,
} from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AppButtonComponent } from '../../../../../shared/components/app-button/app-button';
import { AppInputComponent } from '../../../../../shared/components/app-input/app-input';
import { OtpInputComponent } from '../../../../../shared/components/otp-input/otp-input';
import { NoteAlertCard } from "@shared/components/note-alert-card/note-alert-card";
import { SvgIcon } from '@shared/components/svg-icon/svg-icon';

export interface Step1Payload {
  code: string;
  password: string;
}

@Component({
  selector: 'app-step1-identity',
  imports: [ReactiveFormsModule, AppButtonComponent, AppInputComponent, OtpInputComponent, NoteAlertCard, SvgIcon],
  templateUrl: './step1-identity.html',
  styleUrl: './step1-identity.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Step1IdentityComponent implements OnDestroy {
  next = output<Step1Payload>();

  protected readonly form: FormGroup;
  protected readonly activationCode = signal<string>('');
  protected readonly loading = signal<boolean>(false);
  protected readonly showError = signal<boolean>(false);
  protected readonly otpError = signal<boolean>(false);
  protected readonly resendCooldown = signal<number>(0);

  private resendInterval: ReturnType<typeof setInterval> | null = null;

  protected readonly isStep1Valid = computed(
    () => this.activationCode().length === 6 && (this.form.get('password')?.value?.length ?? 0) >= 8
  );

  protected readonly lockIconSvg = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;
  protected readonly lockHintHtml = `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-1px;margin-right:3px"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>Locked`;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      userId: [{ value: 'VISC4821063', disabled: true }],
      password: ['', [Validators.required, Validators.minLength(8)]],
    });
  }

  ngOnDestroy(): void {
    if (this.resendInterval) clearInterval(this.resendInterval);
  }

  protected onCodeChange(value: string): void {
    this.activationCode.set(value);
  }

  protected onResend(): void {
    if (this.resendCooldown() > 0) return;
    this.resendCooldown.set(45);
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
    // In production: POST /activation/resend
  }

  protected onSubmit(): void {
    if (!this.isStep1Valid() || this.loading()) return;
    this.loading.set(true);
    this.showError.set(false);

    // Demo: '000000' simulates error
    setTimeout(() => {
      if (this.activationCode() === '000000') {
        this.showError.set(true);
        this.otpError.set(true);
        setTimeout(() => this.otpError.set(false), 500);
        this.loading.set(false);
        return;
      }
      this.loading.set(false);
      this.next.emit({
        code: this.activationCode(),
        password: this.form.value.password,
      });
    }, 900);
  }
}
