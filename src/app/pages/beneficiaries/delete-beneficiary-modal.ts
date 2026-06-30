import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { AppButtonComponent } from '@shared/components/app-button/app-button';
import { ModalRef } from '@shared/components/modal/modal-ref';
import { DIALOG_DATA } from '@shared/components/modal/modal-token';
import { DeleteBeneficiaryModalData } from './beneficiaries.models';

@Component({
  selector: 'vmb-delete-beneficiary-modal',
  imports: [AppButtonComponent],
  templateUrl: './delete-beneficiary-modal.html',
  styleUrl: './delete-beneficiary-modal.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'close()',
  },
})
export class DeleteBeneficiaryModalComponent {
  private readonly modalRef = inject(ModalRef);
  protected readonly data = inject(DIALOG_DATA) as DeleteBeneficiaryModalData;

  protected close(): void {
    this.modalRef.close(false);
  }

  protected confirm(): void {
    this.modalRef.close(true);
  }
}
