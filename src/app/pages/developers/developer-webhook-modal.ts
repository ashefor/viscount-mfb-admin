import { CdkTrapFocus } from '@angular/cdk/a11y';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { map } from 'rxjs';
import { AppButtonComponent } from '@shared/components/app-button/app-button';
import { ModalRef } from '@shared/components/modal/modal-ref';

interface WebhookForm {
  url: FormControl<string>;
  accountCredits: FormControl<boolean>;
  transfers: FormControl<boolean>;
  billPayments: FormControl<boolean>;
}

export interface DeveloperWebhookModalResult {
  url: string;
  events: string[];
}

@Component({
  selector: 'vmb-developer-webhook-modal',
  imports: [CdkTrapFocus, ReactiveFormsModule, AppButtonComponent],
  templateUrl: './developer-webhook-modal.html',
  styleUrl: './developer-webhook-modal.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'close()',
  },
})
export class DeveloperWebhookModalComponent {
  private readonly modalRef = inject(ModalRef);

  protected readonly form = new FormGroup<WebhookForm>({
    url: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/^https:\/\/.+/)],
    }),
    accountCredits: new FormControl(true, { nonNullable: true }),
    transfers: new FormControl(true, { nonNullable: true }),
    billPayments: new FormControl(false, { nonNullable: true }),
  });
  private readonly formValue = toSignal(
    this.form.valueChanges.pipe(map(() => this.form.getRawValue())),
    { initialValue: this.form.getRawValue() },
  );
  protected readonly canSave = computed(() => {
    const value = this.formValue();
    return this.form.valid && (value.accountCredits || value.transfers || value.billPayments);
  });

  protected save(): void {
    if (!this.canSave()) return;
    const value = this.form.getRawValue();
    const events: string[] = [];
    if (value.accountCredits) events.push('account.credit');
    if (value.transfers) events.push('transfer.completed');
    if (value.billPayments) events.push('bill.payment');
    this.modalRef.close({ url: value.url, events } satisfies DeveloperWebhookModalResult);
  }

  protected close(): void {
    this.modalRef.close();
  }
}
