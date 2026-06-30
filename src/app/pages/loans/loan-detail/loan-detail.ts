import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BreadcrumbService } from '@core/services/breadcrumb.service';
import { AppButtonComponent } from '@shared/components/app-button/app-button';
import { LOAN_PRODUCTS, LOANS, LoanProduct, LoanRecord } from '../loans-data';

@Component({
  selector: 'vmb-loan-detail',
  imports: [AppButtonComponent],
  templateUrl: './loan-detail.html',
  styleUrls: ['./loan-detail.scss', './loan-detail-actions.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoanDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly breadcrumbService = inject(BreadcrumbService);

  protected readonly loan = signal<LoanRecord | null>(null);

  ngOnInit(): void {
    const loanId = this.route.snapshot.paramMap.get('loanId');
    const loan = LOANS.find((candidate) => candidate.id === loanId);

    if (!loan) {
      this.router.navigate(['/loans']);
      return;
    }

    this.loan.set(loan);
    this.breadcrumbService.set([
      { label: 'Banking' },
      { label: 'Loans', route: '/loans' },
      { label: loan.id },
    ]);
  }

  protected backToLoans(): void {
    this.router.navigate(['/loans']);
  }

  protected productFor(loan: LoanRecord): LoanProduct {
    return LOAN_PRODUCTS.find((product) => product.id === loan.productId) ?? LOAN_PRODUCTS[0];
  }

  protected remainingInstallments(loan: LoanRecord): number {
    return Math.max(loan.totalInstallments - loan.paidInstallments, 0);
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
}
