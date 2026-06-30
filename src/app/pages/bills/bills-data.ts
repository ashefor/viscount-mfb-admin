export type BillCategoryId =
  | 'electricity'
  | 'airtime'
  | 'data'
  | 'tv'
  | 'betting'
  | 'water'
  | 'gov';

export type SourceAccountId = 'main' | 'current';

export interface CategoryDefinition {
  id: BillCategoryId | 'more';
  name: string;
  summary: string;
  tone: string;
  enabled: boolean;
  avatarColor: string;
  avatarFg: string;
}

export interface Biller {
  id: string;
  name: string;
  sub: string;
  color: string;
  fg: string;
}

export interface BillPackage {
  id: string;
  name: string;
  sub: string;
  amount: number | null;
}

export interface CustomerFieldMeta {
  label: string;
  placeholder: string;
}

export interface VerifiedCustomer {
  name: string;
  meta: string;
}

export interface RecentBill {
  id: string;
  categoryId: BillCategoryId;
  billerId: string;
  packageId: string | null;
  customerReference: string;
  amount: number;
  name: string;
  sub: string;
}

export interface SourceAccount {
  id: SourceAccountId;
  name: string;
  accountNumber: string;
  balance: number;
}

export const CATEGORIES: CategoryDefinition[] = [
  {
    id: 'electricity',
    name: 'Electricity',
    summary: 'Prepaid meters & postpaid bills',
    tone: 'electricity',
    enabled: true,
    avatarColor: 'rgba(237, 28, 36, 0.15)',
    avatarFg: 'var(--red-soft)',
  },
  {
    id: 'airtime',
    name: 'Airtime',
    summary: 'Top up any mobile phone',
    tone: 'airtime',
    enabled: true,
    avatarColor: 'rgba(212, 168, 67, 0.15)',
    avatarFg: 'var(--gold)',
  },
  {
    id: 'data',
    name: 'Internet & Data',
    summary: 'Mobile data & home internet',
    tone: 'data',
    enabled: true,
    avatarColor: 'rgba(59, 130, 246, 0.15)',
    avatarFg: 'var(--blue-soft)',
  },
  {
    id: 'tv',
    name: 'Cable TV',
    summary: 'DStv, GOtv, Startimes, Showmax',
    tone: 'tv',
    enabled: true,
    avatarColor: 'rgba(139, 92, 246, 0.15)',
    avatarFg: '#a78bfa',
  },
  {
    id: 'betting',
    name: 'Betting',
    summary: 'Bet9ja, SportyBet, 1xBet',
    tone: 'betting',
    enabled: true,
    avatarColor: 'rgba(34, 197, 94, 0.15)',
    avatarFg: 'var(--green-soft)',
  },
  {
    id: 'water',
    name: 'Water',
    summary: 'FCTWB, Lagos Water, Abia Water',
    tone: 'water',
    enabled: true,
    avatarColor: 'rgba(6, 182, 212, 0.15)',
    avatarFg: '#22d3ee',
  },
  {
    id: 'gov',
    name: 'Government',
    summary: 'LIRS, FIRS, state revenue',
    tone: 'gov',
    enabled: true,
    avatarColor: 'rgba(249, 115, 22, 0.15)',
    avatarFg: 'var(--orange-soft)',
  },
  {
    id: 'more',
    name: 'More Coming',
    summary: 'Insurance, education, transport',
    tone: 'more',
    enabled: false,
    avatarColor: 'rgba(255, 255, 255, 0.05)',
    avatarFg: 'var(--ink-faint)',
  },
];

export const CATEGORY_META: Record<BillCategoryId, CategoryDefinition> = {
  electricity: CATEGORIES[0] as CategoryDefinition,
  airtime: CATEGORIES[1] as CategoryDefinition,
  data: CATEGORIES[2] as CategoryDefinition,
  tv: CATEGORIES[3] as CategoryDefinition,
  betting: CATEGORIES[4] as CategoryDefinition,
  water: CATEGORIES[5] as CategoryDefinition,
  gov: CATEGORIES[6] as CategoryDefinition,
};

export const BILLERS: Record<BillCategoryId, Biller[]> = {
  electricity: [
    { id: 'aedc', name: 'AEDC', sub: 'Abuja Electricity Distribution', color: 'rgba(237, 28, 36, 0.15)', fg: 'var(--red-soft)' },
    { id: 'ekedc', name: 'EKEDC', sub: 'Eko Electricity Distribution', color: 'rgba(237, 28, 36, 0.15)', fg: 'var(--red-soft)' },
    { id: 'ikedc', name: 'IKEDC', sub: 'Ikeja Electric', color: 'rgba(237, 28, 36, 0.15)', fg: 'var(--red-soft)' },
    { id: 'phedc', name: 'PHEDC', sub: 'Port Harcourt Electricity', color: 'rgba(237, 28, 36, 0.15)', fg: 'var(--red-soft)' },
    { id: 'kedco', name: 'KEDCO', sub: 'Kano Electricity Distribution', color: 'rgba(237, 28, 36, 0.15)', fg: 'var(--red-soft)' },
    { id: 'jedc', name: 'JEDC', sub: 'Jos Electricity Distribution', color: 'rgba(237, 28, 36, 0.15)', fg: 'var(--red-soft)' },
  ],
  airtime: [
    { id: 'mtn', name: 'MTN', sub: 'Nigeria', color: 'rgba(212, 168, 67, 0.18)', fg: 'var(--gold)' },
    { id: 'airtel', name: 'Airtel', sub: 'Nigeria', color: 'rgba(237, 28, 36, 0.15)', fg: 'var(--red-soft)' },
    { id: 'glo', name: 'Glo', sub: 'Globacom', color: 'rgba(34, 197, 94, 0.15)', fg: 'var(--green-soft)' },
    { id: '9mob', name: '9mobile', sub: 'Nigeria', color: 'rgba(34, 197, 94, 0.15)', fg: 'var(--green-soft)' },
  ],
  data: [
    { id: 'mtn', name: 'MTN Data', sub: 'Mobile data bundles', color: 'rgba(212, 168, 67, 0.18)', fg: 'var(--gold)' },
    { id: 'airtel', name: 'Airtel Data', sub: 'Mobile data bundles', color: 'rgba(237, 28, 36, 0.15)', fg: 'var(--red-soft)' },
    { id: 'glo', name: 'Glo Data', sub: 'Mobile data bundles', color: 'rgba(34, 197, 94, 0.15)', fg: 'var(--green-soft)' },
    { id: 'spectranet', name: 'Spectranet', sub: 'Home internet', color: 'rgba(59, 130, 246, 0.15)', fg: 'var(--blue-soft)' },
    { id: 'smile', name: 'Smile', sub: 'Home internet', color: 'rgba(34, 197, 94, 0.15)', fg: 'var(--green-soft)' },
  ],
  tv: [
    { id: 'dstv', name: 'DStv', sub: 'MultiChoice Nigeria', color: 'rgba(237, 28, 36, 0.15)', fg: 'var(--red-soft)' },
    { id: 'gotv', name: 'GOtv', sub: 'MultiChoice Nigeria', color: 'rgba(237, 28, 36, 0.15)', fg: 'var(--red-soft)' },
    { id: 'startimes', name: 'Startimes', sub: 'Pay-per-view TV', color: 'rgba(249, 115, 22, 0.15)', fg: 'var(--orange-soft)' },
    { id: 'showmax', name: 'Showmax', sub: 'Streaming subscription', color: 'rgba(139, 92, 246, 0.15)', fg: '#a78bfa' },
  ],
  betting: [
    { id: 'bet9ja', name: 'Bet9ja', sub: 'Fund your account', color: 'rgba(34, 197, 94, 0.15)', fg: 'var(--green-soft)' },
    { id: 'sporty', name: 'SportyBet', sub: 'Fund your account', color: 'rgba(237, 28, 36, 0.15)', fg: 'var(--red-soft)' },
    { id: '1xbet', name: '1xBet', sub: 'Fund your account', color: 'rgba(59, 130, 246, 0.15)', fg: 'var(--blue-soft)' },
    { id: 'betking', name: 'BetKing', sub: 'Fund your account', color: 'rgba(212, 168, 67, 0.18)', fg: 'var(--gold)' },
  ],
  water: [
    { id: 'fctwb', name: 'FCT Water Board', sub: 'Abuja', color: 'rgba(6, 182, 212, 0.15)', fg: '#22d3ee' },
    { id: 'lswc', name: 'Lagos Water', sub: 'Lagos State', color: 'rgba(6, 182, 212, 0.15)', fg: '#22d3ee' },
  ],
  gov: [
    { id: 'firs', name: 'FIRS', sub: 'Federal Inland Revenue', color: 'rgba(249, 115, 22, 0.15)', fg: 'var(--orange-soft)' },
    { id: 'lirs', name: 'LIRS', sub: 'Lagos State Tax', color: 'rgba(249, 115, 22, 0.15)', fg: 'var(--orange-soft)' },
    { id: 'fcta', name: 'FCTA', sub: 'FCT Internal Revenue', color: 'rgba(249, 115, 22, 0.15)', fg: 'var(--orange-soft)' },
  ],
};

export const ELECTRICITY_PACKAGES: BillPackage[] = [
  { id: 'prepaid', name: 'Prepaid (Token)', sub: 'Receive a 20-digit recharge token', amount: null },
  { id: 'postpaid', name: 'Postpaid', sub: 'Pay outstanding bill on your account', amount: null },
];

export const DATA_PACKAGES: Record<string, BillPackage[]> = {
  mtn: [
    { id: 'mtn-1gb', name: '1GB · 30 days', sub: '1 GB mobile data', amount: 1000 },
    { id: 'mtn-3gb', name: '3GB · 30 days', sub: '3 GB mobile data', amount: 2500 },
    { id: 'mtn-6gb', name: '6GB · 30 days', sub: '3 GB mobile data', amount: 4000 },
    { id: 'mtn-15gb', name: '15GB · 30 days', sub: '15 GB mobile data', amount: 7000 },
    { id: 'mtn-40gb', name: '40GB · 30 days', sub: '40 GB mobile data', amount: 15000 },
  ],
  airtel: [
    { id: 'ai-1gb', name: '1GB · 30 days', sub: '1 GB mobile data', amount: 1000 },
    { id: 'ai-3gb', name: '3GB · 30 days', sub: '3 GB mobile data', amount: 2500 },
    { id: 'ai-6gb', name: '6GB · 30 days', sub: '6 GB mobile data', amount: 4000 },
  ],
  glo: [
    { id: 'glo-1gb', name: '1GB · 30 days', sub: '1 GB mobile data', amount: 1000 },
    { id: 'glo-3gb', name: '3GB · 30 days', sub: '3 GB mobile data', amount: 2500 },
  ],
  spectranet: [
    { id: 'sp-10gb', name: '10GB · 30 days', sub: 'Home internet', amount: 7500 },
    { id: 'sp-25gb', name: '25GB · 30 days', sub: 'Home internet', amount: 14500 },
  ],
  smile: [
    { id: 'sm-25gb', name: '25GB · 30 days', sub: 'Home internet', amount: 15000 },
  ],
};

export const TV_PACKAGES: Record<string, BillPackage[]> = {
  dstv: [
    { id: 'dstv-access', name: 'DStv Access', sub: 'Basic bouquet', amount: 3500 },
    { id: 'dstv-family', name: 'DStv Family', sub: 'Family bouquet', amount: 6000 },
    { id: 'dstv-compact', name: 'DStv Compact', sub: 'Popular', amount: 10500 },
    { id: 'dstv-compactp', name: 'DStv Compact Plus', sub: 'Compact Plus', amount: 16600 },
    { id: 'dstv-premium', name: 'DStv Premium', sub: 'Premium', amount: 24500 },
  ],
  gotv: [
    { id: 'gotv-lite', name: 'GOtv Lite', sub: 'Basic bouquet', amount: 1100 },
    { id: 'gotv-value', name: 'GOtv Value', sub: 'Value bouquet', amount: 3300 },
    { id: 'gotv-plus', name: 'GOtv Plus', sub: 'Plus bouquet', amount: 4850 },
    { id: 'gotv-max', name: 'GOtv Max', sub: 'Max bouquet', amount: 7200 },
  ],
  startimes: [
    { id: 'st-nova', name: 'Nova', sub: 'Basic bouquet', amount: 1700 },
    { id: 'st-basic', name: 'Basic', sub: 'Basic bouquet', amount: 2600 },
    { id: 'st-smart', name: 'Smart', sub: 'Smart bouquet', amount: 3600 },
    { id: 'st-classic', name: 'Classic', sub: 'Classic bouquet', amount: 6000 },
  ],
  showmax: [
    { id: 'sm-mobile', name: 'Mobile', sub: 'Mobile only', amount: 1450 },
    { id: 'sm-entry', name: 'Entry', sub: 'Single stream', amount: 2900 },
    { id: 'sm-premium', name: 'Premium', sub: 'Premium · 2 streams', amount: 6300 },
  ],
};

export const CUSTOMER_FIELDS: Record<BillCategoryId, CustomerFieldMeta> = {
  electricity: { label: 'Meter number', placeholder: 'Enter 10-11 digit meter number' },
  airtime: { label: 'Phone number', placeholder: '0803 000 0000' },
  data: { label: 'Phone number', placeholder: '0803 000 0000' },
  tv: { label: 'Smartcard / IUC number', placeholder: 'Enter smartcard number' },
  betting: { label: 'Betting user ID', placeholder: 'Enter user ID' },
  water: { label: 'Customer number', placeholder: 'Enter customer number' },
  gov: { label: 'Reference number', placeholder: 'Enter payment reference' },
};

export const VERIFIED_NAMES: Partial<Record<BillCategoryId, VerifiedCustomer>> = {
  electricity: { name: 'OLATUBORA OPEYEMI R', meta: 'Plot 42, Wuse Zone 4, Abuja · Tariff Band B' },
  tv: { name: 'OLATUBORA OPEYEMI R', meta: 'Due on 30 Apr 2026 · ₦10,500' },
  water: { name: 'OLATUBORA OPEYEMI R', meta: 'Outstanding: ₦3,420' },
  betting: { name: 'opsaint_2024', meta: 'Tier: Gold · Balance ₦4,500' },
  gov: { name: 'OLATUBORA OPEYEMI R', meta: 'PAYE · Q1 2026 Assessment' },
};

export const RECENT_BILLS: RecentBill[] = [
  {
    id: 'aedc-meter',
    categoryId: 'electricity',
    billerId: 'aedc',
    packageId: 'prepaid',
    customerReference: '04521870123',
    amount: 5000,
    name: 'AEDC · Prepaid',
    sub: '0452 1870 123',
  },
  {
    id: 'dstv-iuc',
    categoryId: 'tv',
    billerId: 'dstv',
    packageId: 'dstv-compact',
    customerReference: '7035661824',
    amount: 10500,
    name: 'DStv · Compact',
    sub: '7035 661 824',
  },
  {
    id: 'mtn-number',
    categoryId: 'airtime',
    billerId: 'mtn',
    packageId: null,
    customerReference: '08036578942',
    amount: 1000,
    name: 'MTN · Airtime',
    sub: '0803 657 8942',
  },
  {
    id: 'spectranet',
    categoryId: 'data',
    billerId: 'spectranet',
    packageId: 'sp-10gb',
    customerReference: '082739142',
    amount: 7500,
    name: 'Spectranet',
    sub: '082 739 142',
  },
];

export const SOURCE_ACCOUNTS: SourceAccount[] = [
  { id: 'main', name: 'Main — Savings', accountNumber: '5112 600 042', balance: 1284650.42 },
  { id: 'current', name: 'Business — Current', accountNumber: '5112 600 891', balance: 342018 },
];
