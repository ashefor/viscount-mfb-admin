import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BreadcrumbService } from '@core/services/breadcrumb.service';
import { AppButtonComponent } from '@shared/components/app-button/app-button';
import { PageEyebrowComponent } from '@shared/components/page-eyebrow/page-eyebrow';
import { TabComponent } from '@shared/components/tabs/tab';
import { TabsComponent } from '@shared/components/tabs/tabs';
import { DepositStatus, FIXED_DEPOSITS } from '../fixed-deposits-data';

type DepositFilter = 'all' | DepositStatus;

@Component({
  selector: 'vmb-fixed-deposit-list',
  imports: [RouterLink, AppButtonComponent, PageEyebrowComponent, TabsComponent, TabComponent],
  templateUrl: './fixed-deposit-list.html',
  styleUrls: ['./fixed-deposit-list.scss', './fixed-deposit-portfolio.scss', './fixed-deposit-cards.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FixedDepositListComponent implements OnInit {
  private readonly breadcrumbs = inject(BreadcrumbService);

  protected readonly deposits = FIXED_DEPOSITS;
  protected readonly filter = signal<DepositFilter>('all');
  protected readonly visibleDeposits = computed(() => {
    const filter = this.filter();
    return filter === 'all' ? this.deposits : this.deposits.filter((deposit) => deposit.status === filter);
  });
  protected readonly activeTotal = computed(() =>
    this.deposits.filter((deposit) => deposit.status === 'active').reduce((total, deposit) => total + deposit.principal, 0),
  );
  protected readonly expectedInterest = computed(() =>
    this.deposits.reduce((total, deposit) => total + deposit.netInterest, 0),
  );
  protected readonly investedTotal = computed(() => this.deposits.reduce((total, deposit) => total + deposit.principal, 0));
  protected readonly activeCount = computed(() => this.deposits.filter((deposit) => deposit.status === 'active').length);
  protected readonly maturedCount = computed(() => this.deposits.filter((deposit) => deposit.status === 'matured').length);

  ngOnInit(): void {
    this.breadcrumbs.set([{ label: 'Grow' }, { label: 'Fixed Deposits' }]);
  }

  protected setFilter(id: string): void {
    this.filter.set(id as DepositFilter);
  }

  protected formatCurrency(amount: number): string {
    return amount.toLocaleString('en-NG', { style: 'currency', currency: 'NGN' });
  }

  protected methodLabel(method: string): string {
    return method === 'maturity' ? 'At maturity' : method === 'quarterly' ? 'Quarterly' : 'Upfront';
  }

  protected formatWhole(amount: number): string {
    return amount.toLocaleString('en-NG', { maximumFractionDigits: 0 });
  }

  protected formatKobo(amount: number): string {
    return `.${amount.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).split('.')[1] ?? '00'}`;
  }
}
