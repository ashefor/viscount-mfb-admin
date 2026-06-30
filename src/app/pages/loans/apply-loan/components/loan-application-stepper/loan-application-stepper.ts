import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type LoanApplicationStepId = 1 | 2 | 3 | 4 | 5;
export type LoanApplicationActiveStep = LoanApplicationStepId | 'success';

interface LoanApplicationStepperItem {
  id: LoanApplicationStepId;
  label: string;
}

@Component({
  selector: 'vmb-loan-application-stepper',
  templateUrl: './loan-application-stepper.html',
  styleUrl: './loan-application-stepper.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoanApplicationStepperComponent {
  activeStep = input.required<LoanApplicationActiveStep>();

  protected readonly steps = computed<LoanApplicationStepperItem[]>(() => [
    { id: 1, label: 'Product' },
    { id: 2, label: 'Amount & Tenor' },
    { id: 3, label: 'Purpose' },
    { id: 4, label: 'Documents' },
    { id: 5, label: 'Review & Submit' },
  ]);

  protected isActive(step: LoanApplicationStepId): boolean {
    return this.activeStep() === step;
  }

  protected isComplete(step: LoanApplicationStepId): boolean {
    const active = this.activeStep();
    return active === 'success' || (typeof active === 'number' && step < active);
  }
}
