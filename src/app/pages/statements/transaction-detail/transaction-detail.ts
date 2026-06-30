import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { BreadcrumbService } from '@core/services/breadcrumb.service';
import { AppButtonComponent } from '@shared/components/app-button/app-button';
import { PageEyebrowComponent } from '@shared/components/page-eyebrow/page-eyebrow';
import { TransactionRecord, TRANSACTIONS } from '../transactions-data';

const DEBIT_NIP_DEMO: TransactionRecord = {
  id: 'VST20260423084217',
  reference: 'VST20260423084217',
  kind: 'debit',
  status: 'successful',
  mode: 'NIP',
  narration: 'Vendor payment · Office supplies',
  amount: 125000,
  dateGroup: '23 Apr 2026',
  dateLabel: '23 Apr 2026 · 08:42 AM',
  detailDate: '23 Apr 2026 · 08:42:17 AM',
  valueDate: '23 Apr 2026',
  counterpartyName: 'AOC Law Firm Operations',
  counterpartyBank: 'Sterling Bank',
  counterpartyAccount: '0045 6782 91',
  counterpartyLabel: 'To',
  fee: 10,
  vat: 0.75,
  sessionId: '999998260423084217A1B2C3D4E5',
  timeline: [
    { title: 'Transaction initiated', time: '23 Apr 2026 · 08:42:14 AM' },
    { title: 'NIBSS session created', time: '23 Apr 2026 · 08:42:15 AM' },
    { title: 'Beneficiary bank accepted transfer', time: '23 Apr 2026 · 08:42:16 AM' },
    { title: 'Credited to AOC Law Firm Operations · Sterling Bank', time: '23 Apr 2026 · 08:42:17 AM', active: true },
  ],
};

@Component({
  selector: 'vmb-transaction-detail',
  imports: [AppButtonComponent, PageEyebrowComponent, RouterLink],
  templateUrl: './transaction-detail.html',
  styleUrls: ['./transaction-detail.scss', './transaction-detail-actions.scss', './transaction-detail-cards.scss', './transaction-detail-timeline.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransactionDetailComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly breadcrumbs = inject(BreadcrumbService);

  protected readonly transaction = signal<TransactionRecord | null>(null);
  protected readonly selectedDemoId = signal('');
  protected readonly toast = signal('');
  protected readonly demoTransactions: readonly TransactionRecord[] = [TRANSACTIONS[0], DEBIT_NIP_DEMO, ...TRANSACTIONS.slice(1)];
  protected readonly displayTransaction = computed(() => {
    const selected = this.selectedDemoId();
    return this.demoTransactions.find((item) => item.id === selected) ?? this.transaction();
  });
  protected readonly signedAmount = computed(() => {
    const transaction = this.displayTransaction();
    if (!transaction) return '';
    return `${transaction.kind === 'credit' ? '+' : '-'} ${this.formatCurrency(transaction.amount)}`;
  });
  protected readonly totalCharge = computed(() => {
    const transaction = this.displayTransaction();
    return transaction ? transaction.amount + transaction.fee + transaction.vat : 0;
  });

  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('transactionId') ?? '';
    const transaction = TRANSACTIONS.find((item) => item.id === id || item.reference === id) ?? null;
    if (!transaction) {
      this.router.navigate(['/statements']);
      return;
    }
    this.transaction.set(transaction);
    this.selectedDemoId.set(transaction.id);
    this.breadcrumbs.set([
      { label: 'Banking' },
      { label: 'Statements', route: '/statements' },
      { label: transaction.reference },
    ]);
  }

  ngOnDestroy(): void {
    if (this.toastTimer) clearTimeout(this.toastTimer);
  }

  protected copy(value: string): void {
    navigator.clipboard?.writeText(value).catch(() => undefined);
    this.showToast('Copied to clipboard');
  }

  protected action(label: string): void {
    this.showToast(`${label} action queued`);
  }

  protected selectDemo(id: string): void {
    this.selectedDemoId.set(id);
  }

  protected demoLabel(transaction: TransactionRecord): string {
    if (transaction.status === 'reversed') return 'Reversed';
    if (transaction.status === 'failed') return 'Failed';
    if (transaction.kind === 'credit') return 'Credit · NIP';
    return transaction.mode.includes('Internal') ? 'Debit · Internal' : 'Debit · NIP';
  }

  protected formatCurrency(amount: number): string {
    return amount.toLocaleString('en-NG', { style: 'currency', currency: 'NGN' });
  }

  protected amountParts(amount: number): { whole: string; kobo: string } {
    const [whole, kobo = '00'] = amount.toLocaleString('en-NG', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).split('.');
    return { whole, kobo };
  }

  protected initials(name: string): string {
    return name.split(' ').slice(0, 2).map((part) => part[0]).join('').toUpperCase();
  }

  protected heroEyebrow(transaction: TransactionRecord): string {
    if (transaction.status === 'failed') return 'Transaction Failed';
    if (transaction.status === 'reversed') return 'Transaction Reversed';
    return 'Transaction Successful';
  }

  protected statusLabel(transaction: TransactionRecord): string {
    if (transaction.status === 'failed') return 'Failed';
    if (transaction.status === 'reversed') return 'Reversed';
    return 'Successful';
  }

  protected transactionId(transaction: TransactionRecord): string {
    return `TXN_${transaction.reference.slice(-7)}`;
  }

  protected senderName(transaction: TransactionRecord): string {
    return transaction.kind === 'credit' ? transaction.counterpartyName : 'Opeyemi Peter';
  }

  protected senderBank(transaction: TransactionRecord): string {
    return transaction.kind === 'credit' ? transaction.counterpartyBank : 'Viscount MFB';
  }

  protected senderAccount(transaction: TransactionRecord): string {
    return transaction.kind === 'credit' ? transaction.counterpartyAccount : '5112 600 042';
  }

  protected receiverName(transaction: TransactionRecord): string {
    return transaction.kind === 'credit' ? 'Opeyemi Peter' : transaction.counterpartyName;
  }

  protected receiverBank(transaction: TransactionRecord): string {
    return transaction.kind === 'credit' ? 'Viscount MFB' : transaction.counterpartyBank;
  }

  protected receiverAccount(transaction: TransactionRecord): string {
    return transaction.kind === 'credit' ? '5112 600 042' : transaction.counterpartyAccount;
  }

  private showToast(message: string): void {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toast.set(message);
    this.toastTimer = setTimeout(() => this.toast.set(''), 2400);
  }
}
