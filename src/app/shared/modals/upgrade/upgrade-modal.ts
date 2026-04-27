import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ModalBase } from '../../components/modal/modal-base';
import { Modal } from '../../components/modal/modal';

interface Tier {
  id: number;
  name: string;
  status: 'current' | 'available' | 'recommended';
  dailyLimit: string;
  singleLimit: string;
  benefits: string[];
}

@Component({
  selector: 'vmb-upgrade-modal',
  imports: [Modal],
  templateUrl: './upgrade-modal.html',
  styleUrl: './upgrade-modal.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UpgradeModal extends ModalBase {
  protected readonly tiers: Tier[] = [
    {
      id: 3,
      name: 'Tier 3',
      status: 'current',
      dailyLimit: '₦2,000,000',
      singleLimit: '₦1,000,000',
      benefits: ['International transfers', 'High daily limits', 'Priority support'],
    },
    {
      id: 4,
      name: 'Tier 4',
      status: 'recommended',
      dailyLimit: '₦10,000,000',
      singleLimit: '₦5,000,000',
      benefits: ['₦10M daily transfers', 'Overdraft facility up to ₦2M', 'Dedicated relationship manager', '0% fee on 5 transactions/month'],
    },
    {
      id: 5,
      name: 'Tier 5',
      status: 'available',
      dailyLimit: 'Unlimited',
      singleLimit: 'Unlimited',
      benefits: ['Unlimited transfers', 'Corporate features', 'Full API access', 'Private banking desk'],
    },
  ];

  protected requestUpgrade(tier: Tier): void {
    this.close({ upgrade: tier.id });
  }
}
