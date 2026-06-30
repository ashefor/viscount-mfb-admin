import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { BreadcrumbService } from '@core/services/breadcrumb.service';
import { AppButtonComponent } from '@shared/components/app-button/app-button';
import { PageEyebrowComponent } from '@shared/components/page-eyebrow/page-eyebrow';
import { TabComponent } from '@shared/components/tabs/tab';
import { TabsComponent } from '@shared/components/tabs/tabs';
import {
  LOAN_PRODUCTS,
  LOANS,
  LoanProduct,
  LoanProductId,
  LoanRecord,
  LoanStatus,
  LoanStatusFilter,
} from './loans-data';

@Component({
  selector: 'vmb-loans',
  imports: [RouterLink, AppButtonComponent, PageEyebrowComponent, TabsComponent, TabComponent],
  templateUrl: './loans.html',
  styleUrls: ['./loans.scss', './loans-cards.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoansComponent implements OnInit {
  private readonly breadcrumbService = inject(BreadcrumbService);
  private readonly router = inject(Router);

  protected readonly loans = LOANS;
  protected readonly loanProducts = LOAN_PRODUCTS;
  protected readonly selectedStatus = signal<LoanStatusFilter>('all');

  protected readonly filteredLoans = computed(() => {
    const status = this.selectedStatus();
    if (status === 'all') return this.loans;
    return this.loans.filter((loan) => loan.status === status);
  });

  protected readonly outstandingTotal = computed(() =>
    this.loans
      .filter((loan) => loan.status !== 'closed')
      .reduce((total, loan) => total + loan.outstanding, 0),
  );

  protected readonly activeLoanCount = computed(
    () => this.loans.filter((loan) => loan.status !== 'closed').length,
  );

  protected readonly overdueLoan = computed(
    () => this.loans.find((loan) => loan.status === 'overdue') ?? null,
  );

  protected readonly availableCredit = computed(() => 5_000_000 - this.outstandingTotal());

  ngOnInit(): void {
    this.breadcrumbService.set([{ label: 'Banking' }, { label: 'Loans' }]);
  }

  protected setStatus(status: string): void {
    if (status === 'all' || status === 'active' || status === 'overdue' || status === 'closed') {
      this.selectedStatus.set(status);
    }
  }

  protected countByStatus(status: LoanStatusFilter): number {
    if (status === 'all') return this.loans.length;
    return this.loans.filter((loan) => loan.status === status).length;
  }

  protected navigateToApply(productId?: LoanProductId): void {
    const extras = productId ? { queryParams: { product: productId } } : undefined;
    this.router.navigate(['/loans/apply'], extras);
  }

  protected productFor(loan: LoanRecord): LoanProduct {
    return this.loanProducts.find((product) => product.id === loan.productId) ?? this.loanProducts[0];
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

  protected productTone(productId: LoanProductId): string {
    return productId;
  }

  protected statusTone(status: LoanStatus): string {
    return status;
  }
}
