import {
    ChangeDetectionStrategy,
    Component,
    inject,
    output,
    signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AppButtonComponent } from '@shared/components/app-button/app-button';
import { AppInputComponent } from '@shared/components/app-input/app-input';
import { NoteAlertCard } from '@shared/components/note-alert-card/note-alert-card';

@Component({
  selector: 'vmb-step1-email',
  imports: [ReactiveFormsModule, AppButtonComponent, AppInputComponent, NoteAlertCard],
  templateUrl: './step1-email.html',
  styleUrl: './step1-email.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Step1EmailComponent {
  emailSubmit = output<string>();

  protected readonly loading = signal(false);

  protected readonly emailIconSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>`;

  private readonly fb = inject(FormBuilder);

  protected readonly form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
  });

  protected onSubmit(): void {
    if (this.form.invalid || this.loading()) return;
    const email = (this.form.get('email')!.value ?? '').trim();
    if (!email) return;
    this.loading.set(true);
    // TODO: replace with real API call
    setTimeout(() => {
      this.loading.set(false);
      this.emailSubmit.emit(email);
    }, 900);
  }
}
