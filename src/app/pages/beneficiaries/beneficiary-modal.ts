import { ChangeDetectionStrategy, Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { map } from 'rxjs';
import { AppButtonComponent } from '@shared/components/app-button/app-button';
import { ModalRef } from '@shared/components/modal/modal-ref';
import { DIALOG_DATA } from '@shared/components/modal/modal-token';
import {
  BeneficiaryForm,
  BeneficiaryModalData,
  BeneficiaryModalResult,
} from './beneficiaries.models';

@Component({
  selector: 'vmb-beneficiary-modal',
  imports: [ReactiveFormsModule, AppButtonComponent],
  templateUrl: './beneficiary-modal.html',
  styleUrl: './beneficiary-modal.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'close()',
  },
})
export class BeneficiaryModalComponent implements OnDestroy {
  private readonly modalRef = inject(ModalRef);
  protected readonly data = inject(DIALOG_DATA) as BeneficiaryModalData;
  protected readonly editing = this.data.beneficiary;
  protected readonly resolvedName = signal(this.editing?.name ?? '');
  protected readonly resolving = signal(false);
  protected readonly form = new FormGroup<BeneficiaryForm>({
    bankCode: new FormControl(this.editing?.bankCode ?? 'viscount', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    account: new FormControl(this.editing?.account ?? '', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/^\d{10}$/)],
    }),
    nickname: new FormControl(this.editing?.nickname ?? '', {
      nonNullable: true,
      validators: [Validators.maxLength(40)],
    }),
    favourite: new FormControl(this.editing?.favourite ?? false, { nonNullable: true }),
  });
  private readonly formValue = toSignal(
    this.form.valueChanges.pipe(map(() => this.form.getRawValue())),
    { initialValue: this.form.getRawValue() },
  );
  protected readonly selectedBankName = computed(() => {
    const value = this.formValue();
    return this.data.banks.find((bank) => bank.code === value.bankCode)?.name ?? this.data.banks[0]?.name ?? '';
  });
  protected readonly canSave = computed(
    () => this.form.valid && !!this.resolvedName() && !this.resolving(),
  );
  private resolveTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnDestroy(): void {
    if (this.resolveTimer) clearTimeout(this.resolveTimer);
  }

  protected onAccountInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = input.value.replace(/\D/g, '').slice(0, 10);
    input.value = value;
    this.form.controls.account.setValue(value);
    if (this.editing) return;
    this.resolvedName.set('');
    if (this.resolveTimer) clearTimeout(this.resolveTimer);
    if (value.length === 10) {
      this.resolving.set(true);
      this.resolveTimer = setTimeout(() => {
        const names = ['Adebayo Williams', 'Chioma Nwosu', 'Habiba Mohammed', 'Tunde Olatunji', 'Funmi Adesanya'];
        this.resolvedName.set(names[value.charCodeAt(0) % names.length]);
        this.resolving.set(false);
      }, 700);
    } else {
      this.resolving.set(false);
    }
  }

  protected toggleFavourite(): void {
    const control = this.form.controls.favourite;
    control.setValue(!control.value);
    control.markAsDirty();
  }

  protected save(): void {
    if (!this.canSave()) return;
    const value = this.form.getRawValue();
    const result: BeneficiaryModalResult = {
      ...value,
      resolvedName: this.resolvedName(),
    };
    this.modalRef.close(result);
  }

  protected close(): void {
    this.modalRef.close();
  }
}
