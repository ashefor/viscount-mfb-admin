import {
  ChangeDetectionStrategy,
  Component,
  inject,
  output,
  signal,
} from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthStore } from '@core/store/auth.store';
import { AppButtonComponent } from '@shared/components/app-button/app-button';
import { AppInputComponent } from '@shared/components/app-input/app-input';
import { NoteAlertCard } from '@shared/components/note-alert-card/note-alert-card';
import { firstValueFrom } from 'rxjs';
import { AuthErrorBanner } from "@pages/auth/components/auth-error-banner/auth-error-banner";

@Component({
  selector: 'vmb-step1-email',
  imports: [ReactiveFormsModule, AppButtonComponent, AppInputComponent, NoteAlertCard, AuthErrorBanner],
  templateUrl: './step1-email.html',
  styleUrl: './step1-email.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Step1EmailComponent {
  emailSubmit = output();

  protected readonly loading = signal(false);

  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly form = this.fb.group({ user_id: ['', [Validators.required]] });

  private readonly authStore = inject(AuthStore);

  protected async onSubmit(): Promise<void> {
    if (this.form.invalid || this.loading()) return;
    try {
      await firstValueFrom(this.authStore.resetPassword(this.form.getRawValue()));
      this.emailSubmit.emit();
    } catch (error) {

    }
  }
}
