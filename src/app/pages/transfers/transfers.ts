import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnDestroy,
  OnInit,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { map } from 'rxjs';
import { BreadcrumbService } from '@core/services/breadcrumb.service';
import { AmountInputComponent } from '@shared/components/amount-input/amount-input';
import { AppButtonComponent } from '@shared/components/app-button/app-button';
import { OtpInputComponent } from '@shared/components/otp-input/otp-input';
import { PageEyebrowComponent } from '@shared/components/page-eyebrow/page-eyebrow';
import { TabComponent } from '@shared/components/tabs/tab';
import { TabsComponent } from '@shared/components/tabs/tabs';
import {
  Beneficiary,
  BeneficiaryMode,
  RECENT_BENEFICIARIES,
  RESOLVED_CUSTOMERS,
  SAVED_BENEFICIARIES,
  TRANSFER_AMOUNT_PRESETS,
  TRANSFER_BANKS,
  TRANSFER_SOURCE_ACCOUNT,
  TRANSFER_TYPES,
  TransferBank,
  TransferTypeId,
} from './transfers-data';
import {
  TransferActiveStep,
  TransferStepperComponent,
} from './components/transfer-stepper/transfer-stepper';

type ResolveState = 'idle' | 'loading' | 'verified';

interface TransfersForm {
  transferType: FormControl<TransferTypeId>;
  accountNumber: FormControl<string>;
  bankCode: FormControl<string>;
  amount: FormControl<number>;
  narration: FormControl<string>;
  saveBeneficiary: FormControl<boolean>;
  beneficiaryMode: FormControl<BeneficiaryMode>;
  searchQuery: FormControl<string>;
  selectedBeneficiaryId: FormControl<string | null>;
  otpCode: FormControl<string>;
}

interface ResolvedRecipient {
  initials: string;
  name: string;
  accountNumber: string;
  bankName: string;
}

interface TransferReceipt {
  reference: string;
  sessionId: string;
  submittedAt: string;
}

@Component({
  selector: 'vmb-transfers',
  imports: [
    ReactiveFormsModule,
    AmountInputComponent,
    AppButtonComponent,
    OtpInputComponent,
    PageEyebrowComponent,
    TabsComponent,
    TabComponent,
    TransferStepperComponent,
  ],
  templateUrl: './transfers.html',
  styleUrls: ['./transfers.scss', './transfers-beneficiaries.scss', './transfers-review.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransfersComponent implements OnInit, OnDestroy {
  private readonly breadcrumbService = inject(BreadcrumbService);
  private readonly destroyRef = inject(DestroyRef);

  @ViewChild(OtpInputComponent) private readonly otpInput?: OtpInputComponent;

  protected readonly sourceAccount = TRANSFER_SOURCE_ACCOUNT;
  protected readonly banks = TRANSFER_BANKS;
  protected readonly transferTypes = TRANSFER_TYPES;
  protected readonly savedBeneficiaries = SAVED_BENEFICIARIES;
  protected readonly recentBeneficiaries = RECENT_BENEFICIARIES;
  protected readonly quickAmountPresets = TRANSFER_AMOUNT_PRESETS;

  protected readonly form = new FormGroup<TransfersForm>({
    transferType: new FormControl<TransferTypeId>('viscount', { nonNullable: true }),
    accountNumber: new FormControl('', {
      nonNullable: true,
      validators: [Validators.pattern(/^\d{10}$/)],
    }),
    bankCode: new FormControl('viscount', { nonNullable: true }),
    amount: new FormControl(0, {
      nonNullable: true,
      validators: [Validators.min(100), Validators.max(5_000_000)],
    }),
    narration: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(50)] }),
    saveBeneficiary: new FormControl(false, { nonNullable: true }),
    beneficiaryMode: new FormControl<BeneficiaryMode>('saved', { nonNullable: true }),
    searchQuery: new FormControl('', { nonNullable: true }),
    selectedBeneficiaryId: new FormControl<string | null>(null),
    otpCode: new FormControl('', {
      nonNullable: true,
      validators: [Validators.pattern(/^\d{6}$/)],
    }),
  });

  private readonly formValue = toSignal(
    this.form.valueChanges.pipe(map(() => this.form.getRawValue())),
    {
    initialValue: this.form.getRawValue(),
    },
  );

  protected readonly activeStep = signal<TransferActiveStep>(1);
  protected readonly resolveState = signal<ResolveState>('idle');
  protected readonly resolvedRecipient = signal<ResolvedRecipient | null>(null);
  protected readonly otpError = signal(false);
  protected readonly isSubmitting = signal(false);
  protected readonly totpSeconds = signal(30);
  protected readonly receipt = signal<TransferReceipt | null>(null);
  protected readonly downloadMessage = signal('');

  protected readonly beneficiaryMode = computed(() => this.formValue().beneficiaryMode);
  protected readonly selectedBeneficiary = computed(() => {
    const id = this.formValue().selectedBeneficiaryId;
    if (!id) return null;
    return this.allBeneficiaries().find((beneficiary) => beneficiary.id === id) ?? null;
  });

  protected readonly currentBank = computed(() => this.bankByCode(this.formValue().bankCode));
  protected readonly recipient = computed<ResolvedRecipient | null>(() => {
    const selected = this.selectedBeneficiary();
    if (selected) {
      return {
        initials: selected.initials,
        name: selected.name,
        accountNumber: selected.accountNumber,
        bankName: selected.bankName,
      };
    }
    return this.resolvedRecipient();
  });
  protected readonly visibleBeneficiaries = computed(() => {
    const mode = this.beneficiaryMode();
    const query = this.formValue().searchQuery.trim().toLowerCase();
    const list = mode === 'recent' ? this.recentBeneficiaries : this.savedBeneficiaries;

    if (mode === 'new') return [];
    if (!query) return list;

    return list.filter((beneficiary) => {
      const haystack = `${beneficiary.name} ${beneficiary.accountNumber} ${beneficiary.bankName}`.toLowerCase();
      return haystack.includes(query);
    });
  });
  protected readonly narrationCount = computed(() => this.formValue().narration.length);
  protected readonly canContinue = computed(() => {
    const value = this.formValue();
    return (
      value.accountNumber.length === 10 &&
      !!this.recipient() &&
      value.amount >= 100 &&
      value.amount <= 5_000_000
    );
  });
  protected readonly canSubmit = computed(() => this.formValue().otpCode.length === 6);
  protected readonly sessionId = signal('');
  protected readonly totpProgressOffset = computed(() => {
    const circumference = 37.7;
    return circumference - circumference * (this.totpSeconds() / 30);
  });

  private resolveTimer: ReturnType<typeof setTimeout> | null = null;
  private submitTimer: ReturnType<typeof setTimeout> | null = null;
  private otpErrorTimer: ReturnType<typeof setTimeout> | null = null;
  private totpTimer: ReturnType<typeof setInterval> | null = null;

  ngOnInit(): void {
    this.breadcrumbService.set([
      { label: 'Banking' },
      { label: 'Transfers' },
      { label: 'Send Money' },
    ]);

    this.form.controls.bankCode.disable({ emitEvent: false });
    this.form.controls.amount.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.downloadMessage.set(''));
  }

  ngOnDestroy(): void {
    this.clearResolveTimer();
    this.clearSubmitTimer();
    this.clearOtpErrorTimer();
    this.stopTotpTimer();
  }

  protected setTransferType(type: TransferTypeId): void {
    this.form.controls.transferType.setValue(type);
    this.form.controls.selectedBeneficiaryId.setValue(null);
    this.resolvedRecipient.set(null);

    if (type === 'viscount') {
      this.form.controls.bankCode.setValue('viscount');
      this.form.controls.bankCode.disable({ emitEvent: false });
    } else {
      this.form.controls.bankCode.enable({ emitEvent: false });
      if (this.form.controls.bankCode.value === 'viscount') {
        this.form.controls.bankCode.setValue('gtbank');
      }
    }

    this.tryResolveAccount();
  }

  protected transferTypeIsSelected(type: TransferTypeId): boolean {
    return this.formValue().transferType === type;
  }

  protected setBeneficiaryMode(mode: string): void {
    if (mode !== 'saved' && mode !== 'recent' && mode !== 'new') return;

    this.form.patchValue({
      beneficiaryMode: mode,
      searchQuery: '',
      selectedBeneficiaryId: null,
      saveBeneficiary: false,
    });
    this.resolvedRecipient.set(null);
    this.clearResolveTimer();
    this.resolveState.set('idle');

    if (mode === 'new') {
      this.form.patchValue({ accountNumber: '' });
      this.form.controls.bankCode.setValue(
        this.form.controls.transferType.value === 'viscount' ? 'viscount' : 'gtbank',
      );
      return;
    }

    this.form.patchValue({ accountNumber: '' });
  }

  protected selectBeneficiary(beneficiary: Beneficiary): void {
    this.clearResolveTimer();
    const transferType: TransferTypeId = beneficiary.bankCode === 'viscount' ? 'viscount' : 'other';

    this.form.patchValue({
      transferType,
      accountNumber: beneficiary.accountNumber,
      bankCode: beneficiary.bankCode,
      selectedBeneficiaryId: beneficiary.id,
      saveBeneficiary: false,
      searchQuery: '',
    });

    if (transferType === 'viscount') {
      this.form.controls.bankCode.disable({ emitEvent: false });
    } else {
      this.form.controls.bankCode.enable({ emitEvent: false });
    }

    this.resolvedRecipient.set(null);
    this.resolveState.set('verified');
  }

  protected clearSelectedBeneficiary(): void {
    this.form.patchValue({
      accountNumber: '',
      selectedBeneficiaryId: null,
      saveBeneficiary: false,
    });
    this.resolvedRecipient.set(null);
    this.resolveState.set('idle');
  }

  protected onAccountNumberInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const digits = input.value.replace(/\D/g, '').slice(0, 10);
    input.value = digits;
    this.form.patchValue({
      accountNumber: digits,
      selectedBeneficiaryId: null,
    });
    this.tryResolveAccount();
  }

  protected onBankChange(): void {
    this.form.controls.selectedBeneficiaryId.setValue(null);
    this.tryResolveAccount();
  }

  protected goToReview(): void {
    if (!this.canContinue()) return;
    this.sessionId.set(this.createSessionId());
    this.goToStep(2);
  }

  protected goToStep(step: TransferActiveStep): void {
    this.activeStep.set(step);
    if (step === 3) {
      this.startTotpTimer();
      this.clearOtp();
      setTimeout(() => this.otpInput?.focusFirst(), 250);
    } else {
      this.stopTotpTimer();
      if (step !== 'success') {
        this.otpError.set(false);
      }
    }
    this.scrollToTop();
  }

  protected submitTransfer(): void {
    const otpCode = this.form.controls.otpCode.value;
    if (otpCode.length !== 6 || this.isSubmitting()) return;

    if (otpCode === '000000') {
      this.otpError.set(true);
      this.form.controls.otpCode.setValue('');
      this.clearOtpErrorTimer();
      this.otpErrorTimer = setTimeout(() => {
        this.otpError.set(false);
        this.otpInput?.focusFirst();
      }, 1200);
      return;
    }

    this.isSubmitting.set(true);
    this.clearSubmitTimer();
    this.submitTimer = setTimeout(() => {
      this.receipt.set({
        reference: this.createTransferReference(),
        sessionId: this.sessionId(),
        submittedAt: this.createSubmittedAt(),
      });
      this.isSubmitting.set(false);
      this.goToStep('success');
    }, 1400);
  }

  protected downloadReceipt(): void {
    if (!this.receipt()) return;
    this.downloadMessage.set('Receipt download started.');
  }

  protected resetTransfer(): void {
    this.clearResolveTimer();
    this.clearSubmitTimer();
    this.clearOtpErrorTimer();
    this.stopTotpTimer();

    this.form.reset({
      transferType: 'viscount',
      accountNumber: '',
      bankCode: 'viscount',
      amount: 0,
      narration: '',
      saveBeneficiary: false,
      beneficiaryMode: 'saved',
      searchQuery: '',
      selectedBeneficiaryId: null,
      otpCode: '',
    });
    this.form.controls.bankCode.disable({ emitEvent: false });
    this.activeStep.set(1);
    this.resolveState.set('idle');
    this.resolvedRecipient.set(null);
    this.otpError.set(false);
    this.isSubmitting.set(false);
    this.receipt.set(null);
    this.sessionId.set('');
    this.downloadMessage.set('');
    this.scrollToTop();
  }

  protected formatCurrency(amount: number): string {
    return `₦${amount.toLocaleString('en-NG', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }

  protected formatAccount(accountNumber: string): string {
    return accountNumber.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3');
  }

  protected bankName(code: string): string {
    return this.bankByCode(code).name;
  }

  protected beneficiaryMeta(beneficiary: Beneficiary): string {
    return beneficiary.recentMeta ?? beneficiary.bankName;
  }

  protected allBeneficiaries(): readonly Beneficiary[] {
    return [...this.savedBeneficiaries, ...this.recentBeneficiaries];
  }

  private tryResolveAccount(): void {
    this.clearResolveTimer();
    this.resolvedRecipient.set(null);

    const accountNumber = this.form.controls.accountNumber.value;
    if (accountNumber.length !== 10) {
      this.resolveState.set('idle');
      return;
    }

    this.resolveState.set('loading');
    this.resolveTimer = setTimeout(() => {
      const customer = this.resolveMockCustomer(accountNumber);
      this.resolvedRecipient.set({
        initials: customer.initials,
        name: customer.name,
        accountNumber,
        bankName: this.currentBank().name,
      });
      this.resolveState.set('verified');
    }, 400);
  }

  private resolveMockCustomer(accountNumber: string): ResolvedRecipient {
    const index =
      accountNumber.split('').reduce((sum, digit) => sum + Number.parseInt(digit, 10), 0) %
      RESOLVED_CUSTOMERS.length;
    const customer = RESOLVED_CUSTOMERS[index];
    return {
      initials: customer.initials,
      name: customer.name,
      accountNumber,
      bankName: this.currentBank().name,
    };
  }

  private bankByCode(code: string): TransferBank {
    return this.banks.find((bank) => bank.code === code) ?? this.banks[0];
  }

  private clearOtp(): void {
    this.form.controls.otpCode.setValue('');
    this.otpError.set(false);
  }

  private startTotpTimer(): void {
    this.stopTotpTimer();
    this.updateTotpSeconds();
    this.totpTimer = setInterval(() => this.updateTotpSeconds(), 1000);
  }

  private stopTotpTimer(): void {
    if (this.totpTimer) {
      clearInterval(this.totpTimer);
      this.totpTimer = null;
    }
  }

  private updateTotpSeconds(): void {
    const seconds = 30 - (Math.floor(Date.now() / 1000) % 30);
    this.totpSeconds.set(seconds);
  }

  private createSessionId(): string {
    return `VMF${Date.now().toString().slice(-10)}${Math.floor(Math.random() * 9000 + 1000)}`;
  }

  private createTransferReference(): string {
    const now = new Date();
    return `VMF/TRF/${now.getFullYear()}${(now.getMonth() + 1)
      .toString()
      .padStart(2, '0')}/${Math.floor(Math.random() * 9000 + 1000)}`;
  }

  private createSubmittedAt(): string {
    return new Date().toLocaleString('en-NG', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  private scrollToTop(): void {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  private clearResolveTimer(): void {
    if (this.resolveTimer) {
      clearTimeout(this.resolveTimer);
      this.resolveTimer = null;
    }
  }

  private clearSubmitTimer(): void {
    if (this.submitTimer) {
      clearTimeout(this.submitTimer);
      this.submitTimer = null;
    }
  }

  private clearOtpErrorTimer(): void {
    if (this.otpErrorTimer) {
      clearTimeout(this.otpErrorTimer);
      this.otpErrorTimer = null;
    }
  }
}
