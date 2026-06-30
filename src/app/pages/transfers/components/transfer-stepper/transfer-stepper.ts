import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type TransferStepId = 1 | 2 | 3;
export type TransferActiveStep = TransferStepId | 'success';

interface TransferStepperItem {
  id: TransferStepId;
  label: string;
}

@Component({
  selector: 'vmb-transfer-stepper',
  templateUrl: './transfer-stepper.html',
  styleUrl: './transfer-stepper.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransferStepperComponent {
  activeStep = input.required<TransferActiveStep>();

  protected readonly steps = computed<TransferStepperItem[]>(() => [
    { id: 1, label: 'Recipient & Amount' },
    { id: 2, label: 'Review' },
    { id: 3, label: 'Authenticate' },
  ]);

  protected isActive(step: TransferStepId): boolean {
    return this.activeStep() === step;
  }

  protected isComplete(step: TransferStepId): boolean {
    const active = this.activeStep();
    return active === 'success' || (typeof active === 'number' && step < active);
  }
}
