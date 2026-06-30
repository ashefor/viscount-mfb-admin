import {
  animate,
  style,
  transition,
  trigger,
} from '@angular/animations';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnDestroy,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthTopbarComponent } from '../components/auth-topbar/auth-topbar';
import { Step1EmailComponent } from './components/step1-email/step1-email';
import { Step2ResetComponent } from './components/step2-reset/step2-reset';
import { StepSuccessComponent } from './components/step-success/step-success';
import { AuthFooter } from '../components/auth-footer/auth-footer';
import { AuthFormCardFooter } from '../components/auth-form-card-footer/auth-form-card-footer';

export type ForgotStep = 'user_id' | 'reset' | 'success';

@Component({
  selector: 'app-forgot-password',
  imports: [
    RouterLink,
    AuthTopbarComponent,
    Step1EmailComponent,
    Step2ResetComponent,
    StepSuccessComponent,
    AuthFooter,
    AuthFormCardFooter
  ],
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [
    trigger('fadeSlide', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateX(12px)' }),
        animate(
          '400ms cubic-bezier(0.2, 0.7, 0.2, 1)',
          style({ opacity: 1, transform: 'translateX(0)' }),
        ),
      ]),
    ]),
  ],
})
export class ForgotPassword implements OnDestroy {
  protected readonly currentStep = signal<ForgotStep>('user_id');

  private readonly router = inject(Router);

  ngOnDestroy(): void {
    // this.s
  }

  stepState(num: 1 | 2): 'active' | 'complete' | 'inactive' {
    const step = this.currentStep();
    if (num === 1) {
      return step === 'user_id' ? 'active' : 'complete';
    }
    if (step === 'reset') return 'active';
    if (step === 'success') return 'complete';
    return 'inactive';
  }

  onEmailSubmit(): void {
    this.currentStep.set('reset');
  }

  onSuccess(): void {
    this.currentStep.set('success');
  }

  onBack(): void {
    this.currentStep.set('user_id');
  }

  onSignIn(): void {
    this.router.navigate(['/auth/login']);
  }
}

