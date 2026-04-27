import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ModalBase } from '../../components/modal/modal-base';
import { Modal } from '../../components/modal/modal';

interface Account {
  id: string;
  name: string;
  sub: string;
  balance: string;
  balanceSub: string;
  iconType: 'savings' | 'current' | 'target' | 'fixed';
  locked?: boolean;
  tag?: { label: string; type: 'selected' | 'locked' };
}

@Component({
  selector: 'vmb-switch-account-modal',
  imports: [Modal],
  templateUrl: './switch-account-modal.html',
  styleUrl: './switch-account-modal.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SwitchAccountModal extends ModalBase {
  protected readonly selectedId = signal<string>('main');

  protected readonly accounts: Account[] = [
    {
      id: 'main',
      name: 'Main — Savings',
      sub: '5112 600 042 · NUBAN',
      balance: '₦1,284,650.42',
      balanceSub: 'Available',
      iconType: 'savings',
    },
    {
      id: 'current',
      name: 'Business — Current',
      sub: '5112 600 891 · NUBAN',
      balance: '₦3,420,108.75',
      balanceSub: 'Available',
      iconType: 'current',
    },
    {
      id: 'target',
      name: 'Target — School Fees',
      sub: '₦50,000 / month · Next debit 25 Apr',
      balance: '₦180,500.00',
      balanceSub: 'Saved',
      iconType: 'target',
    },
    {
      id: 'fd',
      name: 'Fixed Deposit — 90d',
      sub: '12% p.a. · Matures 02 May 2026',
      balance: '₦500,000.00',
      balanceSub: 'Principal',
      iconType: 'fixed',
      locked: true,
      tag: { label: 'Locked', type: 'locked' },
    },
  ];

  protected selectAccount(id: string, locked?: boolean): void {
    if (locked) return;
    this.selectedId.set(id);
    this.close(id);
  }
}
