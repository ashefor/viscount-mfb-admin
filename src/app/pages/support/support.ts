import { CdkTrapFocus } from '@angular/cdk/a11y';
import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { map } from 'rxjs';
import { BreadcrumbService } from '@core/services/breadcrumb.service';
import { AppButtonComponent } from '@shared/components/app-button/app-button';
import { PageEyebrowComponent } from '@shared/components/page-eyebrow/page-eyebrow';
import { TabComponent } from '@shared/components/tabs/tab';
import { TabsComponent } from '@shared/components/tabs/tabs';

type TicketStatus = 'open' | 'progress' | 'awaiting' | 'resolved';
type TicketFilter = 'all' | TicketStatus;
type Priority = 'low' | 'normal' | 'high' | 'urgent';
type ContactMode = 'email' | 'phone' | 'app';

interface Ticket {
  id: string;
  title: string;
  status: TicketStatus;
  category: string;
  priority: Priority;
  updated: string;
  description: string;
}

interface TicketForm {
  category: FormControl<string>;
  title: FormControl<string>;
  description: FormControl<string>;
  priority: FormControl<Priority>;
  contact: FormControl<ContactMode>;
}

const TICKETS: readonly Ticket[] = [
  { id: 'TKT-202604-0091', title: 'My Verve card was declined at POS', status: 'open', category: 'card', priority: 'urgent', updated: '12 min ago', description: 'POS declined a valid transaction but funds appear held.' },
  { id: 'TKT-202604-0088', title: 'Failed transfer of ₦450,000 not reversed', status: 'progress', category: 'transfer', priority: 'high', updated: '1 hr ago', description: 'Transfer failed and reversal is pending.' },
  { id: 'TKT-202604-0085', title: 'BVN verification stuck on processing', status: 'open', category: 'kyc', priority: 'normal', updated: '3 hrs ago', description: 'Verification page has not changed state.' },
  { id: 'TKT-202604-0079', title: 'DSTV subscription debited but not activated', status: 'awaiting', category: 'bill', priority: 'normal', updated: 'Yesterday', description: 'Bill payment was debited but subscription has not activated.' },
  { id: 'TKT-202604-0042', title: 'DAS loan disbursement amount differs from approval', status: 'resolved', category: 'loan', priority: 'high', updated: '21 Apr', description: 'Loan disbursement was reconciled by support.' },
];

@Component({
  selector: 'vmb-support',
  imports: [CdkTrapFocus, ReactiveFormsModule, AppButtonComponent, PageEyebrowComponent, TabsComponent, TabComponent],
  templateUrl: './support.html',
  styleUrl: './support.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'closeOverlays()',
  },
})
export class SupportComponent implements OnInit, OnDestroy {
  private readonly breadcrumbs = inject(BreadcrumbService);

  protected readonly tickets = signal<readonly Ticket[]>(TICKETS);
  protected readonly priorities: readonly Priority[] = ['low', 'normal', 'high', 'urgent'];
  protected readonly contactModes: readonly ContactMode[] = ['email', 'phone', 'app'];
  protected readonly filter = signal<TicketFilter>('all');
  protected readonly search = signal('');
  protected readonly selectedTicket = signal<Ticket | null>(null);
  protected readonly createOpen = signal(false);
  protected readonly createStep = signal<1 | 2 | 3 | 4 | 5>(1);
  protected readonly attachedFiles = signal<readonly string[]>([]);
  protected readonly replyText = signal('');
  protected readonly toast = signal('');
  protected readonly form = new FormGroup<TicketForm>({
    category: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    title: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(5)] }),
    description: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(10), Validators.maxLength(1000)] }),
    priority: new FormControl<Priority>('normal', { nonNullable: true }),
    contact: new FormControl<ContactMode>('email', { nonNullable: true }),
  });
  private readonly formValue = toSignal(this.form.valueChanges.pipe(map(() => this.form.getRawValue())), {
    initialValue: this.form.getRawValue(),
  });
  protected readonly visibleTickets = computed(() => {
    const filter = this.filter();
    const query = this.search().trim().toLowerCase();
    return this.tickets().filter((ticket) => {
      const haystack = `${ticket.id} ${ticket.title} ${ticket.category}`.toLowerCase();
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
  protected readonly canAdvance = computed(() => {
    const step = this.createStep();
    const value = this.formValue();
    if (step === 1) return !!value.category && value.title.length >= 5;
    if (step === 2) return value.description.length >= 10;
    return true;
  });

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
    this.createOpen.set(true);
    this.createStep.set(1);
    this.form.reset({ category: '', title: '', description: '', priority: 'normal', contact: 'email' });
    this.attachedFiles.set([]);
  }

  protected nextStep(): void {
    if (!this.canAdvance()) return;
    if (this.createStep() < 4) this.createStep.update((step) => (step + 1) as 1 | 2 | 3 | 4);
    else this.submitTicket();
  }

  protected prevStep(): void {
    if (this.createStep() > 1) this.createStep.update((step) => (step - 1) as 1 | 2 | 3 | 4);
  }

  protected setPriority(priority: Priority): void {
    this.form.controls.priority.setValue(priority);
  }

  protected setContact(contact: ContactMode): void {
    this.form.controls.contact.setValue(contact);
  }

  protected onFiles(event: Event): void {
    const files = [...((event.target as HTMLInputElement).files ?? [])].map((file) => file.name);
    this.attachedFiles.set(files);
  }

  protected submitTicket(): void {
    const value = this.formValue();
    const id = `TKT-202604-${Math.floor(Math.random() * 9000 + 1000)}`;
    this.tickets.update((items) => [
      { id, title: value.title, status: 'open', category: value.category, priority: value.priority, updated: 'Just now', description: value.description },
      ...items,
    ]);
    this.createStep.set(5);
    this.showToast(`Ticket ${id} created`);
  }

  protected closeOverlays(): void {
    this.selectedTicket.set(null);
    this.createOpen.set(false);
  }

  protected sendReply(): void {
    const ticket = this.selectedTicket();
    if (!ticket || !this.replyText().trim()) return;
    this.replyText.set('');
    this.showToast(`Reply sent on ${ticket.id}`);
  }

  private showToast(message: string): void {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toast.set(message);
    this.toastTimer = setTimeout(() => this.toast.set(''), 2400);
  }
}
