import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type BillsStepId = 1 | 2 | 3 | 4;
export type BillsActiveStep = BillsStepId | 'success';

export interface BillsStepperItem {
  id: BillsStepId;
  label: string;
}

@Component({
  selector: 'vmb-bills-stepper',
  templateUrl: './bills-stepper.html',
  styleUrl: './bills-stepper.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BillsStepperComponent {
  activeStep = input.required<BillsActiveStep>();

  protected readonly steps = computed<BillsStepperItem[]>(() => [
    { id: 1, label: 'Category' },
    { id: 2, label: 'Biller & Details' },
    { id: 3, label: 'Review' },
    { id: 4, label: 'Authorise' },
  ]);

  protected isActive(step: BillsStepId): boolean {
    return this.activeStep() === step;
  }

  protected isComplete(step: BillsStepId): boolean {
    const active = this.activeStep();
    return active === 'success' || (typeof active === 'number' && step < active);
  }
}
