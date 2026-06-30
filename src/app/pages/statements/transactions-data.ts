export type TransactionStatus = 'successful' | 'reversed' | 'failed';
export type TransactionKind = 'credit' | 'debit';

export interface TimelineStep {
  title: string;
  time: string;
  active?: boolean;
  failed?: boolean;
}

export interface TransactionRecord {
  id: string;
  reference: string;
  kind: TransactionKind;
  status: TransactionStatus;
  mode: string;
  narration: string;
  amount: number;
  dateGroup: string;
  dateLabel: string;
  detailDate: string;
  valueDate: string;
  counterpartyName: string;
  counterpartyBank: string;
  counterpartyAccount: string;
  counterpartyLabel: 'From' | 'To';
  fee: number;
  vat: number;
  sessionId?: string;
  reversalTitle?: string;
  reversalMessage?: string;
  timeline: readonly TimelineStep[];
}

export const TRANSACTIONS: readonly TransactionRecord[] = [
  {
    id: 'VST20260422020812',
    reference: 'VST20260422020812',
    kind: 'credit',
    status: 'successful',
    mode: 'NIP',
    narration: 'Client invoice payment',
    amount: 850000,
    dateGroup: '22 Apr 2026',
    dateLabel: '22 Apr 2026 · 02:08 PM',
    detailDate: '22 Apr 2026 · 02:08:12 PM',
    valueDate: '22 Apr 2026',
    counterpartyName: 'Candix Engineering Nigeria',
    counterpartyBank: 'GTBank',
    counterpartyAccount: '0234 567 891',
    counterpartyLabel: 'From',
    fee: 0,
    vat: 0,
    sessionId: '999998260422140812A1B2C3D4',
    timeline: [
      { title: 'Transfer initiated', time: '22 Apr 2026 · 02:08:09 PM' },
      { title: 'NIBSS session created', time: '22 Apr 2026 · 02:08:10 PM' },
      { title: 'Funds credited to your account', time: '22 Apr 2026 · 02:08:12 PM', active: true },
    ],
  },
  {
    id: 'VST20260421091534',
    reference: 'VST20260421091534',
    kind: 'debit',
    status: 'successful',
    mode: 'Internal Transfer',
    narration: 'Petty cash reimbursement',
    amount: 15500,
    dateGroup: '21 Apr 2026',
    dateLabel: '21 Apr 2026 · 09:15 AM',
    detailDate: '21 Apr 2026 · 09:15:34 AM',
    valueDate: '21 Apr 2026',
    counterpartyName: 'Joshua Ogundare',
    counterpartyBank: 'Viscount MFB',
    counterpartyAccount: '5112 600 198',
    counterpartyLabel: 'To',
    fee: 0,
    vat: 0,
    timeline: [
      { title: 'Transfer initiated', time: '21 Apr 2026 · 09:15:32 AM' },
      { title: 'Beneficiary account validated', time: '21 Apr 2026 · 09:15:33 AM' },
      { title: 'Credited to Joshua Ogundare · Viscount MFB', time: '21 Apr 2026 · 09:15:34 AM', active: true },
    ],
  },
  {
    id: 'VST20260420163218',
    reference: 'VST20260420163218',
    kind: 'debit',
    status: 'reversed',
    mode: 'NIP',
    narration: 'Refund processed · Goods returned',
    amount: 45000,
    dateGroup: '20 Apr 2026',
    dateLabel: '20 Apr 2026 · 04:32 PM',
    detailDate: '20 Apr 2026 · 04:32:18 PM',
    valueDate: '20 Apr 2026',
    counterpartyName: 'Jumia Online Shopping',
    counterpartyBank: 'Access Bank',
    counterpartyAccount: '0123 456 789',
    counterpartyLabel: 'To',
    fee: 10,
    vat: 0.75,
    sessionId: '999998260420163218X9Y8Z7W6',
    reversalTitle: 'Transaction Reversed',
    reversalMessage: 'This transaction was reversed on 20 Apr 2026 at 6:47 PM. The full amount and fees were refunded to your account.',
    timeline: [
      { title: 'Transfer initiated', time: '20 Apr 2026 · 04:32:15 PM' },
      { title: 'Funds debited from your account', time: '20 Apr 2026 · 04:32:17 PM' },
      { title: 'Beneficiary credited · Access Bank', time: '20 Apr 2026 · 04:32:18 PM' },
      { title: 'Reversal completed · ₦45,010.75 refunded', time: '20 Apr 2026 · 06:47:12 PM', active: true },
    ],
  },
  {
    id: 'VST20260419110418',
    reference: 'VST20260419110418',
    kind: 'debit',
    status: 'failed',
    mode: 'NIP',
    narration: 'Vendor payment · Office supplies',
    amount: 250000,
    dateGroup: '19 Apr 2026',
    dateLabel: '19 Apr 2026 · 11:04 AM',
    detailDate: '19 Apr 2026 · 11:04:18 AM',
    valueDate: '19 Apr 2026',
    counterpartyName: 'Candix Engineering Nigeria',
    counterpartyBank: 'Zenith Bank',
    counterpartyAccount: '1016 781 203',
    counterpartyLabel: 'To',
    fee: 0,
    vat: 0,
    sessionId: '999998260419110418M5N4O3P2',
    reversalTitle: 'Transaction Failed · Funds returned',
    reversalMessage: 'The transfer could not be completed because the beneficiary account could not be credited. No fees were charged.',
    timeline: [
      { title: 'Transfer initiated', time: '19 Apr 2026 · 11:04:15 AM' },
      { title: 'Funds debited from your account', time: '19 Apr 2026 · 11:04:17 AM' },
      { title: 'Beneficiary bank rejected · Account inactive', time: '19 Apr 2026 · 11:04:18 AM', failed: true },
      { title: 'Reversal completed · ₦250,000.00 refunded', time: '19 Apr 2026 · 11:04:42 AM', active: true },
    ],
  },
];
