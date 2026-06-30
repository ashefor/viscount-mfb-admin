import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { map } from 'rxjs';
import { BreadcrumbService } from '@core/services/breadcrumb.service';
import { AmountInputComponent } from '@shared/components/amount-input/amount-input';
import { AppButtonComponent } from '@shared/components/app-button/app-button';
import { PageEyebrowComponent } from '@shared/components/page-eyebrow/page-eyebrow';
import { PayoutMethod, SOURCE_ACCOUNTS, calculateDeposit } from '../fixed-deposits-data';

interface DepositForm {
  amount: FormControl<number>;
  days: FormControl<number>;
  method: FormControl<PayoutMethod>;
  sourceAccountId: FormControl<string>;
  title: FormControl<string>;
  simulateError: FormControl<boolean>;
}

@Component({
  selector: 'vmb-create-fixed-deposit',
  imports: [ReactiveFormsModule, AmountInputComponent, AppButtonComponent, PageEyebrowComponent],
  templateUrl: './create-fixed-deposit.html',
  styleUrls: [
    './create-fixed-deposit.scss',
    './create-fixed-deposit-layout.scss',
    './create-fixed-deposit-panels.scss',
    './create-fixed-deposit-finalise.scss',
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateFixedDepositComponent implements OnInit, OnDestroy {
  private readonly breadcrumbs = inject(BreadcrumbService);
  private readonly router = inject(Router);

  protected readonly accounts = SOURCE_ACCOUNTS;
  protected readonly presets = [100000, 500000, 1000000, 2000000, 5000000] as const;
  protected readonly tenorOptions = [30, 90, 180, 365] as const;
  protected readonly payoutMethods: readonly PayoutMethod[] = ['maturity', 'quarterly', 'upfront'];
  protected readonly step = signal<1 | 2 | 3 | 4>(1);
  protected readonly toast = signal('');
  protected readonly error = signal('');
  protected readonly isSubmitting = signal(false);
  protected readonly successRef = signal('');
  protected readonly form = new FormGroup<DepositForm>({
    amount: new FormControl(0, { nonNullable: true, validators: [Validators.min(50000)] }),
    days: new FormControl(180, { nonNullable: true, validators: [Validators.min(30), Validators.max(730)] }),
    method: new FormControl<PayoutMethod>('maturity', { nonNullable: true }),
    sourceAccountId: new FormControl('main', { nonNullable: true, validators: [Validators.required] }),
    title: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(2), Validators.maxLength(40)] }),
    simulateError: new FormControl(false, { nonNullable: true }),
  });
  private readonly formValue = toSignal(this.form.valueChanges.pipe(map(() => this.form.getRawValue())), {
    initialValue: this.form.getRawValue(),
  });
  protected readonly projection = computed(() => calculateDeposit(this.formValue().amount, this.formValue().days, this.formValue().method));
  protected readonly selectedAccount = computed(() =>
    this.accounts.find((account) => account.id === this.formValue().sourceAccountId) ?? this.accounts[0],
  );
  protected readonly canReview = computed(() => this.formValue().amount >= 50000 && this.formValue().days >= 30);
  protected readonly canSubmit = computed(() =>
    this.form.valid && this.selectedAccount().balance >= this.formValue().amount && !this.isSubmitting(),
  );
  protected readonly titleCount = computed(() => this.formValue().title.length);
  protected readonly totalInterestRate = computed(() => (this.projection().annualRate * this.formValue().days) / 365);
  protected readonly quarterlyNet = computed(() => this.projection().net / Math.max(1, Math.floor(this.formValue().days / 90)));
  protected readonly quarterlyGross = computed(() => this.projection().gross / Math.max(1, Math.floor(this.formValue().days / 90)));
  protected readonly quarterlyWht = computed(() => this.projection().wht / Math.max(1, Math.floor(this.formValue().days / 90)));

  private toastTimer: ReturnType<typeof setTimeout> | null = null;
  private submitTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.breadcrumbs.set([
      { label: 'Grow' },
      { label: 'Fixed Deposits', route: '/fixed-deposits' },
      { label: 'Create' },
    ]);
  }

  ngOnDestroy(): void {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    if (this.submitTimer) clearTimeout(this.submitTimer);
  }

  protected goToStep(step: 1 | 2 | 3): void {
    this.error.set('');
    this.step.set(step);
  }

  protected setDays(days: number): void {
    this.form.controls.days.setValue(days);
  }

  protected setMethod(method: PayoutMethod): void {
    this.form.controls.method.setValue(method);
  }

  protected selectAccount(id: string): void {
    this.form.controls.sourceAccountId.setValue(id);
  }

  protected submit(): void {
    if (!this.canSubmit()) return;
    this.isSubmitting.set(true);
    this.error.set('');
    this.submitTimer = setTimeout(() => {
      this.isSubmitting.set(false);
      if (this.form.controls.simulateError.value) {
        this.error.set('Unable to create deposit. Your source account could not be debited.');
        return;
      }
      this.successRef.set(`FD-2604-${Math.floor(Math.random() * 900000 + 100000)}`);
      this.step.set(4);
      this.showToast('Fixed deposit created');
    }, 900);
  }

  protected backToDeposits(): void {
    this.router.navigate(['/fixed-deposits']);
  }

  protected formatCurrency(amount: number): string {
    return amount.toLocaleString('en-NG', { style: 'currency', currency: 'NGN' });
  }

  protected methodLabel(method: PayoutMethod): string {
    return method === 'maturity' ? 'At Maturity' : method === 'quarterly' ? 'Quarterly' : 'Upfront';
  }

  protected methodDescription(method: PayoutMethod): string {
    if (method === 'quarterly') return 'Interest paid to your source account every 90 days. Principal returns on maturity.';
    if (method === 'upfront') return 'All interest paid immediately on booking. Best for near-term liquidity.';
    return 'Full principal and interest credited at the end of the tenor. Best for disciplined savers.';
  }

  protected payoutNote(): string {
    const method = this.formValue().method;
    if (method === 'quarterly') return 'Quarterly interest will be credited into your source account while principal remains locked until maturity.';
    if (method === 'upfront') return 'Net interest is paid immediately after booking; your principal returns on the maturity date.';
    return 'Principal and net interest will be credited together on the maturity date.';
  }

  protected tenorLabel(days: number): string {
    if (days === 30) return '1m';
    if (days === 90) return '3m';
    if (days === 180) return '6m';
    if (days === 365) return '1y';
    return `${days}d`;
  }

  protected formatWhole(amount: number): string {
    return amount.toLocaleString('en-NG', { maximumFractionDigits: 0 });
  }

  protected formatKobo(amount: number): string {
    return `.${amount.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).split('.')[1] ?? '00'}`;
  }

  private showToast(message: string): void {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toast.set(message);
    this.toastTimer = setTimeout(() => this.toast.set(''), 2400);
  }
}
