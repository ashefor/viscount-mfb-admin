import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { BreadcrumbService } from '@core/services/breadcrumb.service';
import { AppButtonComponent } from '@shared/components/app-button/app-button';
import { PageEyebrowComponent } from '@shared/components/page-eyebrow/page-eyebrow';
import { FixedDeposit, FIXED_DEPOSITS } from '../fixed-deposits-data';

@Component({
  selector: 'vmb-fixed-deposit-detail',
  imports: [RouterLink, AppButtonComponent, PageEyebrowComponent],
  templateUrl: './fixed-deposit-detail.html',
  styleUrl: './fixed-deposit-detail.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FixedDepositDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly breadcrumbs = inject(BreadcrumbService);

  protected readonly deposit = signal<FixedDeposit | null>(null);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('depositId') ?? '';
    const deposit = FIXED_DEPOSITS.find((item) => item.id === id) ?? null;
    if (!deposit) {
      this.router.navigate(['/fixed-deposits']);
      return;
    }
    this.deposit.set(deposit);
    this.breadcrumbs.set([
      { label: 'Grow' },
      { label: 'Fixed Deposits', route: '/fixed-deposits' },
      { label: deposit.id },
    ]);
  }

  protected formatCurrency(amount: number): string {
    return amount.toLocaleString('en-NG', { style: 'currency', currency: 'NGN' });
  }
}
