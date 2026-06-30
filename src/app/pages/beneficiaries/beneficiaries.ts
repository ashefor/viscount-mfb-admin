import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { take } from 'rxjs';
import { BreadcrumbService } from '@core/services/breadcrumb.service';
import { ModalService } from '@shared/components/modal/modal-service';
import { PageEyebrowComponent } from '@shared/components/page-eyebrow/page-eyebrow';
import { BeneficiaryModalComponent } from './beneficiary-modal';
import { DeleteBeneficiaryModalComponent } from './delete-beneficiary-modal';
import {
  Beneficiary,
  BeneficiaryFilter,
  BeneficiaryModalResult,
  BeneficiarySort,
} from './beneficiaries.models';

const BANKS = [
  { code: 'viscount', name: 'Viscount MFB' },
  { code: 'gtbank', name: 'GTBank' },
  { code: 'zenith', name: 'Zenith Bank' },
  { code: 'access', name: 'Access Bank' },
  { code: 'first', name: 'First Bank' },
  { code: 'opay', name: 'Opay' },
  { code: 'uba', name: 'UBA' },
  { code: 'stanbic', name: 'Stanbic IBTC' },
  { code: 'fidelity', name: 'Fidelity Bank' },
  { code: 'kuda', name: 'Kuda MFB' },
] as const;

const BENEFICIARIES: readonly Beneficiary[] = [
  { id: '1', name: 'Joshua Ogundare', nickname: '', account: '0234561789', bankCode: 'opay', bankName: 'Opay', favourite: true, transferCount: 14, lastSentIso: '2026-04-25', lastAmount: 12000, initials: 'JO' },
  { id: '2', name: 'Ganiyat Adekunle', nickname: 'Office assistant', account: '0123456789', bankCode: 'gtbank', bankName: 'GTBank', favourite: true, transferCount: 9, lastSentIso: '2026-04-22', lastAmount: 45000, initials: 'GA' },
  { id: '3', name: 'Irene Okonkwo', nickname: '', account: '5112600891', bankCode: 'viscount', bankName: 'Viscount MFB', favourite: false, transferCount: 7, lastSentIso: '2026-04-18', lastAmount: 22000, initials: 'IO' },
  { id: '4', name: 'Aderemi Olatubora', nickname: 'Principal partner', account: '2456712890', bankCode: 'zenith', bankName: 'Zenith Bank', favourite: true, transferCount: 11, lastSentIso: '2026-04-15', lastAmount: 180000, initials: 'AO' },
  { id: '5', name: 'Oxygen Ecommerce Solutions', nickname: 'Holding company', account: '9988776655', bankCode: 'uba', bankName: 'UBA', favourite: false, transferCount: 2, lastSentIso: '2026-04-23', lastAmount: 500000, initials: 'OE' },
  { id: '6', name: 'AOC Law Firm', nickname: 'Legal retainer', account: '1029384756', bankCode: 'stanbic', bankName: 'Stanbic IBTC', favourite: false, transferCount: 5, lastSentIso: '2026-04-11', lastAmount: 250000, initials: 'AL' },
  { id: '7', name: 'Maryam Bello', nickname: '', account: '5544332211', bankCode: 'fidelity', bankName: 'Fidelity Bank', favourite: false, transferCount: 3, lastSentIso: '2026-03-30', lastAmount: 62000, initials: 'MB' },
  { id: '8', name: 'Tunde Adesoji', nickname: 'Contractor', account: '3456712890', bankCode: 'kuda', bankName: 'Kuda MFB', favourite: false, transferCount: 4, lastSentIso: '2026-04-09', lastAmount: 78500, initials: 'TA' },
];

@Component({
  selector: 'vmb-beneficiaries',
  imports: [PageEyebrowComponent],
  templateUrl: './beneficiaries.html',
  styleUrls: [
    './beneficiaries.scss',
    './beneficiaries-controls.scss',
    './beneficiaries-cards.scss',
    './beneficiaries-dropdown.scss',
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:click)': 'closeMenu()',
    '(document:keydown.escape)': 'closeMenu()',
  },
})
export class BeneficiariesComponent implements OnInit, OnDestroy {
  private readonly breadcrumbs = inject(BreadcrumbService);
  private readonly router = inject(Router);
  private readonly modalService = inject(ModalService);

  protected readonly banks = BANKS;
  protected readonly beneficiaries = signal<readonly Beneficiary[]>(BENEFICIARIES);
  protected readonly filter = signal<BeneficiaryFilter>('all');
  protected readonly search = signal('');
  protected readonly sort = signal<BeneficiarySort>('recent');
  protected readonly openMenuId = signal<string | null>(null);
  protected readonly toast = signal('');
  protected readonly totalCount = computed(() => this.beneficiaries().length);
  protected readonly favouriteCount = computed(() => this.beneficiaries().filter((item) => item.favourite).length);
  protected readonly recentCount = computed(() => this.beneficiaries().filter((item) => this.isRecent(item)).length);
  protected readonly lastAdded = computed(() => this.beneficiaries()[0]);
  protected readonly visibleBeneficiaries = computed(() => {
    const filter = this.filter();
    const query = this.search().trim().toLowerCase();
    const sort = this.sort();
    return this.beneficiaries()
      .filter((beneficiary) => {
        const matchesFilter = filter === 'all' || (filter === 'favourites' && beneficiary.favourite) || (filter === 'recent' && this.isRecent(beneficiary));
        const haystack = `${beneficiary.name} ${beneficiary.nickname} ${beneficiary.account} ${beneficiary.bankName}`.toLowerCase();
        return matchesFilter && (!query || haystack.includes(query));
      })
      .sort((a, b) => {
        if (sort === 'name') return a.name.localeCompare(b.name);
        if (sort === 'bank') return a.bankName.localeCompare(b.bankName);
        if (sort === 'amount') return b.lastAmount - a.lastAmount;
        return new Date(b.lastSentIso).getTime() - new Date(a.lastSentIso).getTime();
      });
  });

  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.breadcrumbs.set([
      { label: 'Banking' },
      { label: 'Transfers', route: '/transfers/send-money' },
      { label: 'Beneficiaries' },
    ]);
  }

  ngOnDestroy(): void {
    if (this.toastTimer) clearTimeout(this.toastTimer);
  }

  protected setFilter(id: string): void {
    this.filter.set(id as BeneficiaryFilter);
  }

  protected onSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }

  protected onSort(event: Event): void {
    this.sort.set((event.target as HTMLSelectElement).value as BeneficiarySort);
  }

  protected openAdd(): void {
    this.openBeneficiaryModal(null);
  }

  protected openEdit(beneficiary: Beneficiary): void {
    this.closeMenu();
    this.openBeneficiaryModal(beneficiary);
  }

  protected confirmDelete(beneficiary: Beneficiary): void {
    this.closeMenu();
    const modalRef = this.modalService.open(
      DeleteBeneficiaryModalComponent,
      { beneficiary },
      { maxWidth: '480px', maxHeight: '85vh' },
    );
    modalRef.afterClosed().pipe(take(1)).subscribe((confirmed: unknown) => {
      if (confirmed !== true) return;
      this.beneficiaries.update((items) => items.filter((item) => item.id !== beneficiary.id));
      this.showToast(`${beneficiary.name.split(' ')[0]} removed from beneficiaries`);
    });
  }

  protected toggleFavourite(beneficiary: Beneficiary): void {
    this.beneficiaries.update((items) => items.map((item) => item.id === beneficiary.id ? { ...item, favourite: !item.favourite } : item));
  }

  protected toggleMenu(event: Event, beneficiary: Beneficiary): void {
    event.stopPropagation();
    this.openMenuId.update((id) => id === beneficiary.id ? null : beneficiary.id);
  }

  protected closeMenu(): void {
    this.openMenuId.set(null);
  }

  protected copy(beneficiary: Beneficiary): void {
    this.closeMenu();
    navigator.clipboard?.writeText(beneficiary.account).catch(() => undefined);
    this.showToast('Account number copied');
  }

  protected showHistory(beneficiary: Beneficiary): void {
    this.closeMenu();
    this.showToast(`Opening payment history for ${beneficiary.name}...`);
  }

  protected sendMoney(beneficiary: Beneficiary): void {
    this.closeMenu();
    this.showToast(`Opening transfer to ${beneficiary.name}...`);
    this.router.navigate(['/transfers/send-money']);
  }

  protected lastSentLabel(beneficiary: Beneficiary): string {
    const days = Math.round((new Date('2026-04-26').getTime() - new Date(beneficiary.lastSentIso).getTime()) / 86400000);
    if (days <= 1) return 'Yesterday';
    if (days < 30) return `${days} days ago`;
    return 'Over 30 days ago';
  }

  protected avatarClass(index: number): string {
    return `c-${(index % 5) + 1}`;
  }

  protected formatCurrency(amount: number): string {
    return amount.toLocaleString('en-NG', { style: 'currency', currency: 'NGN' });
  }

  private openBeneficiaryModal(beneficiary: Beneficiary | null): void {
    const modalRef = this.modalService.open(
      BeneficiaryModalComponent,
      { banks: this.banks, beneficiary },
      { maxWidth: '480px', maxHeight: '85vh' },
    );
    modalRef.afterClosed().pipe(take(1)).subscribe((result: unknown) => {
      if (!this.isBeneficiaryModalResult(result)) return;
      this.upsertBeneficiary(beneficiary, result);
    });
  }

  private upsertBeneficiary(editing: Beneficiary | null, value: BeneficiaryModalResult): void {
    const bank = this.banks.find((item) => item.code === value.bankCode) ?? this.banks[0];
    if (editing) {
      this.beneficiaries.update((items) =>
        items.map((item) => item.id === editing.id ? { ...item, nickname: value.nickname, favourite: value.favourite } : item),
      );
      this.showToast(`Updated ${editing.name.split(' ')[0]}'s details`);
      return;
    }
    const name = value.resolvedName;
    this.beneficiaries.update((items) => [
      {
        id: String(Date.now()),
        name,
        nickname: value.nickname,
        account: value.account,
        bankCode: bank.code,
        bankName: bank.name,
        favourite: value.favourite,
        transferCount: 0,
        lastSentIso: '2026-04-26',
        lastAmount: 0,
        initials: name.split(' ').slice(0, 2).map((part) => part[0]).join('').toUpperCase(),
      },
      ...items,
    ]);
    this.showToast(`Added ${name.split(' ')[0]} to your beneficiaries`);
  }

  private isBeneficiaryModalResult(value: unknown): value is BeneficiaryModalResult {
    return !!value && typeof value === 'object' && 'resolvedName' in value && 'account' in value;
  }

  private isRecent(beneficiary: Beneficiary): boolean {
    return (new Date('2026-04-26').getTime() - new Date(beneficiary.lastSentIso).getTime()) / 86400000 <= 30;
  }

  private showToast(message: string): void {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toast.set(message);
    this.toastTimer = setTimeout(() => this.toast.set(''), 2400);
  }
}
