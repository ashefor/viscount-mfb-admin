import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { BreadcrumbService } from '@core/services/breadcrumb.service';
import { AppButtonComponent } from '@shared/components/app-button/app-button';
import { PageEyebrowComponent } from '@shared/components/page-eyebrow/page-eyebrow';

interface BulkCreateForm {
  batchName: FormControl<string>;
  sourceAccountId: FormControl<string>;
}

interface SourceAccount {
  id: string;
  label: string;
  nuban: string;
  balance: number;
}

interface PreviewRow {
  id: string;
  accountNumber: string;
  bank: string;
  name: string;
  amount: number;
  type: 'internal' | 'external';
  narration: string;
  status: 'valid' | 'warning' | 'error';
  note: string;
}

const SOURCE_ACCOUNTS: readonly SourceAccount[] = [
  { id: 'main', label: 'Main — Savings', nuban: '5112600042', balance: 8_250_400 },
  { id: 'business', label: 'Business — Current', nuban: '5112600891', balance: 12_840_200 },
  { id: 'ops', label: 'Operations', nuban: '5112600314', balance: 4_120_000 },
];

const PREVIEW_ROWS: readonly PreviewRow[] = [
  { id: '1', accountNumber: '0234561789', bank: 'Opay', name: 'Joshua Ogundare', amount: 125000, type: 'external', narration: 'April salary - Joshua', status: 'valid', note: 'Valid' },
  { id: '2', accountNumber: '0123456789', bank: 'GTBank', name: 'Ganiyat Adekunle', amount: 185000, type: 'external', narration: 'April salary - Ganiyat', status: 'valid', note: 'Valid' },
  { id: '3', accountNumber: '5112600891', bank: 'Viscount MFB', name: 'Irene Okonkwo', amount: 95000, type: 'internal', narration: 'April salary - Irene', status: 'valid', note: 'Valid' },
  { id: '4', accountNumber: '0098765432', bank: 'Access Bank', name: 'Adedeji Awolola', amount: 240000, type: 'external', narration: 'Vendor payment', status: 'warning', note: 'Above ₦200K - flagged for review' },
  { id: '5', accountNumber: '3344556677', bank: 'First Bank', name: 'Sayo Olatubora', amount: 80000, type: 'external', narration: 'April allowance', status: 'valid', note: 'Valid' },
  { id: '6', accountNumber: '1029384756', bank: 'Stanbic IBTC', name: 'AOC Law Firm', amount: 450000, type: 'external', narration: 'Retainer Q2', status: 'valid', note: 'Valid' },
  { id: '7', accountNumber: '9999999999', bank: 'UBA', name: '—', amount: 65000, type: 'external', narration: 'Refund', status: 'error', note: 'NUBAN failed NIBSS lookup' },
  { id: '8', accountNumber: '5544332211', bank: 'Fidelity Bank', name: 'Maryam Bello', amount: 120000, type: 'external', narration: 'Salary', status: 'valid', note: 'Valid' },
  { id: '9', accountNumber: '3456712890', bank: 'Kuda MFB', name: 'Tunde Adesoji', amount: 78500, type: 'external', narration: 'Contractor', status: 'valid', note: 'Valid' },
  { id: '10', accountNumber: '2233445566', bank: 'UBA', name: 'Funmi Adesanya', amount: 92000, type: 'external', narration: 'Refund', status: 'valid', note: 'Valid' },
  { id: '11', accountNumber: '5112600412', bank: 'Viscount MFB', name: 'Habiba Mohammed', amount: 164000, type: 'internal', narration: 'April allowance', status: 'valid', note: 'Valid' },
  { id: '12', accountNumber: '6677889900', bank: 'GTBank', name: 'Chinedu Okafor', amount: 220000, type: 'external', narration: 'Salary', status: 'valid', note: 'Valid' },
];

const TEMPLATE_CSV = `account_number,bank_code,amount,type,narration
0234561789,opay,125000.00,external,April salary - Joshua
0123456789,gtbank,185000.00,external,April salary - Ganiyat
5112600891,viscount,95000.00,internal,April salary - Irene
0098765432,access,75000.00,external,April allowance - Adedeji
`;

@Component({
  selector: 'vmb-create-bulk-transfer',
  imports: [ReactiveFormsModule, AppButtonComponent, PageEyebrowComponent],
  templateUrl: './create-bulk-transfer.html',
  styleUrls: [
    './create-bulk-transfer.scss',
    './create-bulk-transfer-upload.scss',
    './create-bulk-transfer-file.scss',
    './create-bulk-transfer-schema.scss',
    './create-bulk-transfer-preview.scss',
    './create-bulk-transfer-submit.scss',
    './create-bulk-transfer-motion.scss',
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateBulkTransferComponent implements OnInit, OnDestroy {
  private readonly breadcrumbs = inject(BreadcrumbService);
  private readonly router = inject(Router);

  protected readonly accounts = SOURCE_ACCOUNTS;
  protected readonly previewRows = PREVIEW_ROWS;
  protected readonly form = new FormGroup<BulkCreateForm>({
    batchName: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(3)] }),
    sourceAccountId: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });
  protected readonly uploadedFile = signal<File | null>(null);
  protected readonly toast = signal('');
  protected readonly isSubmitting = signal(false);
  protected readonly templateHref = `data:text/csv;charset=utf-8,${encodeURIComponent(TEMPLATE_CSV)}`;
  protected readonly selectedAccount = computed(() => {
    const id = this.form.controls.sourceAccountId.value;
    return this.accounts.find((account) => account.id === id) ?? null;
  });
  protected readonly totalAmount = computed(() => this.previewRows.reduce((total, row) => total + row.amount, 0));
  protected readonly validRows = computed(() => this.previewRows.filter((row) => row.status === 'valid').length);
  protected readonly warningRows = computed(() => this.previewRows.filter((row) => row.status === 'warning').length);
  protected readonly errorRows = computed(() => this.previewRows.filter((row) => row.status === 'error').length);
  protected readonly submittedRows = computed(() => this.previewRows.filter((row) => row.status !== 'error'));
  protected readonly internalRows = computed(() => this.submittedRows().filter((row) => row.type === 'internal'));
  protected readonly externalRows = computed(() => this.submittedRows().filter((row) => row.type === 'external'));
  protected readonly internalTotal = computed(() => this.internalRows().reduce((total, row) => total + row.amount, 0));
  protected readonly externalTotal = computed(() => this.externalRows().reduce((total, row) => total + row.amount, 0));
  protected readonly nipFees = computed(() => this.externalRows().length * 25);
  protected readonly vat = computed(() => this.nipFees() * 0.075);
  protected readonly totalDebit = computed(() => this.internalTotal() + this.externalTotal() + this.nipFees() + this.vat());
  protected readonly canSubmit = computed(() => !!this.uploadedFile() && this.form.valid && !this.isSubmitting());
  protected readonly stepOneDone = computed(() => !!this.uploadedFile());
  protected readonly stepTwoActive = computed(() => !!this.uploadedFile() && !this.selectedAccount());
  protected readonly stepTwoDone = computed(() => !!this.uploadedFile() && !!this.selectedAccount());
  protected readonly stepThreeActive = computed(() => !!this.uploadedFile() && !!this.selectedAccount());

  private toastTimer: ReturnType<typeof setTimeout> | null = null;
  private submitTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.breadcrumbs.set([
      { label: 'Banking' },
      { label: 'Transfers', route: '/transfers' },
      { label: 'Bulk Transfers', route: '/transfers/bulk' },
      { label: 'Create Batch' },
    ]);
  }

  ngOnDestroy(): void {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    if (this.submitTimer) clearTimeout(this.submitTimer);
  }

  protected onFileInput(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0] ?? null;
    this.setFile(file);
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.setFile(event.dataTransfer?.files?.[0] ?? null);
  }

  protected removeFile(): void {
    this.uploadedFile.set(null);
    this.showToast('Uploaded file removed');
  }

  protected submit(): void {
    if (!this.canSubmit()) {
      this.showToast('Pick a source account and upload your file first');
      return;
    }
    this.isSubmitting.set(true);
    this.showToast('Batch submitted for approval · BTH-202604-0049');
    this.submitTimer = setTimeout(() => {
      this.router.navigate(['/transfers/bulk']);
    }, 1100);
  }

  protected cancel(): void {
    this.router.navigate(['/transfers/bulk']);
  }

  protected formatCurrency(amount: number): string {
    return amount.toLocaleString('en-NG', { style: 'currency', currency: 'NGN' });
  }

  protected formatNuban(nuban: string): string {
    return `${nuban.slice(0, 4)} ${nuban.slice(4, 7)} ${nuban.slice(7)}`;
  }

  protected currencyWhole(amount: number): string {
    return amount.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).split('.')[0] ?? '0';
  }

  protected currencyKobo(amount: number): string {
    return `.${amount.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).split('.')[1] ?? '00'}`;
  }

  protected formatSize(file: File): string {
    return `${Math.max(1, Math.round(file.size / 1024))} KB`;
  }

  protected statusLabel(status: PreviewRow['status']): string {
    if (status === 'warning') return 'Warning';
    if (status === 'error') return 'Error';
    return 'Valid';
  }

  private setFile(file: File | null): void {
    if (!file) return;
    this.uploadedFile.set(file);
    this.showToast('File parsed - review the rows below');
  }

  private showToast(message: string): void {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toast.set(message);
    this.toastTimer = setTimeout(() => this.toast.set(''), 2600);
  }
}
