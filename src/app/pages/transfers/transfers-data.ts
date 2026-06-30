export type TransferTypeId = 'viscount' | 'other';
export type BeneficiaryMode = 'saved' | 'recent' | 'new';

export interface SourceAccount {
  id: string;
  name: string;
  accountNumber: string;
  balance: number;
  initials: string;
}

export interface TransferBank {
  code: string;
  name: string;
}

export interface TransferTypeOption {
  id: TransferTypeId;
  title: string;
  description: string;
}

export interface Beneficiary {
  id: string;
  name: string;
  accountNumber: string;
  bankCode: string;
  bankName: string;
  initials: string;
  tone: string;
  tag: 'Saved' | 'Recent';
  recentMeta?: string;
}

export interface ResolvedCustomer {
  initials: string;
  name: string;
}

export const TRANSFER_SOURCE_ACCOUNT: SourceAccount = {
  id: 'main',
  name: 'Main - Savings',
  accountNumber: '5112600042',
  balance: 1_284_650.42,
  initials: 'OP',
};

export const TRANSFER_BANKS: readonly TransferBank[] = [
  { code: 'viscount', name: 'Viscount MFB' },
  { code: 'gtbank', name: 'GTBank' },
  { code: 'zenith', name: 'Zenith Bank' },
  { code: 'access', name: 'Access Bank' },
  { code: 'first', name: 'First Bank' },
  { code: 'uba', name: 'UBA' },
  { code: 'stanbic', name: 'Stanbic IBTC' },
  { code: 'fidelity', name: 'Fidelity Bank' },
  { code: 'opay', name: 'Opay' },
  { code: 'kuda', name: 'Kuda MFB' },
] as const;

export const TRANSFER_TYPES: readonly TransferTypeOption[] = [
  { id: 'viscount', title: 'Viscount Account', description: 'Instant - Zero fee' },
  { id: 'other', title: 'Other Nigerian Bank', description: 'NIP - Zero fee' },
] as const;

export const SAVED_BENEFICIARIES: readonly Beneficiary[] = [
  {
    id: 'saved-joshua',
    name: 'Joshua Ogundare',
    accountNumber: '0234561789',
    bankCode: 'opay',
    bankName: 'Opay',
    initials: 'JO',
    tone: 'c-1',
    tag: 'Saved',
  },
  {
    id: 'saved-ganiyat',
    name: 'Ganiyat Adekunle',
    accountNumber: '0123456789',
    bankCode: 'gtbank',
    bankName: 'GTBank',
    initials: 'GA',
    tone: 'c-2',
    tag: 'Saved',
  },
  {
    id: 'saved-irene',
    name: 'Irene Okonkwo',
    accountNumber: '5112600891',
    bankCode: 'viscount',
    bankName: 'Viscount MFB',
    initials: 'IO',
    tone: 'c-3',
    tag: 'Saved',
  },
  {
    id: 'saved-aderemi',
    name: 'Aderemi Olatubora',
    accountNumber: '2456712890',
    bankCode: 'zenith',
    bankName: 'Zenith Bank',
    initials: 'AO',
    tone: 'c-4',
    tag: 'Saved',
  },
  {
    id: 'saved-adedeji',
    name: 'Adedeji Awolola',
    accountNumber: '0098765432',
    bankCode: 'access',
    bankName: 'Access Bank',
    initials: 'AA',
    tone: 'c-5',
    tag: 'Saved',
  },
  {
    id: 'saved-sayo',
    name: 'Sayo Olatubora',
    accountNumber: '3344556677',
    bankCode: 'first',
    bankName: 'First Bank',
    initials: 'SO',
    tone: 'c-1',
    tag: 'Saved',
  },
  {
    id: 'saved-aoc',
    name: 'AOC Law Firm',
    accountNumber: '1029384756',
    bankCode: 'stanbic',
    bankName: 'Stanbic IBTC',
    initials: 'AL',
    tone: 'c-2',
    tag: 'Saved',
  },
  {
    id: 'saved-oxygen',
    name: 'Oxygen Ecommerce Solutions',
    accountNumber: '9988776655',
    bankCode: 'uba',
    bankName: 'UBA',
    initials: 'OE',
    tone: 'c-3',
    tag: 'Saved',
  },
] as const;

export const RECENT_BENEFICIARIES: readonly Beneficiary[] = [
  {
    id: 'recent-joshua',
    name: 'Joshua Ogundare',
    accountNumber: '0234561789',
    bankCode: 'opay',
    bankName: 'Opay',
    initials: 'JO',
    tone: 'c-1',
    tag: 'Recent',
    recentMeta: 'Yesterday - ₦12,000',
  },
  {
    id: 'recent-tunde',
    name: 'Tunde Adesoji',
    accountNumber: '3456712890',
    bankCode: 'kuda',
    bankName: 'Kuda MFB',
    initials: 'TA',
    tone: 'c-2',
    tag: 'Recent',
    recentMeta: '22 Apr - ₦45,000',
  },
  {
    id: 'recent-maryam',
    name: 'Maryam Bello',
    accountNumber: '5544332211',
    bankCode: 'fidelity',
    bankName: 'Fidelity Bank',
    initials: 'MB',
    tone: 'c-3',
    tag: 'Recent',
    recentMeta: '20 Apr - ₦8,500',
  },
  {
    id: 'recent-chinedu',
    name: 'Chinedu Okafor',
    accountNumber: '6677889900',
    bankCode: 'gtbank',
    bankName: 'GTBank',
    initials: 'CO',
    tone: 'c-4',
    tag: 'Recent',
    recentMeta: '18 Apr - ₦22,000',
  },
  {
    id: 'recent-halima',
    name: 'Halima Yusuf',
    accountNumber: '1122334455',
    bankCode: 'zenith',
    bankName: 'Zenith Bank',
    initials: 'HY',
    tone: 'c-5',
    tag: 'Recent',
    recentMeta: '15 Apr - ₦60,000',
  },
] as const;

export const RESOLVED_CUSTOMERS: readonly ResolvedCustomer[] = [
  { initials: 'JO', name: 'Joshua Oluwatomiwa Ogundare' },
  { initials: 'GA', name: 'Ganiyat Abiola Agboola' },
  { initials: 'RO', name: 'Remi Peter Olatubora' },
  { initials: 'AO', name: 'Adedeji Awolola Olatunji' },
  { initials: 'OA', name: 'Oyindamola Alabi Folasade' },
] as const;

export const TRANSFER_AMOUNT_PRESETS = [5000, 10000, 50000, 100000, 500000] as const;
