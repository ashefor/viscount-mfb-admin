import { CdkTrapFocus } from '@angular/cdk/a11y';
import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { take } from 'rxjs';
import { BreadcrumbService } from '@core/services/breadcrumb.service';
import { AppButtonComponent } from '@shared/components/app-button/app-button';
import { ModalService } from '@shared/components/modal/modal-service';
import { PageEyebrowComponent } from '@shared/components/page-eyebrow/page-eyebrow';
import { TabComponent } from '@shared/components/tabs/tab';
import { TabsComponent } from '@shared/components/tabs/tabs';
import {
  SupportTicketModalComponent,
  SupportTicketModalResult,
} from './support-ticket-modal';

type TicketStatus = 'open' | 'progress' | 'awaiting' | 'resolved';
type TicketFilter = 'all' | TicketStatus;
type Priority = 'low' | 'normal' | 'high' | 'urgent';

interface Ticket {
  id: string;
  title: string;
  status: TicketStatus;
  category: string;
  categoryLabel: string;
  priority: Priority;
  updated: string;
  description: string;
  preview: string;
  opened: string;
  resolution: string;
}

const TICKETS: readonly Ticket[] = [
  { id: 'TKT-202604-0091', title: 'My Verve card was declined at POS yesterday evening', status: 'open', category: 'card', categoryLabel: 'Card Issues', priority: 'urgent', updated: 'Opened 14 minutes ago', opened: '26 Apr 2026 · 14:18', preview: 'Card ending in 4412 declined twice at Shoprite Wuse 2...', description: 'I tried to pay at Shoprite Wuse 2 yesterday around 6:45pm using my Verve card ending in 4412. The card was declined twice with no obvious reason, but I had enough balance.', resolution: 'Confirm whether this was a card issue, a network issue with NIBSS, or a fraud-prevention block.' },
  { id: 'TKT-202604-0088', title: 'Failed transfer of ₦450,000 to GTBank not reversed after 24 hours', status: 'progress', category: 'transfer', categoryLabel: 'Transfer Failure', priority: 'high', updated: 'Updated 2 hours ago', opened: '26 Apr 2026 · 12:07', preview: 'Reversal initiated with NIBSS, expect within 1 business day...', description: 'Transfer failed and reversal is still pending after 24 hours.', resolution: 'Reverse the amount to my account and share a reversal reference.' },
  { id: 'TKT-202604-0085', title: 'BVN verification stuck on processing', status: 'open', category: 'kyc', categoryLabel: 'KYC / Verification', priority: 'normal', updated: 'Opened 3 hours ago', opened: '26 Apr 2026 · 11:19', preview: 'Verification page has not changed state.', description: 'My BVN verification screen has been processing since this morning.', resolution: 'Complete or reset BVN verification.' },
  { id: 'TKT-202604-0079', title: 'DSTV subscription debited but smart card not activated', status: 'awaiting', category: 'bill', categoryLabel: 'Bill Payment', priority: 'normal', updated: 'Awaiting your reply since yesterday', opened: '25 Apr 2026 · 18:10', preview: 'Please confirm your DSTV smart card number for verification...', description: 'Bill payment was debited but subscription has not activated.', resolution: 'Activate the subscription or reverse the debit.' },
  { id: 'TKT-202604-0073', title: 'Cannot log into mobile app — error 503', status: 'open', category: 'account', categoryLabel: 'Account Access', priority: 'normal', updated: 'Opened 2 days ago', opened: '24 Apr 2026 · 09:31', preview: 'Login returns error 503 after OTP.', description: 'I cannot log into the mobile app because it returns error 503.', resolution: 'Restore access to my mobile app profile.' },
  { id: 'TKT-202604-0064', title: 'Cancel my recurring direct debit to Iyanu Ltd', status: 'progress', category: 'direct-debit', categoryLabel: 'Direct Debit', priority: 'normal', updated: 'Updated 4 days ago', opened: '22 Apr 2026 · 16:12', preview: 'Mandate cancellation request submitted to NIBSS...', description: 'Please cancel my recurring direct debit mandate.', resolution: 'Cancel the mandate and confirm it cannot debit again.' },
  { id: 'TKT-202604-0042', title: 'DAS loan disbursement amount differs from approval letter', status: 'resolved', category: 'loan', categoryLabel: 'Loan Enquiry', priority: 'high', updated: 'Resolved 5 days ago', opened: '21 Apr 2026 · 10:24', preview: 'Difference was processing fee deducted upfront...', description: 'Loan disbursement was lower than approved amount.', resolution: 'Explain the difference and reconcile the loan schedule.' },
  { id: 'TKT-202604-0029', title: 'VCollect webhook failing with 401 on production environment', status: 'resolved', category: 'developer', categoryLabel: 'Developer / API', priority: 'normal', updated: 'Resolved 1 week ago', opened: '18 Apr 2026 · 13:20', preview: 'IP whitelist updated. Please rotate webhook secret...', description: 'Production webhook failed with 401 responses.', resolution: 'Fix authentication and document the required headers.' },
  { id: 'TKT-202603-0218', title: 'Update my registered phone number', status: 'resolved', category: 'other', categoryLabel: 'Other', priority: 'low', updated: 'Resolved 2 weeks ago', opened: '30 Mar 2026 · 12:42', preview: 'New phone number verified and updated on profile...', description: 'I need to update the phone number on my account.', resolution: 'Update the registered phone number after verification.' },
];

@Component({
  selector: 'vmb-support',
  imports: [CdkTrapFocus, AppButtonComponent, PageEyebrowComponent, TabsComponent, TabComponent],
  templateUrl: './support.html',
  styleUrls: ['./support.scss', './support-cards.scss', './support-drawer.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'closeOverlays()',
  },
})
export class SupportComponent implements OnInit, OnDestroy {
  private readonly breadcrumbs = inject(BreadcrumbService);
  private readonly modalService = inject(ModalService);

  protected readonly tickets = signal<readonly Ticket[]>(TICKETS);
  protected readonly filter = signal<TicketFilter>('all');
  protected readonly search = signal('');
  protected readonly selectedTicket = signal<Ticket | null>(null);
  protected readonly replyText = signal('');
  protected readonly phoneRevealed = signal(false);
  protected readonly toast = signal('');
  protected readonly visibleTickets = computed(() => {
    const filter = this.filter();
    const query = this.search().trim().toLowerCase();
    return this.tickets().filter((ticket) => {
      const haystack = `${ticket.id} ${ticket.title} ${ticket.category} ${ticket.categoryLabel}`.toLowerCase();
      return (filter === 'all' || ticket.status === filter) && (!query || haystack.includes(query));
    });
  });
  protected readonly counts = computed(() => ({
    all: this.tickets().length,
    open: this.tickets().filter((ticket) => ticket.status === 'open').length,
    progress: this.tickets().filter((ticket) => ticket.status === 'progress').length,
    awaiting: this.tickets().filter((ticket) => ticket.status === 'awaiting').length,
    resolved: this.tickets().filter((ticket) => ticket.status === 'resolved').length,
  }));

  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.breadcrumbs.set([{ label: 'Support' }, { label: 'Help' }]);
  }

  ngOnDestroy(): void {
    if (this.toastTimer) clearTimeout(this.toastTimer);
  }

  protected setFilter(id: string): void {
    this.filter.set(id as TicketFilter);
  }

  protected onSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }

  protected openCreate(): void {
    const modalRef = this.modalService.open(
      SupportTicketModalComponent,
      undefined,
      { maxWidth: '640px', maxHeight: '90vh' },
    );
    modalRef.afterClosed().pipe(take(1)).subscribe((result: unknown) => {
      if (!this.isTicketModalResult(result)) return;
      this.addSubmittedTicket(result);
    });
  }

  private addSubmittedTicket(value: SupportTicketModalResult): void {
    this.tickets.update((items) => [
      {
        id: value.id,
        title: value.title,
        status: 'open',
        category: value.category,
        categoryLabel: this.categoryLabel(value.category),
        priority: value.priority,
        updated: 'Just now',
        opened: '30 Jun 2026 · now',
        preview: value.description.slice(0, 80),
        description: value.description,
        resolution: value.resolution || 'Support should resolve this issue based on the submitted details.',
      },
      ...items,
    ]);
    this.showToast(`Ticket ${value.id} created`);
  }

  protected closeOverlays(): void {
    this.selectedTicket.set(null);
  }

  protected sendReply(): void {
    const ticket = this.selectedTicket();
    if (!ticket || !this.replyText().trim()) return;
    this.replyText.set('');
    this.showToast(`Reply sent on ${ticket.id}`);
  }

  protected togglePhone(): void {
    this.phoneRevealed.update((value) => !value);
  }

  protected statusLabel(status: TicketStatus): string {
    if (status === 'progress') return 'In Progress';
    if (status === 'awaiting') return 'Awaiting Reply';
    return status.charAt(0).toUpperCase() + status.slice(1);
  }

  protected categoryIcon(category: string): string {
    return `cat-${category}`;
  }

  private categoryLabel(category: string): string {
    const labels: Record<string, string> = {
      card: 'Card Issues',
      transfer: 'Transfer Failure',
      account: 'Account Access',
      bill: 'Bill Payment',
      kyc: 'KYC / Verification',
      loan: 'Loan Enquiry',
      'direct-debit': 'Direct Debit',
      developer: 'Developer / API',
      other: 'Other',
    };
    return labels[category] ?? 'Other';
  }

  private isTicketModalResult(value: unknown): value is SupportTicketModalResult {
    return !!value && typeof value === 'object' && 'id' in value && 'title' in value;
  }

  protected showToast(message: string): void {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toast.set(message);
    this.toastTimer = setTimeout(() => this.toast.set(''), 2400);
  }
}
