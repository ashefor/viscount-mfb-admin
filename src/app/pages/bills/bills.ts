import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  QueryList,
  ViewChild,
  ViewChildren,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { BreadcrumbService } from '@core/services/breadcrumb.service';
import { AmountInputComponent } from '@shared/components/amount-input/amount-input';
import { AppButtonComponent } from '@shared/components/app-button/app-button';
import { OtpInputComponent } from '@shared/components/otp-input/otp-input';
import { PageEyebrowComponent } from '@shared/components/page-eyebrow/page-eyebrow';
import {
  BILLERS,
  BillCategoryId,
  BillPackage,
  CATEGORIES,
  CATEGORY_META,
  CUSTOMER_FIELDS,
  DATA_PACKAGES,
  ELECTRICITY_PACKAGES,
  RECENT_BILLS,
  SOURCE_ACCOUNTS,
  SourceAccount,
  SourceAccountId,
  TV_PACKAGES,
  VERIFIED_NAMES,
  VerifiedCustomer,
} from './bills-data';
import { BillsActiveStep, BillsStepperComponent } from './components/bills-stepper/bills-stepper';

type VerificationState = 'idle' | 'loading' | 'verified';

interface BillsForm {
  category: FormControl<BillCategoryId | null>;
  billerId: FormControl<string | null>;
  packageId: FormControl<string | null>;
  customerReference: FormControl<string>;
  amount: FormControl<number>;
  sourceAccount: FormControl<SourceAccountId>;
  otpCode: FormControl<string>;
}

interface AmountParts {
  main: string;
  kobo: string;
}

interface TokenData {
  value: string;
  units: string;
  amount: string;
}

interface SuccessData {
  titleLead: string;
  titleEmphasis: string;
  text: string;
  amount: number;
  reference: string;
  token: TokenData | null;
}

@Component({
  selector: 'vmb-bills',
  imports: [
    ReactiveFormsModule,
    AmountInputComponent,
    AppButtonComponent,
    OtpInputComponent,
    PageEyebrowComponent,
    BillsStepperComponent,
  ],
  templateUrl: './bills.html',
  styleUrls: [
    './bills.scss',
    './bills-options.scss',
    './bills-selection.scss',
    './bills-form.scss',
    './bills-review.scss',
    './bills-authorise.scss',
    './bills-success.scss',
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BillsComponent implements OnInit, OnDestroy {
  private readonly breadcrumbService = inject(BreadcrumbService);

  @ViewChild(OtpInputComponent) private readonly otpInput?: OtpInputComponent;
  @ViewChildren('stepPanel') private readonly stepPanelRefs?: QueryList<ElementRef<HTMLElement>>;

  protected readonly categories = CATEGORIES;
  protected readonly recentBills = RECENT_BILLS;
  protected readonly sourceAccounts = SOURCE_ACCOUNTS;
  protected readonly quickAmountPresets = [500, 1000, 2000, 5000, 10000] as const;

  protected readonly form = new FormGroup<BillsForm>({
    category: new FormControl<BillCategoryId | null>(null, { validators: [Validators.required] }),
    billerId: new FormControl<string | null>(null, { validators: [Validators.required] }),
    packageId: new FormControl<string | null>(null),
    customerReference: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    amount: new FormControl(0, { nonNullable: true, validators: [Validators.min(100)] }),
    sourceAccount: new FormControl<SourceAccountId>('main', { nonNullable: true }),
    otpCode: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/^\d{6}$/)],
    }),
  });

  protected readonly activeStep = signal<BillsActiveStep>(1);
  protected readonly amountLocked = signal(false);
  protected readonly verificationState = signal<VerificationState>('idle');
  protected readonly verifiedCustomer = signal<VerifiedCustomer | null>(null);
  protected readonly otpHasError = signal(false);
  protected readonly isPaying = signal(false);
  protected readonly timerSeconds = signal(30);
  protected readonly successData = signal<SuccessData | null>(null);
  protected readonly tokenCopied = signal(false);
  protected readonly toastMessage = signal('');
  protected readonly toastVisible = signal(false);

  protected readonly categoryId = toSignal(this.form.controls.category.valueChanges, {
    initialValue: this.form.controls.category.value,
  });
  protected readonly billerId = toSignal(this.form.controls.billerId.valueChanges, {
    initialValue: this.form.controls.billerId.value,
  });
  protected readonly packageId = toSignal(this.form.controls.packageId.valueChanges, {
    initialValue: this.form.controls.packageId.value,
  });
  protected readonly customerReference = toSignal(this.form.controls.customerReference.valueChanges, {
    initialValue: this.form.controls.customerReference.value,
  });
  protected readonly amount = toSignal(this.form.controls.amount.valueChanges, {
    initialValue: this.form.controls.amount.value,
  });
  protected readonly sourceAccountId = toSignal(this.form.controls.sourceAccount.valueChanges, {
    initialValue: this.form.controls.sourceAccount.value,
  });
  protected readonly otpCode = toSignal(this.form.controls.otpCode.valueChanges, {
    initialValue: this.form.controls.otpCode.value,
  });

  protected readonly selectedCategory = computed(() => {
    const id = this.categoryId();
    return id ? CATEGORY_META[id] : null;
  });

  protected readonly availableBillers = computed(() => {
    const category = this.categoryId();
    return category ? BILLERS[category] : [];
  });

  protected readonly selectedBiller = computed(() => {
    const billerId = this.billerId();
    return this.availableBillers().find((biller) => biller.id === billerId) ?? null;
  });

  protected readonly availablePackages = computed(() =>
    this.getPackages(this.categoryId(), this.billerId()),
  );

  protected readonly selectedPackage = computed(() => {
    const packageId = this.packageId();
    return this.availablePackages().find((pkg) => pkg.id === packageId) ?? null;
  });

  protected readonly requiresPackage = computed(() => this.availablePackages().length > 0);

  protected readonly customerField = computed(() => {
    const category = this.categoryId();
    return category ? CUSTOMER_FIELDS[category] : null;
  });

  protected readonly showCustomerField = computed(
    () => !!this.selectedBiller() && (!this.requiresPackage() || !!this.selectedPackage()),
  );

  protected readonly packageLabel = computed(() => {
    const category = this.categoryId();
    if (category === 'electricity') return 'Meter Type';
    if (category === 'data') return 'Choose a Data Bundle';
    return 'Choose a Package';
  });

  protected readonly detailsValid = computed(() => {
    const hasPackage = !this.requiresPackage() || !!this.selectedPackage();
    const amount = this.amount();
    return (
      !!this.categoryId() &&
      !!this.selectedBiller() &&
      hasPackage &&
      !!this.customerReference().trim() &&
      this.verificationState() === 'verified' &&
      amount >= 100
    );
  });

  protected readonly selectedSourceAccount = computed<SourceAccount>(() => {
    const id = this.sourceAccountId();
    return SOURCE_ACCOUNTS.find((account) => account.id === id) ?? SOURCE_ACCOUNTS[0];
  });

  protected readonly reviewAmountParts = computed<AmountParts>(() => this.amountParts(this.amount()));

  protected readonly timerBackground = computed(() => {
    const pct = ((30 - this.timerSeconds()) / 30) * 100;
    return `conic-gradient(var(--gold) ${pct}%, rgba(212, 168, 67, 0.15) ${pct}%)`;
  });

  protected readonly amountPresets = computed<readonly number[]>(() => {
    const category = this.categoryId();
    return !this.amountLocked() && (category === 'electricity' || category === 'airtime')
      ? this.quickAmountPresets
      : [];
  });

  private verificationTimer: ReturnType<typeof setTimeout> | null = null;
  private totpTimer: ReturnType<typeof setInterval> | null = null;
  private toastTimer: ReturnType<typeof setTimeout> | null = null;
  private copiedTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.breadcrumbService.set([{ label: 'Banking' }, { label: 'Bills' }]);
  }

  ngOnDestroy(): void {
    this.clearVerificationTimer();
    this.clearTotpTimer();
    this.clearToastTimer();
    this.clearCopiedTimer();
  }

  protected selectCategory(categoryId: BillCategoryId | 'more'): void {
    if (categoryId === 'more') return;

    this.form.patchValue({
      category: categoryId,
      billerId: null,
      packageId: null,
      customerReference: '',
      amount: 0,
      otpCode: '',
    });
    this.setAmount(0, false);
    this.resetVerification();
    this.resetOtp();
    this.successData.set(null);
    this.activeStep.set(2);
    this.focusStepPanel();
  }

  protected selectRecentBill(recentBill: (typeof RECENT_BILLS)[number]): void {
    this.form.patchValue({
      category: recentBill.categoryId,
      billerId: recentBill.billerId,
      packageId: recentBill.packageId,
      customerReference: recentBill.customerReference,
      otpCode: '',
    });

    const selectedPackage = this.getPackages(recentBill.categoryId, recentBill.billerId).find(
      (pkg) => pkg.id === recentBill.packageId,
    );
    const packageAmount = selectedPackage?.amount;
    const isLocked = packageAmount !== null && packageAmount !== undefined;
    this.setAmount(isLocked ? packageAmount : recentBill.amount, isLocked);
    this.resetVerification();
    this.resetOtp();
    this.activeStep.set(2);
    this.queueVerification(recentBill.customerReference, 250);
    this.focusStepPanel();
  }

  protected selectBiller(billerId: string): void {
    this.form.patchValue({
      billerId,
      packageId: null,
      customerReference: '',
      amount: 0,
      otpCode: '',
    });
    this.setAmount(0, false);
    this.resetVerification();
    this.resetOtp();
  }

  protected selectPackage(pkg: BillPackage): void {
    this.form.patchValue({
      packageId: pkg.id,
      customerReference: '',
      amount: 0,
      otpCode: '',
    });
    this.setAmount(pkg.amount ?? 0, pkg.amount !== null);
    this.resetVerification();
    this.resetOtp();
  }

  protected onCustomerReferenceInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value.trim();
    this.resetVerification();
    this.queueVerification(value);
  }

  protected goBack(): void {
    const step = this.activeStep();
    if (step === 4) {
      this.clearTotpTimer();
      this.activeStep.set(3);
    } else if (step === 3) {
      this.activeStep.set(2);
    } else if (step === 2) {
      this.activeStep.set(1);
    }
    this.focusStepPanel();
  }

  protected goToReview(): void {
    if (!this.detailsValid()) return;
    this.activeStep.set(3);
    this.focusStepPanel();
  }

  protected continueToAuthorise(): void {
    this.resetOtp();
    this.activeStep.set(4);
    this.startTotpTimer();
    this.scrollToTop();
    setTimeout(() => this.otpInput?.focusFirst(), 100);
  }

  protected onOtpComplete(code: string): void {
    this.form.controls.otpCode.setValue(code);
    this.submitWhenOtpComplete();
  }

  protected pay(): void {
    const code = this.otpCode();
    if (code.length !== 6 || this.isPaying()) return;

    this.isPaying.set(true);
    this.otpHasError.set(false);

    setTimeout(() => {
      if (code === '000000') {
        this.isPaying.set(false);
        this.resetOtp();
        this.otpHasError.set(true);
        setTimeout(() => {
          this.otpHasError.set(false);
          this.otpInput?.focusFirst();
        }, 500);
        return;
      }

      this.successData.set(this.createSuccessData());
      this.clearTotpTimer();
      this.isPaying.set(false);
      this.activeStep.set('success');
      this.focusStepPanel();
    }, 1200);
  }

  protected copyToken(): void {
    const token = this.successData()?.token?.value;
    if (!token) return;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(token).catch(() => undefined);
    }
    this.tokenCopied.set(true);
    this.showToast('Token copied to clipboard');
    this.clearCopiedTimer();
    this.copiedTimer = setTimeout(() => this.tokenCopied.set(false), 2000);
  }

  protected downloadReceipt(): void {
    this.showToast('Receipt downloaded');
  }

  protected resetFlow(): void {
    this.form.reset({
      category: null,
      billerId: null,
      packageId: null,
      customerReference: '',
      amount: 0,
      sourceAccount: 'main',
      otpCode: '',
    });
    this.setAmount(0, false);
    this.resetVerification();
    this.resetOtp();
    this.clearTotpTimer();
    this.successData.set(null);
    this.activeStep.set(1);
    this.focusStepPanel();
  }

  protected categoryIsSelected(categoryId: BillCategoryId | 'more'): boolean {
    return categoryId !== 'more' && this.categoryId() === categoryId;
  }

  protected billerInitials(name: string): string {
    return name.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase();
  }

  protected categoryMeta(categoryId: BillCategoryId): (typeof CATEGORY_META)[BillCategoryId] {
    return CATEGORY_META[categoryId];
  }

  protected formatCurrency(amount: number): string {
    return `₦${this.formatNumber(amount)}`;
  }

  protected amountParts(amount: number): AmountParts {
    const [main, kobo = '00'] = this.formatNumber(amount).split('.');
    return { main, kobo };
  }

  protected shouldShowAmountPresets(): boolean {
    return this.amountPresets().length > 0;
  }

  protected customerCanShowVerifiedBanner(): boolean {
    const category = this.categoryId();
    return category !== 'airtime' && category !== 'data';
  }

  private getPackages(category: BillCategoryId | null, billerId: string | null): BillPackage[] {
    if (category === 'electricity') return ELECTRICITY_PACKAGES;
    if (category === 'data' && billerId) return DATA_PACKAGES[billerId] ?? [];
    if (category === 'tv' && billerId) return TV_PACKAGES[billerId] ?? [];
    return [];
  }

  private queueVerification(value: string, delay = 700): void {
    this.clearVerificationTimer();
    const category = this.categoryId();
    if (!category || !this.showCustomerField()) return;

    const minLength = category === 'airtime' || category === 'data' ? 11 : 5;
    if (value.length < minLength) return;

    this.verificationState.set('loading');
    this.verificationTimer = setTimeout(() => this.verifyCustomer(value), delay);
  }

  private verifyCustomer(value: string): void {
    const category = this.categoryId();
    const currentValue = this.form.controls.customerReference.value.trim();
    if (!category || value !== currentValue) return;

    this.verificationState.set('verified');
    if (category === 'airtime' || category === 'data') {
      this.verifiedCustomer.set(null);
      return;
    }
    this.verifiedCustomer.set(
      VERIFIED_NAMES[category] ?? { name: 'REFERENCE VERIFIED', meta: 'Biller confirmed the customer reference' },
    );
  }

  private resetVerification(): void {
    this.clearVerificationTimer();
    this.verificationState.set('idle');
    this.verifiedCustomer.set(null);
  }

  private setAmount(amount: number, locked: boolean): void {
    this.amountLocked.set(locked);
    this.form.controls.amount.setValue(amount);
  }

  private formatNumber(amount: number): string {
    return amount.toLocaleString('en-NG', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  private submitWhenOtpComplete(): void {
    if (this.otpCode().length === 6) {
      setTimeout(() => this.pay(), 250);
    }
  }

  private resetOtp(): void {
    this.form.controls.otpCode.setValue('');
    this.otpHasError.set(false);
  }

  private focusStepPanel(): void {
    setTimeout(() => {
      this.stepPanelRefs?.first?.nativeElement.focus({ preventScroll: true });
      this.scrollToTop();
    });
  }

  private startTotpTimer(): void {
    this.clearTotpTimer();
    this.updateTotpTimer();
    this.totpTimer = setInterval(() => this.updateTotpTimer(), 1000);
  }

  private updateTotpTimer(): void {
    this.timerSeconds.set(30 - (Math.floor(Date.now() / 1000) % 30));
  }

  private createSuccessData(): SuccessData {
    const category = this.categoryId() ?? 'electricity';
    const biller = this.selectedBiller();
    const pkg = this.selectedPackage();
    const amount = this.amount();
    const customer = this.customerReference();
    const titleMap: Record<BillCategoryId, [string, string]> = {
      electricity: ['Power', 'purchased.'],
      airtime: ['Airtime', 'sent.'],
      data: ['Data', 'activated.'],
      tv: ['Subscription', 'renewed.'],
      betting: ['Account', 'funded.'],
      water: ['Bill', 'paid.'],
      gov: ['Payment', 'received.'],
    };

    const textMap: Record<BillCategoryId, string> = {
      airtime: `Airtime has been delivered to ${customer}. A receipt has been sent to your email.`,
      data: `${pkg?.name ?? 'Data'} has been activated on ${customer}.`,
      tv: `${biller?.name ?? 'Cable TV'} has been renewed on smartcard ${customer}.`,
      electricity:
        pkg?.id === 'prepaid'
          ? 'Your recharge token is ready below. Enter it on your meter to load the units.'
          : `Your electricity bill has been paid to ${biller?.name ?? 'the biller'}.`,
      betting: `Your ${biller?.name ?? 'betting'} account has been funded.`,
      water: `Your water bill has been paid to ${biller?.name ?? 'the biller'}.`,
      gov: `Your payment has been submitted to ${biller?.name ?? 'the biller'}.`,
    };

    return {
      titleLead: titleMap[category][0],
      titleEmphasis: titleMap[category][1],
      text: textMap[category],
      amount,
      reference: this.generateReference(),
      token: category === 'electricity' && pkg?.id === 'prepaid' ? this.generateToken(amount) : null,
    };
  }

  private generateReference(): string {
    const today = new Date();
    const year = today.getFullYear().toString().slice(-2);
    const month = (today.getMonth() + 1).toString().padStart(2, '0');
    const day = today.getDate().toString().padStart(2, '0');
    const sequence = Math.floor(100000 + Math.random() * 900000);
    return `VBL${year}${month}${day}${sequence}`;
  }

  private generateToken(amount: number): TokenData {
    const value = Array.from({ length: 5 }, () => Math.floor(1000 + Math.random() * 9000)).join('-');
    return {
      value,
      units: `${(amount / 130).toFixed(1)} kWh`,
      amount: this.formatCurrency(amount),
    };
  }

  private showToast(message: string): void {
    this.clearToastTimer();
    this.toastMessage.set(message);
    this.toastVisible.set(true);
    this.toastTimer = setTimeout(() => this.toastVisible.set(false), 2200);
  }

  private clearVerificationTimer(): void {
    if (!this.verificationTimer) return;
    clearTimeout(this.verificationTimer);
    this.verificationTimer = null;
  }

  private clearTotpTimer(): void {
    if (!this.totpTimer) return;
    clearInterval(this.totpTimer);
    this.totpTimer = null;
  }

  private clearToastTimer(): void {
    if (!this.toastTimer) return;
    clearTimeout(this.toastTimer);
    this.toastTimer = null;
  }

  private clearCopiedTimer(): void {
    if (!this.copiedTimer) return;
    clearTimeout(this.copiedTimer);
    this.copiedTimer = null;
  }

  private scrollToTop(): void {
    const isTestDom =
      typeof navigator !== 'undefined' && navigator.userAgent.toLowerCase().includes('jsdom');

    if (isTestDom || typeof window === 'undefined' || typeof window.scrollTo !== 'function') return;

    try {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      // jsdom exposes scrollTo but does not implement it.
    }
  }
}
