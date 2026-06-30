import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { BreadcrumbService } from '@core/services/breadcrumb.service';
import { AppButtonComponent } from '@shared/components/app-button/app-button';
import { PageEyebrowComponent } from '@shared/components/page-eyebrow/page-eyebrow';
import { TransactionKind, TRANSACTIONS } from '../transactions-data';

type DatePreset = 'today' | 'yesterday' | '7' | '30' | '90' | 'month' | 'lastmonth' | 'year';
type TypeFilter = 'all' | TransactionKind | 'bill' | 'charge';

interface StatementForm {
  account: FormControl<string>;
  fromDate: FormControl<string>;
  toDate: FormControl<string>;
  type: FormControl<TypeFilter>;
  search: FormControl<string>;
}

interface TransactionGroup {
  label: string;
  rows: typeof TRANSACTIONS;
  credits: number;
  debits: number;
}

interface ExportOption {
  id: string;
  name: string;
  description: string;
  tone: 'pdf' | 'csv' | 'xlsx' | 'ofx' | 'email';
}

const EXPORT_OPTIONS: readonly ExportOption[] = [
  { id: 'pdf', name: 'Official PDF', description: 'Stamped & signed · Bank-verified', tone: 'pdf' },
  { id: 'csv', name: 'CSV', description: 'For spreadsheets & accounting', tone: 'csv' },
  { id: 'xlsx', name: 'Excel (XLSX)', description: 'With formulas & summary sheet', tone: 'xlsx' },
  { id: 'ofx', name: 'OFX', description: 'Import into Quickbooks / Sage', tone: 'ofx' },
  { id: 'email', name: 'Email to me', description: 'Sent to your registered address', tone: 'email' },
];

@Component({
  selector: 'vmb-statement-list',
  imports: [ReactiveFormsModule, RouterLink, AppButtonComponent, PageEyebrowComponent],
  templateUrl: './statement-list.html',
  styleUrls: ['./statement-list.scss', './statement-list-filters.scss', './statement-list-table.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatementListComponent implements OnInit, OnDestroy {
  private readonly breadcrumbs = inject(BreadcrumbService);

  protected readonly transactions = TRANSACTIONS;
  protected readonly exportOptions = EXPORT_OPTIONS;
  protected readonly datePresets: readonly DatePreset[] = ['today', 'yesterday', '7', '30', '90', 'month', 'lastmonth', 'year'];
  protected readonly exportOpen = signal(false);
  protected readonly toast = signal('');
  protected readonly activePreset = signal<DatePreset>('30');
  protected readonly form = new FormGroup<StatementForm>({
    account: new FormControl('business', { nonNullable: true }),
    fromDate: new FormControl('2026-04-01', { nonNullable: true }),
    toDate: new FormControl('2026-04-23', { nonNullable: true }),
    type: new FormControl<TypeFilter>('all', { nonNullable: true }),
    search: new FormControl('', { nonNullable: true }),
  });
  private readonly formValue = toSignal(this.form.valueChanges.pipe(map(() => this.form.getRawValue())), {
    initialValue: this.form.getRawValue(),
  });
  protected readonly visibleTransactions = computed(() => {
    const value = this.formValue();
    const query = value.search.trim().toLowerCase();
    return this.transactions.filter((transaction) => {
      const typeMatches = value.type === 'all' || transaction.kind === value.type || transaction.mode.toLowerCase().includes(value.type);
      const haystack = `${transaction.reference} ${transaction.narration} ${transaction.counterpartyName} ${transaction.counterpartyBank}`.toLowerCase();
      return typeMatches && (!query || haystack.includes(query));
    });
  });
  protected readonly groupedTransactions = computed<TransactionGroup[]>(() => {
    const groups = new Map<string, typeof TRANSACTIONS>();
    for (const transaction of this.visibleTransactions()) {
      groups.set(transaction.dateGroup, [...(groups.get(transaction.dateGroup) ?? []), transaction] as typeof TRANSACTIONS);
    }
    return [...groups.entries()].map(([label, rows]) => ({
      label,
      rows,
      credits: rows.filter((row) => row.kind === 'credit').reduce((total, row) => total + row.amount, 0),
      debits: rows.filter((row) => row.kind === 'debit').reduce((total, row) => total + row.amount, 0),
    }));
  });
  protected readonly creditTotal = computed(() =>
    this.visibleTransactions().filter((row) => row.kind === 'credit').reduce((total, row) => total + row.amount, 0),
  );
  protected readonly debitTotal = computed(() =>
    this.visibleTransactions().filter((row) => row.kind === 'debit').reduce((total, row) => total + row.amount, 0),
  );

  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.breadcrumbs.set([{ label: 'Banking' }, { label: 'Statements' }]);
  }

  ngOnDestroy(): void {
    if (this.toastTimer) clearTimeout(this.toastTimer);
  }

  protected setPreset(preset: DatePreset): void {
    this.activePreset.set(preset);
    const today = new Date('2026-04-22T12:00:00');
    const format = (date: Date) => date.toISOString().slice(0, 10);
    const start = new Date(today);
    if (preset === 'today') start.setDate(today.getDate());
    if (preset === 'yesterday') {
      start.setDate(today.getDate() - 1);
      this.form.patchValue({ fromDate: format(start), toDate: format(start) });
      return;
    }
    if (preset === '7' || preset === '30' || preset === '90') start.setDate(today.getDate() - Number(preset));
    if (preset === 'month') start.setDate(1);
    if (preset === 'lastmonth') {
      const from = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      const to = new Date(today.getFullYear(), today.getMonth(), 0);
      this.form.patchValue({ fromDate: format(from), toDate: format(to) });
      return;
    }
    if (preset === 'year') {
      start.setMonth(0);
      start.setDate(1);
    }
    this.form.patchValue({ fromDate: format(start), toDate: format(today) });
  }

  protected toggleExport(): void {
    this.exportOpen.update((open) => !open);
  }

  protected export(format: string): void {
    this.exportOpen.set(false);
    const labels: Record<string, string> = {
      pdf: 'Generating PDF statement...',
      csv: 'Downloading CSV...',
      xlsx: 'Preparing Excel workbook...',
      ofx: 'Generating OFX...',
      email: 'Statement queued for email delivery',
    };
    this.showToast(labels[format] ?? 'Processing...');
  }

  protected presetLabel(preset: DatePreset): string {
    const labels: Record<DatePreset, string> = {
      today: 'Today',
      yesterday: 'Yesterday',
      '7': 'Last 7 days',
      '30': 'Last 30 days',
      '90': 'Last 90 days',
      month: 'This month',
      lastmonth: 'Last month',
      year: 'Year to date',
    };
    return labels[preset];
  }

  protected rowDate(transaction: (typeof TRANSACTIONS)[number]): string {
    return transaction.dateLabel.split(' · ')[0] ?? transaction.dateLabel;
  }

  protected rowTime(transaction: (typeof TRANSACTIONS)[number]): string {
    return transaction.dateLabel.split(' · ')[1] ?? '';
  }

  protected statusLabel(status: string): string {
    return status === 'successful' ? 'Completed' : status;
  }

  protected balanceAfter(index: number): number {
    return 1_613_920.15 - index * 82_450.55;
  }

  protected clearFilters(): void {
    this.form.patchValue({ type: 'all', search: '' });
    this.setPreset('30');
    this.showToast('Filters reset');
  }

  protected applyFilters(): void {
    this.showToast('Filters applied');
  }

  protected print(): void {
    window.print();
  }

  protected formatCurrency(amount: number): string {
    return amount.toLocaleString('en-NG', { style: 'currency', currency: 'NGN' });
  }

  private showToast(message: string): void {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toast.set(message);
    this.toastTimer = setTimeout(() => this.toast.set(''), 2400);
  }
}
