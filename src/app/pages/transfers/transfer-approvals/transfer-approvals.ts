import { CdkTrapFocus } from '@angular/cdk/a11y';
import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { BreadcrumbService } from '@core/services/breadcrumb.service';
import { AppButtonComponent } from '@shared/components/app-button/app-button';
import { PageEyebrowComponent } from '@shared/components/page-eyebrow/page-eyebrow';
import { TabComponent } from '@shared/components/tabs/tab';
import { TabsComponent } from '@shared/components/tabs/tabs';

type ApprovalDirection = 'internal' | 'external';
type ApprovalSort = 'oldest' | 'newest' | 'amount-desc' | 'amount-asc';

interface Approval {
  id: string;
  direction: ApprovalDirection;
  title: string;
  initiator: string;
  fromAccount: string;
  fromNuban: string;
  toName: string;
  toNuban: string;
  toBank: string;
  amount: number;
  narration: string;
  age: string;
  urgent?: boolean;
}

const APPROVALS: readonly Approval[] = [
  { id: 'APR-202604-0094', direction: 'internal', title: 'Refund to Maryam Bello', initiator: 'Ganiyat Adekunle', fromAccount: 'Business — Current', fromNuban: '5112600891', toName: 'Maryam Bello', toNuban: '5112600412', toBank: 'Viscount MFB', amount: 42500, narration: 'Refund for cancelled order #ORD-8821', age: '38 min ago' },
  { id: 'APR-202604-0093', direction: 'internal', title: 'Transport allowance — Irene Okonkwo', initiator: 'Joshua Ogundare', fromAccount: 'Business — Current', fromNuban: '5112600891', toName: 'Irene Okonkwo', toNuban: '5112600891', toBank: 'Viscount MFB', amount: 277500, narration: 'April transport allowance, drivers & dispatch team', age: '1 hr 12 min ago' },
  { id: 'APR-202604-0092', direction: 'external', title: 'Vendor settlement — Candix Engineering', initiator: 'Joshua Ogundare', fromAccount: 'Business — Current', fromNuban: '5112600891', toName: 'Candix Engineering Ltd', toNuban: '0234567891', toBank: 'Zenith Bank', amount: 1850000, narration: 'Q1 service contract — Project Atlas', age: '2 hr 32 min ago', urgent: true },
  { id: 'APR-202604-0091', direction: 'external', title: 'Office rent — Q2 to Royal Properties', initiator: 'Joshua Ogundare', fromAccount: 'Main — Savings', fromNuban: '5112600042', toName: 'Royal Properties Ltd', toNuban: '1029384756', toBank: 'Stanbic IBTC', amount: 600000, narration: 'Office rent Q2 2026 — Wuse 2 premises', age: '45 min ago' },
  { id: 'APR-202604-0090', direction: 'external', title: 'Personal transfer to Aderemi Olatubora', initiator: 'Opeyemi Peter', fromAccount: 'Main — Savings', fromNuban: '5112600042', toName: 'Aderemi Olatubora', toNuban: '2456712890', toBank: 'Zenith Bank', amount: 180000, narration: 'Family upkeep — April', age: '58 min ago' },
  { id: 'APR-202604-0089', direction: 'external', title: 'Contractor payment — Tunde Adesoji', initiator: 'Ganiyat Adekunle', fromAccount: 'Business — Current', fromNuban: '5112600891', toName: 'Tunde Adesoji', toNuban: '3456712890', toBank: 'Kuda MFB', amount: 710000, narration: 'Software development milestone 2 of 4', age: '1 hr 18 min ago' },
];

@Component({
  selector: 'vmb-transfer-approvals',
  imports: [CdkTrapFocus, AppButtonComponent, PageEyebrowComponent, TabsComponent, TabComponent],
  templateUrl: './transfer-approvals.html',
  styleUrls: ['./transfer-approvals.scss', './transfer-approvals-cards.scss', './transfer-approvals-modal.scss', './transfer-approvals-toast.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'closeDialog()',
  },
})
export class TransferApprovalsComponent implements OnInit, OnDestroy {
  private readonly breadcrumbs = inject(BreadcrumbService);

  protected readonly approvals = signal<readonly Approval[]>(APPROVALS);
  protected readonly direction = signal<ApprovalDirection>('internal');
  protected readonly internalSearch = signal('');
  protected readonly externalSearch = signal('');
  protected readonly internalSort = signal<ApprovalSort>('oldest');
  protected readonly externalSort = signal<ApprovalSort>('oldest');
  protected readonly selectedApproval = signal<Approval | null>(null);
  protected readonly toast = signal('');
  protected readonly visibleApprovals = computed(() => {
    const direction = this.direction();
    const query = (direction === 'internal' ? this.internalSearch() : this.externalSearch()).trim().toLowerCase();
    const sort = direction === 'internal' ? this.internalSort() : this.externalSort();
    return this.approvals()
      .filter((approval) => {
        const haystack = `${approval.id} ${approval.title} ${approval.initiator} ${approval.toName} ${approval.toBank}`.toLowerCase();
        return approval.direction === direction && (!query || haystack.includes(query));
      })
      .sort((a, b) => {
        if (sort === 'amount-desc') return b.amount - a.amount;
        if (sort === 'amount-asc') return a.amount - b.amount;
        if (sort === 'oldest') return 0;
        return b.id.localeCompare(a.id);
      });
  });
  protected readonly counts = computed(() => ({
    internal: this.approvals().filter((approval) => approval.direction === 'internal').length,
    external: this.approvals().filter((approval) => approval.direction === 'external').length,
  }));
  protected readonly directionStats = computed(() => {
    const direction = this.direction();
    const items = this.approvals().filter((approval) => approval.direction === direction);
    return {
      count: items.length,
      total: items.reduce((sum, approval) => sum + approval.amount, 0),
      urgent: items.filter((approval) => approval.urgent).length,
    };
  });
  protected readonly totalPending = computed(() => this.counts().internal + this.counts().external);
  protected readonly selectedFees = computed(() => {
    const approval = this.selectedApproval();
    if (!approval) return { fee: 0, vat: 0, total: 0 };
    const fee = approval.direction === 'internal' ? 0 : 10;
    const vat = fee * 0.075;
    return { fee, vat, total: approval.amount + fee + vat };
  });

  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.breadcrumbs.set([
      { label: 'Banking' },
      { label: 'Transfers', route: '/transfers' },
      { label: 'Transfer Approvals' },
    ]);
  }

  ngOnDestroy(): void {
    if (this.toastTimer) clearTimeout(this.toastTimer);
  }

  protected setDirection(id: string): void {
    this.direction.set(id as ApprovalDirection);
  }

  protected onSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    if (this.direction() === 'internal') this.internalSearch.set(value);
    else this.externalSearch.set(value);
  }

  protected onSort(event: Event): void {
    const value = (event.target as HTMLSelectElement).value as ApprovalSort;
    if (this.direction() === 'internal') this.internalSort.set(value);
    else this.externalSort.set(value);
  }

  protected openDialog(approval: Approval): void {
    this.selectedApproval.set(approval);
  }

  protected closeDialog(): void {
    this.selectedApproval.set(null);
  }

  protected approve(): void {
    const approval = this.selectedApproval();
    if (!approval) return;
    this.approvals.update((items) => items.filter((item) => item.id !== approval.id));
    this.closeDialog();
    this.showToast(`${approval.id} approved`);
  }

  protected reject(): void {
    const approval = this.selectedApproval();
    if (!approval) return;
    this.approvals.update((items) => items.filter((item) => item.id !== approval.id));
    this.closeDialog();
    this.showToast(`${approval.id} rejected`);
  }

  protected formatCurrency(amount: number): string {
    return amount.toLocaleString('en-NG', { style: 'currency', currency: 'NGN' });
  }

  protected formatAccount(value: string): string {
    return value.replace(/(\d{4})(?=\d)/g, '$1 ');
  }

  protected amountParts(amount: number): { whole: string; kobo: string } {
    const [whole, kobo = '00'] = amount.toLocaleString('en-NG', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).split('.');
    return { whole, kobo };
  }

  protected slaLabel(approval: Approval): string {
    const labels: Record<string, string> = {
      'APR-202604-0094': 'SLA: 52 min left',
      'APR-202604-0093': 'SLA: 18 min left',
      'APR-202604-0092': 'SLA: 8 min left',
      'APR-202604-0091': 'SLA: 45 min left',
      'APR-202604-0090': 'SLA: 32 min left',
      'APR-202604-0089': 'SLA: 12 min left',
    };
    return labels[approval.id] ?? 'SLA: 45 min left';
  }

  protected feeLabel(approval: Approval): string {
    return approval.direction === 'internal' ? 'Internal transfer fee' : 'NIP fee';
  }

  protected riskTitle(approval: Approval): string {
    if (approval.urgent) return 'Urgent - SLA expiring.';
    if (approval.amount >= 1_000_000) return 'Above ₦1M threshold.';
    return 'Routine transfer.';
  }

  protected riskBody(approval: Approval): string {
    if (approval.urgent) return 'This high-value external transfer is close to its approval SLA. Confirm beneficiary details before approving.';
    if (approval.amount >= 1_000_000) return 'Review the initiator, narration, and beneficiary details before authorising this payment.';
    return 'Beneficiary history and amount are within normal demo range for this queue.';
  }

  private showToast(message: string): void {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toast.set(message);
    this.toastTimer = setTimeout(() => this.toast.set(''), 2600);
  }
}
