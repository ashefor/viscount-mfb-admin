import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnDestroy,
  OnInit,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AppButtonComponent } from '../../../shared/components/app-button/app-button';
import { AppInputComponent } from '../../../shared/components/app-input/app-input';
import { NoteAlertCard } from '../../../shared/components/note-alert-card/note-alert-card';
import { OtpInputComponent } from '../../../shared/components/otp-input/otp-input';
import { AuthTopbarComponent } from '../components/auth-topbar/auth-topbar';
import { AuthFooter } from '../components/auth-footer/auth-footer';
import { AuthPillInfo } from '../components/auth-pill-info/auth-pill-info';
import { AuthFormCardFooter } from '../components/auth-form-card-footer/auth-form-card-footer';

@Component({
  selector: 'vmb-login',
  imports: [
    ReactiveFormsModule,
    AuthTopbarComponent,
    AppButtonComponent,
    AppInputComponent,
    OtpInputComponent,
    NoteAlertCard,
    AuthFooter,
    AuthPillInfo,
    AuthFormCardFooter
  ],
  templateUrl: './login.html',
  styleUrl: './login.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Login implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);

  protected readonly form = this.fb.group({
    userId: ['', Validators.required],
    password: ['', Validators.required],
    otpCode: [''],
    trustDevice: [false],
  });

  protected readonly loading = signal<boolean>(false);
  protected readonly otpError = signal<boolean>(false);
  protected readonly resendCooldown = signal<number>(45);

  protected readonly resendDisplay = computed<string>(() => {
    const s = this.resendCooldown();
    if (s <= 0) return '';
    const m = Math.floor(s / 60);
    const sec = (s % 60).toString().padStart(2, '0');
    return `· ${m}:${sec}`;
  });

  private resendIntervalRef: ReturnType<typeof setInterval> | null = null;


  ngOnInit(): void {
    this.startResendTimer();
  }

  ngOnDestroy(): void {
    if (this.resendIntervalRef) clearInterval(this.resendIntervalRef);
  }

  protected onSubmit(): void {
    if (this.loading()) return;
    this.loading.set(true);
    setTimeout(() => this.loading.set(false), 1400);
  }

  protected onResend(): void {
    if (this.resendCooldown() > 0) return;
    this.resendCooldown.set(45);
    this.startResendTimer();
  }

  protected onOtpComplete(_code: string): void {
    this.otpError.set(false);
  }

  private startResendTimer(): void {
    if (this.resendIntervalRef) clearInterval(this.resendIntervalRef);
    this.resendIntervalRef = setInterval(() => {
      const current = this.resendCooldown();
      if (current <= 0) {
        clearInterval(this.resendIntervalRef!);
        this.resendIntervalRef = null;
        return;
      }
      this.resendCooldown.update(v => v - 1);
    }, 1000);
  }
}

