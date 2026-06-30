import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { BreadcrumbService } from '@core/services/breadcrumb.service';
import { AppButtonComponent } from '@shared/components/app-button/app-button';
import { PageEyebrowComponent } from '@shared/components/page-eyebrow/page-eyebrow';
import { TabComponent } from '@shared/components/tabs/tab';
import { TabsComponent } from '@shared/components/tabs/tabs';

type BatchStatus = 'new' | 'pending-approval' | 'pending' | 'complete' | 'cancelled' | 'errors';
type BatchFilter = 'all' | BatchStatus;
type BatchSort = 'newest' | 'oldest' | 'amount-desc' | 'amount-asc';
type LegendKind = 'success' | 'pending' | 'awaiting' | 'error' | 'cancelled' | 'draft';

interface BulkBatch {
  id: string;
  name: string;
  status: BatchStatus;
  source: 'csv' | 'xlsx';
  countLine: string;
  legend: string;
  createdBy: string;
  createdLabel: string;
  sourceAccount: string;
  amount: number;
  createdIso: string;
  successPercent: number;
  pendingPercent: number;
  errorPercent: number;
}

const BATCHES: readonly BulkBatch[] = [
  { id: 'BTH-202604-0048', name: 'May Salaries — Draft', status: 'new', source: 'xlsx', amount: 3215000, createdIso: '2026-04-26T14:42:00', createdBy: 'Opeyemi P.', createdLabel: '14 minutes ago', sourceAccount: 'From Business — Current (5112 600 891)', countLine: '38 transfers · not yet submitted', legend: 'Draft — ready to submit', successPercent: 0, pendingPercent: 100, errorPercent: 0 },
  { id: 'BTH-202604-0047', name: 'Vendor Settlement Q2', status: 'pending-approval', source: 'csv', amount: 2184500, createdIso: '2026-04-26T11:42:00', createdBy: 'Ganiyat A.', createdLabel: 'Today · 11:42', sourceAccount: 'From Business — Current (5112 600 891)', countLine: '42 transfers · 8 internal · 34 external', legend: '42 awaiting approver action', successPercent: 0, pendingPercent: 100, errorPercent: 0 },
  { id: 'BTH-202604-0046', name: 'DAS Loan Disbursements · Round 14', status: 'pending-approval', source: 'xlsx', amount: 1640000, createdIso: '2026-04-26T10:08:00', createdBy: 'Opeyemi P.', createdLabel: 'Today · 10:08', sourceAccount: 'From Main — Savings (5112 600 042)', countLine: '22 transfers · all external', legend: '22 awaiting approver action', successPercent: 0, pendingPercent: 100, errorPercent: 0 },
  { id: 'BTH-202604-0045', name: 'April 2026 Payroll', status: 'pending', source: 'xlsx', amount: 4820000, createdIso: '2026-04-26T09:14:00', createdBy: 'Opeyemi P.', createdLabel: 'Today · 09:14', sourceAccount: 'From Main — Savings (5112 600 042)', countLine: '87 of 124 transfers processed', legend: '87 successful · 37 pending', successPercent: 70.2, pendingPercent: 29.8, errorPercent: 0 },
  { id: 'BTH-202604-0044', name: 'Reward Program Commissions', status: 'pending', source: 'csv', amount: 876300, createdIso: '2026-04-26T08:38:00', createdBy: 'Joshua O.', createdLabel: 'Today · 08:38', sourceAccount: 'From Main — Savings (5112 600 042)', countLine: '41 of 63 transfers processed', legend: '41 successful · 22 pending', successPercent: 65.1, pendingPercent: 34.9, errorPercent: 0 },
  { id: 'BTH-202604-0040', name: 'April Management Salaries', status: 'complete', source: 'xlsx', amount: 3200000, createdIso: '2026-04-23T11:20:00', createdBy: 'Opeyemi P.', createdLabel: '3 days ago', sourceAccount: 'From Business — Current (5112 600 891)', countLine: '12 of 12 transfers · all successful', legend: '12 successful · ₦3.2M settled', successPercent: 100, pendingPercent: 0, errorPercent: 0 },
  { id: 'BTH-202604-0032', name: 'Q1 Vendor Settlement', status: 'complete', source: 'csv', amount: 1876000, createdIso: '2026-04-19T15:42:00', createdBy: 'Ganiyat A.', createdLabel: '1 week ago', sourceAccount: 'From Business — Current (5112 600 891)', countLine: '28 of 28 transfers · all successful', legend: '28 successful · ₦1.88M settled', successPercent: 100, pendingPercent: 0, errorPercent: 0 },
  { id: 'BTH-202604-0028', name: 'March End-of-Quarter Bonuses', status: 'complete', source: 'xlsx', amount: 945000, createdIso: '2026-04-12T10:18:00', createdBy: 'Opeyemi P.', createdLabel: '2 weeks ago', sourceAccount: 'From Business — Current (5112 600 891)', countLine: '14 of 14 transfers · all successful', legend: '14 successful · ₦945K settled', successPercent: 100, pendingPercent: 0, errorPercent: 0 },
  { id: 'BTH-202604-0024', name: 'Test Disbursement Run', status: 'cancelled', source: 'csv', amount: 500000, createdIso: '2026-04-08T12:14:00', createdBy: 'Opeyemi P.', createdLabel: '3 weeks ago', sourceAccount: 'Cancelled by approver before processing', countLine: '10 transfers · cancelled before run', legend: 'Cancelled — never debited', successPercent: 0, pendingPercent: 0, errorPercent: 0 },
  { id: 'BTH-202604-0019', name: 'March Refunds Batch 2', status: 'errors', source: 'xlsx', amount: 1562400, createdIso: '2026-04-04T16:08:00', createdBy: 'Opeyemi P.', createdLabel: '3 weeks ago', sourceAccount: 'From Main — Savings (5112 600 042)', countLine: '75 of 87 transfers · 12 failed', legend: '75 successful · 12 failed — retry available', successPercent: 86.2, pendingPercent: 0, errorPercent: 13.8 },
];

@Component({
  selector: 'vmb-bulk-transfers',
  imports: [AppButtonComponent, PageEyebrowComponent, TabsComponent, TabComponent],
  templateUrl: './bulk-transfers.html',
  styleUrls: ['./bulk-transfers.scss', './bulk-transfers-cards.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BulkTransfersComponent implements OnInit, OnDestroy {
  private readonly breadcrumbs = inject(BreadcrumbService);
  private readonly router = inject(Router);

  protected readonly batches = BATCHES;
  protected readonly status = signal<BatchFilter>('all');
  protected readonly search = signal('');
  protected readonly sort = signal<BatchSort>('newest');
  protected readonly toast = signal('');
  protected readonly visibleBatches = computed(() => {
    const status = this.status();
    const search = this.search().trim().toLowerCase();
    const sort = this.sort();
    return this.batches
      .filter((batch) => {
        const matchesStatus = status === 'all' || batch.status === status;
        const haystack = `${batch.id} ${batch.name} ${batch.sourceAccount} ${batch.createdBy}`.toLowerCase();
        return matchesStatus && (!search || haystack.includes(search));
      })
      .sort((a, b) => {
        if (sort === 'amount-desc') return b.amount - a.amount;
        if (sort === 'amount-asc') return a.amount - b.amount;
        const aTime = new Date(a.createdIso).getTime();
        const bTime = new Date(b.createdIso).getTime();
        return sort === 'oldest' ? aTime - bTime : bTime - aTime;
      });
  });
  protected readonly counts = computed(() => ({
    all: this.batches.length,
    new: this.countStatus('new'),
    pendingApproval: this.countStatus('pending-approval'),
    pending: this.countStatus('pending'),
    complete: this.countStatus('complete'),
    cancelled: this.countStatus('cancelled'),
    errors: this.countStatus('errors'),
  }));
  protected readonly activeCount = computed(() => this.countStatus('new') + this.countStatus('pending-approval') + this.countStatus('pending'));

  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.breadcrumbs.set([
      { label: 'Banking' },
      { label: 'Transfers', route: '/transfers' },
      { label: 'Bulk Transfers' },
    ]);
  }

  ngOnDestroy(): void {
    if (this.toastTimer) clearTimeout(this.toastTimer);
  }

  protected setStatus(id: string): void {
    this.status.set(id as BatchFilter);
  }

  protected onSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }

  protected onSort(event: Event): void {
    this.sort.set((event.target as HTMLSelectElement).value as BatchSort);
  }

  protected createBatch(): void {
    this.router.navigate(['/transfers/bulk/create']);
  }

  protected showBatch(batch: BulkBatch): void {
    this.showToast(`Opening batch ${batch.id}...`);
  }

  protected refresh(): void {
    this.showToast('Queue refreshed');
  }

  protected history(): void {
    this.showToast('Opening 90-day history...');
  }

  protected formatCurrency(amount: number): string {
    return amount.toLocaleString('en-NG', { style: 'currency', currency: 'NGN' });
  }

  protected formatAmountMajor(amount: number): string {
    return amount.toLocaleString('en-NG', { maximumFractionDigits: 0 });
  }

  protected breakdownKind(batch: BulkBatch): LegendKind {
    if (batch.status === 'new') return 'draft';
    if (batch.status === 'pending-approval') return 'awaiting';
    if (batch.status === 'cancelled') return 'cancelled';
    return 'pending';
  }

  protected legendItems(batch: BulkBatch): readonly { kind: LegendKind; text: string }[] {
    if (batch.status === 'pending') {
      const [success = '', pending = ''] = batch.legend.split(' · ');
      return [
        { kind: 'success', text: success },
        { kind: 'pending', text: pending },
      ];
    }
    if (batch.status === 'errors') {
      const [success = '', error = ''] = batch.legend.split(' · ');
      return [
        { kind: 'success', text: success },
        { kind: 'error', text: error },
      ];
    }
    if (batch.status === 'complete') return [{ kind: 'success', text: batch.legend }];
    if (batch.status === 'cancelled') return [{ kind: 'cancelled', text: batch.legend }];
    if (batch.status === 'pending-approval') return [{ kind: 'awaiting', text: batch.legend }];
    return [{ kind: 'draft', text: batch.legend }];
  }

  protected statusLabel(status: BatchStatus): string {
    const labels: Record<BatchStatus, string> = {
      new: 'New',
      'pending-approval': 'Pending Approval',
      pending: 'Pending',
      complete: 'Complete',
      cancelled: 'Cancelled',
      errors: 'Errors',
    };
    return labels[status];
  }

  private countStatus(status: BatchStatus): number {
    return this.batches.filter((batch) => batch.status === status).length;
  }

  private showToast(message: string): void {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toast.set(message);
    this.toastTimer = setTimeout(() => this.toast.set(''), 2400);
  }
}
