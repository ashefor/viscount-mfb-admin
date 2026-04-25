import {
  animate,
  style,
  transition,
  trigger,
} from '@angular/animations';
import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  inject,
  signal,
} from '@angular/core';
import { Step1IdentityComponent } from './components/step1-identity/step1-identity';
import { Step2AuthenticatorComponent } from './components/step2-authenticator/step2-authenticator';
import { Step3VerifyComponent } from './components/step3-verify/step3-verify';
import { Step4SuccessComponent } from './components/step4-success/step4-success';
import { AuthPillInfo } from '../components/auth-pill-info/auth-pill-info';

export type Step = 1 | 2 | 3 | 4;

interface StepDef {
  num: number;
  title: string;
  desc: string;
}

@Component({
  selector: 'app-validate-user',
  imports: [
    Step1IdentityComponent,
    Step2AuthenticatorComponent,
    Step3VerifyComponent,
    Step4SuccessComponent,
    AuthPillInfo
  ],
  templateUrl: './validate-user.html',
  styleUrl: './validate-user.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [
    trigger('fadeSlide', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateX(12px)' }),
        animate('400ms cubic-bezier(0.2, 0.7, 0.2, 1)', style({ opacity: 1, transform: 'translateX(0)' })),
      ]),
    ]),
  ],
})
export class ValidateUser {
  private readonly document = inject(DOCUMENT);

  readonly currentStep = signal<Step>(2);

  readonly steps: StepDef[] = [
    { num: 1, title: 'Confirm your identity', desc: 'Enter your activation code and set a password' },
    { num: 2, title: 'Set up authenticator', desc: 'Scan a QR code with your authenticator app' },
    { num: 3, title: 'Verify the code', desc: 'Enter the 6-digit code from your app' },
    { num: 4, title: "You're in", desc: 'Sign in with your new credentials' },
  ];

  goToStep(step: Step): void {
    this.currentStep.set(step);
    this.document.defaultView?.scrollTo({ top: 0, behavior: 'smooth' });
  }

  stepState(num: number): 'active' | 'complete' | 'inactive' {
    const current = this.currentStep();
    if (num < current) return 'complete';
    if (num === current) return 'active';
    return 'inactive';
  }
}

