import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnDestroy,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';
import { BreadcrumbService } from '@core/services/breadcrumb.service';
import { AmountInputComponent } from '@shared/components/amount-input/amount-input';
import { AppButtonComponent } from '@shared/components/app-button/app-button';
import { AppInputComponent } from '@shared/components/app-input/app-input';
import { PageEyebrowComponent } from '@shared/components/page-eyebrow/page-eyebrow';
import {
  EMPLOYMENT_OPTIONS,
  LOAN_ACCOUNTS,
  LOAN_CONSENTS,
  LOAN_DOCUMENTS,
  LOAN_PRODUCTS,
  LOAN_PURPOSES,
  LOAN_TENORS,
  LoanAccountId,
  LoanConsentId,
  LoanDocument,
  LoanDocumentId,
  LoanProduct,
  LoanProductId,
} from '../loans-data';
import {
  LoanApplicationActiveStep,
  LoanApplicationStepId,
  LoanApplicationStepperComponent,
} from './components/loan-application-stepper/loan-application-stepper';

interface LoanDocumentControls {
  id: FormControl<boolean>;
  payslip: FormControl<boolean>;
  statement: FormControl<boolean>;
  employment: FormControl<boolean>;
  utility: FormControl<boolean>;
}

interface LoanConsentControls {
  truth: FormControl<boolean>;
  das: FormControl<boolean>;
  credit: FormControl<boolean>;
  terms: FormControl<boolean>;
}

interface LoanApplicationForm {
  product: FormControl<LoanProductId>;
  amount: FormControl<number>;
  tenor: FormControl<number>;
  disburseAccount: FormControl<LoanAccountId>;
  purpose: FormControl<string>;
  purposeDetail: FormControl<string>;
  monthlyIncome: FormControl<number>;
  employment: FormControl<string>;
  employer: FormControl<string>;
  documents: FormGroup<LoanDocumentControls>;
  consents: FormGroup<LoanConsentControls>;
}

interface SuccessData {
  reference: string;
  submittedAt: string;
}

@Component({
  selector: 'vmb-apply-loan',
  imports: [
    ReactiveFormsModule,
    AmountInputComponent,
    AppButtonComponent,
    AppInputComponent,
    PageEyebrowComponent,
    LoanApplicationStepperComponent,
  ],
  templateUrl: './apply-loan.html',
  styleUrls: ['./apply-loan.scss', './apply-loan-review.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApplyLoanComponent implements OnInit, OnDestroy {
  private readonly breadcrumbService = inject(BreadcrumbService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly loanProducts = LOAN_PRODUCTS;
  protected readonly loanTenors = LOAN_TENORS;
  protected readonly loanAccounts = LOAN_ACCOUNTS;
  protected readonly loanPurposes = LOAN_PURPOSES;
  protected readonly employmentOptions = EMPLOYMENT_OPTIONS;
  protected readonly loanDocuments = LOAN_DOCUMENTS;
  protected readonly loanConsents = LOAN_CONSENTS;

  protected readonly form = new FormGroup<LoanApplicationForm>({
    product: new FormControl<LoanProductId>('das', { nonNullable: true }),
    amount: new FormControl(500_000, { nonNullable: true }),
    tenor: new FormControl(12, { nonNullable: true }),
    disburseAccount: new FormControl<LoanAccountId>('main', { nonNullable: true }),
    purpose: new FormControl('', { nonNullable: true }),
    purposeDetail: new FormControl('', { nonNullable: true }),
    monthlyIncome: new FormControl(0, { nonNullable: true }),
    employment: new FormControl('', { nonNullable: true }),
    employer: new FormControl('', { nonNullable: true }),
    documents: new FormGroup<LoanDocumentControls>({
      id: new FormControl(false, { nonNullable: true }),
      payslip: new FormControl(true, { nonNullable: true }),
      statement: new FormControl(false, { nonNullable: true }),
      employment: new FormControl(false, { nonNullable: true }),
      utility: new FormControl(false, { nonNullable: true }),
    }),
    consents: new FormGroup<LoanConsentControls>({
      truth: new FormControl(false, { nonNullable: true }),
      das: new FormControl(false, { nonNullable: true }),
      credit: new FormControl(false, { nonNullable: true }),
      terms: new FormControl(false, { nonNullable: true }),
    }),
  });

  private readonly formValue = toSignal(
    this.form.valueChanges.pipe(map(() => this.form.getRawValue())),
    { initialValue: this.form.getRawValue() },
  );

  protected readonly activeStep = signal<LoanApplicationActiveStep>(1);
  protected readonly isSubmitting = signal(false);
  protected readonly successData = signal<SuccessData | null>(null);
  protected readonly uploadedDocumentLabels = signal<Record<LoanDocumentId, string>>({
    id: '',
    payslip: 'payslips_jan_feb_mar_2026.pdf · 1.8 MB',
    statement: '',
    employment: '',
    utility: '',
  });

  protected readonly selectedProduct = computed(() => this.productById(this.formValue().product));
  protected readonly amount = computed(() => this.formValue().amount);
  protected readonly tenor = computed(() => this.formValue().tenor);
  protected readonly monthlyPayment = computed(() =>
    this.calculateMonthlyPayment(this.amount(), this.selectedProduct().rate, this.tenor()),
  );
  protected readonly totalRepayable = computed(() => this.monthlyPayment() * this.tenor());
  protected readonly totalInterest = computed(() => Math.max(this.totalRepayable() - this.amount(), 0));
  protected readonly processingFee = computed(() => this.amount() * 0.02);
  protected readonly showAffordability = computed(
    () => this.amount() >= this.selectedProduct().minAmount,
  );
  protected readonly amountHint = computed(() => {
    const product = this.selectedProduct();
    return `Between ${this.formatCompactCurrency(product.minAmount)} and ${this.formatCompactCurrency(product.maxAmount)}`;
  });
  protected readonly purposeCount = computed(() => this.formValue().purposeDetail.length);
  protected readonly selectedDisbursementAccount = computed(
    () =>
      this.loanAccounts.find((account) => account.id === this.formValue().disburseAccount) ??
      this.loanAccounts[0],
  );
  protected readonly canSubmit = computed(() => {
    const consents = this.formValue().consents;
    return !!consents.truth && !!consents.das && !!consents.credit && !!consents.terms;
  });

  private submitTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.breadcrumbService.set([
      { label: 'Banking' },
      { label: 'Loans', route: '/loans' },
      { label: 'New Loan Application' },
    ]);

    const product = this.route.snapshot.queryParamMap.get('product');
    if (this.isLoanProductId(product)) {
      this.selectProduct(product);
    }

    this.form.controls.amount.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.syncAmountToSelectedProductLimits());

    this.form.controls.product.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.syncAmountToSelectedProductLimits());
  }

  ngOnDestroy(): void {
    if (this.submitTimer) {
      clearTimeout(this.submitTimer);
    }
  }

  protected selectProduct(productId: LoanProductId): void {
    const product = this.productById(productId);
    this.form.patchValue({
      product: product.id,
      amount: product.defaultAmount,
      tenor: product.defaultMonths,
    });
  }

  protected productIsSelected(productId: LoanProductId): boolean {
    return this.formValue().product === productId;
  }

  protected selectTenor(months: number): void {
    this.form.controls.tenor.setValue(months);
  }

  protected tenorIsSelected(months: number): boolean {
    return this.tenor() === months;
  }

  protected onAmountSliderInput(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    this.form.controls.amount.setValue(this.clampAmount(value, this.selectedProduct()));
  }

  protected uploadDocument(document: LoanDocument): void {
    const control = this.documentControl(document.id);
    if (control.value) return;

    control.setValue(true);
    const fileSize = (Math.random() * 2 + 0.8).toFixed(1);
    this.uploadedDocumentLabels.update((labels) => ({
      ...labels,
      [document.id]: `${document.id}_document.pdf · ${fileSize} MB`,
    }));
  }

  protected documentUploaded(documentId: LoanDocumentId): boolean {
    return this.documentControl(documentId).value;
  }

  protected documentSub(document: LoanDocument): string {
    if (!this.documentUploaded(document.id)) return document.sub;
    return this.uploadedDocumentLabels()[document.id] || document.uploadedSub || document.sub;
  }

  protected documentReviewStatus(documentId: LoanDocumentId): string {
    return this.documentUploaded(documentId) ? 'Uploaded' : 'Pending';
  }

  protected consentIsChecked(consentId: LoanConsentId): boolean {
    return this.consentControl(consentId).value;
  }

  protected goToStep(step: LoanApplicationStepId): void {
    this.activeStep.set(step);
    this.scrollToTop();
  }

  protected submitApplication(): void {
    if (!this.canSubmit() || this.isSubmitting()) return;

    this.isSubmitting.set(true);
    this.submitTimer = setTimeout(() => {
      this.successData.set({
        reference: this.createApplicationReference(),
        submittedAt: this.createSubmittedAt(),
      });
      this.isSubmitting.set(false);
      this.activeStep.set('success');
      this.scrollToTop();
    }, 1200);
  }

  protected backToLoans(): void {
    this.router.navigate(['/loans']);
  }

  protected formatCurrency(amount: number): string {
    return `₦${amount.toLocaleString('en-NG', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }

  protected formatCompactCurrency(amount: number): string {
    return `₦${amount.toLocaleString('en-NG')}`;
  }

  private productById(productId: LoanProductId): LoanProduct {
    return this.loanProducts.find((product) => product.id === productId) ?? this.loanProducts[0];
  }

  private calculateMonthlyPayment(principal: number, monthlyRate: number, months: number): number {
    if (principal <= 0 || months <= 0) return 0;

    const growth = Math.pow(1 + monthlyRate, months);
    return (principal * monthlyRate * growth) / (growth - 1);
  }

  private syncAmountToSelectedProductLimits(): void {
    const amountControl = this.form.controls.amount;
    const clampedAmount = this.clampAmount(
      amountControl.value,
      this.productById(this.form.controls.product.value),
    );

    if (clampedAmount !== amountControl.value) {
      amountControl.setValue(clampedAmount);
    }
  }

  private clampAmount(amount: number, product: LoanProduct): number {
    return Math.min(Math.max(amount, product.minAmount), product.maxAmount);
  }

  private documentControl(documentId: LoanDocumentId): FormControl<boolean> {
    return this.form.controls.documents.controls[documentId];
  }

  private consentControl(consentId: LoanConsentId): FormControl<boolean> {
    return this.form.controls.consents.controls[consentId];
  }

  private isLoanProductId(value: string | null): value is LoanProductId {
    return value === 'das' || value === 'surecash' || value === 'collateral';
  }

  private createApplicationReference(): string {
    const now = new Date();
    const year = now.getFullYear().toString().slice(-2);
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const suffix = Math.floor(Math.random() * 9000 + 1000);
    return `APP-${year}${month}-${suffix}`;
  }

  private createSubmittedAt(): string {
    const now = new Date();
    const date = now.toLocaleDateString('en-NG', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const time = now.toLocaleTimeString('en-NG', {
      hour: '2-digit',
      minute: '2-digit',
    });
    return `${date} at ${time}`;
  }

  private scrollToTop(): void {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
}
