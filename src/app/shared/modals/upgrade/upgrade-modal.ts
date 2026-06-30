import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ModalBase } from '../../components/modal/modal-base';
import { Modal } from '../../components/modal/modal';

interface Tier {
  id: number;
  title: string;
  titleAccent: string;
  titleSuffix?: string;
  status: 'current' | 'available' | 'recommended';
  statusLabel?: string;
  summary: string;
  limits: readonly { label: string; value: string }[];
  actionLabel?: string;
  secondaryAction?: boolean;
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
      title: 'Tier',
      titleAccent: '3',
      status: 'current',
      statusLabel: 'Your Current Tier',
      summary: 'Full-service banking with standard limits. Great for everyday transactions.',
      limits: [
        { label: 'Daily Transfer Limit', value: '₦5,000,000' },
        { label: 'Max Balance', value: 'Unlimited' },
      ],
      benefits: [
        'Standard debit card with ATM access',
        'Overdraft facility up to ₦200,000',
        'Free bill payments and NIP transfers',
      ],
    },
    {
      id: 4,
      title: 'Tier',
      titleAccent: '4',
      titleSuffix: '· Premium',
      status: 'recommended',
      statusLabel: 'Next Step',
      summary: 'Elevated limits and exclusive rates for customers handling larger volumes.',
      limits: [
        { label: 'Daily Transfer Limit', value: '₦25,000,000' },
        { label: 'Overdraft', value: '₦1,500,000' },
      ],
      actionLabel: 'Upgrade to Tier 4',
      benefits: [
        'Premium debit card with airport lounge access',
        'Bonus +1% p.a. on fixed deposits (up to 16% p.a.)',
        'Dedicated relationship officer',
        'Priority branch service — skip the queue',
        'Zero charges on international wires',
      ],
    },
    {
      id: 5,
      title: 'Tier',
      titleAccent: '5',
      titleSuffix: '· Private',
      status: 'available',
      summary: 'White-glove private banking for high-net-worth individuals and corporate principals.',
      limits: [
        { label: 'Daily Transfer Limit', value: 'No Limit' },
        { label: 'Overdraft', value: 'Relationship-based' },
      ],
      actionLabel: 'Speak to a Private Banker',
      secondaryAction: true,
      benefits: [
        'Metal concierge debit card with worldwide benefits',
        'Bonus +1.5% p.a. on fixed deposits (up to 16.5% p.a.)',
        '24/7 private banker & wealth advisor',
        'Access to structured investments & private placements',
        'Complimentary airport transfers & lounge access',
        'Tax advisory and estate-planning services',
      ],
    },
  ];

  protected requestUpgrade(tier: Tier): void {
    this.close({ upgrade: tier.id });
  }
}
