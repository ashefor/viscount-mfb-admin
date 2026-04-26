import { trigger, transition, style, animate } from '@angular/animations';
import { ChangeDetectionStrategy, Component, DOCUMENT, inject, OnInit, signal } from '@angular/core';
import { AuthPillInfo } from '../components/auth-pill-info/auth-pill-info';
import { Step1IdentityComponent } from './components/step1-identity/step1-identity';
import { Step2AuthenticatorComponent } from './components/step2-authenticator/step2-authenticator';
import { Step3VerifyComponent } from './components/step3-verify/step3-verify';
import { Step4SuccessComponent } from './components/step4-success/step4-success';
import { ActivatedRoute } from '@angular/router';

export type Step = 1 | 2 | 3 | 4;

interface StepDefinition {
  step: Step;
  title: string;
  desc: string;
}
@Component({
  selector: 'vmb-activate-user',
  imports: [
    Step1IdentityComponent,
    Step2AuthenticatorComponent,
    Step3VerifyComponent,
    Step4SuccessComponent,
    AuthPillInfo
  ],
  templateUrl: './activate-user.html',
  styleUrl: './activate-user.scss',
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
export class ActivateUser implements OnInit {
  private readonly document = inject(DOCUMENT);

  readonly currentStep = signal<Step>(1);
  readonly route = inject(ActivatedRoute);

  readonly steps: StepDefinition[] = [
    { step: 1, title: 'Confirm your identity', desc: 'Enter your activation code and set a password' },
    { step: 2, title: 'Set up authenticator', desc: 'Scan a QR code with your authenticator app' },
    { step: 3, title: 'Verify the code', desc: 'Enter the 6-digit code from your app' },
    { step: 4, title: "You're in", desc: 'Sign in with your new credentials' },
  ];


  ngOnInit(): void {

  }

  goToStep(step: Step): void {
    this.currentStep.set(step);
    this.document.defaultView?.scrollTo({ top: 0, behavior: 'smooth' });
  }

  stepState(step: number): 'active' | 'complete' | 'inactive' {
    const current = this.currentStep();
    if (step < current) {
      return 'complete';
    }
    if (step === current) {
      return 'active';
    }
    return 'inactive';
  }
}
