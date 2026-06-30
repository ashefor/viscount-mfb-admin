export type LoanStatus = 'active' | 'overdue' | 'closed';
export type LoanStatusFilter = 'all' | LoanStatus;
export type LoanProductId = 'das' | 'surecash' | 'collateral';
export type LoanAccountId = 'main' | 'current';
export type LoanDocumentId = 'id' | 'payslip' | 'statement' | 'employment' | 'utility';
export type LoanConsentId = 'truth' | 'das' | 'credit' | 'terms';

export interface LoanProduct {
  id: LoanProductId;
  badge: string;
  name: string;
  title: string;
  emphasis: string;
  shortDescription: string;
  description: string;
  specs: readonly { label: string; value: string }[];
  minAmount: number;
  maxAmount: number;
  defaultAmount: number;
  defaultMonths: number;
  rate: number;
  note: string;
}

export interface LoanAccount {
  id: LoanAccountId;
  label: string;
}

export interface LoanDocument {
  id: LoanDocumentId;
  name: string;
  sub: string;
  required: boolean;
  initiallyUploaded: boolean;
  uploadedSub?: string;
}

export interface LoanConsent {
  id: LoanConsentId;
  text: string;
}

export interface LoanScheduleItem {
  installment: number;
  day: string;
  month: string;
  status: 'paid' | 'overdue' | 'next' | 'pending';
  title: string;
  sub: string;
  amount: number;
  split?: string;
  fee?: number;
}

export interface LoanRecord {
  id: string;
  productId: LoanProductId;
  name: string;
  status: LoanStatus;
  statusLabel: string;
  disbursedLabel: string;
  closedLabel?: string;
  principal: number;
  paid: number;
  outstanding: number;
  totalRepayable: number;
  monthlyRepayment: number;
  processingFee: number;
  paidInstallments: number;
  totalInstallments: number;
  progress: number;
  nextLabel: string;
  nextDate: string;
  nextAmountLabel: string;
  progressStart: string;
  progressEnd: string;
  repaymentMethod: string;
  disbursementAccount: string;
  standingTitle: string;
  standingText: string;
  schedule: readonly LoanScheduleItem[];
}

export const LOAN_PRODUCTS: readonly LoanProduct[] = [
  {
    id: 'das',
    badge: 'DAS Salary',
    name: 'DAS Salary Loan',
    title: 'DAS Salary',
    emphasis: 'Loan',
    shortDescription: 'For salary earners. Repayments deducted at source.',
    description:
      'For salary earners. Fast approval, repayments deducted automatically at source from your salary.',
    specs: [
      { label: 'Amount', value: '₦50k - ₦5M' },
      { label: 'Tenor', value: '1 - 12 months' },
      { label: 'Rate', value: '5% - 8% / month' },
    ],
    minAmount: 50_000,
    maxAmount: 5_000_000,
    defaultAmount: 500_000,
    defaultMonths: 12,
    rate: 0.065,
    note:
      'Repayments will be auto-deducted from your salary account each month. Final rate depends on your CRC score and employer verification.',
  },
  {
    id: 'surecash',
    badge: 'SureCash',
    name: 'Oxygen SureCash',
    title: 'Oxygen',
    emphasis: 'SureCash',
    shortDescription: 'Short-term working capital for verified businesses.',
    description:
      'Short-term working capital for verified businesses with daily income. Flexible daily or weekly repayment.',
    specs: [
      { label: 'Amount', value: '₦100k - ₦1M' },
      { label: 'Tenor', value: '30 - 180 days' },
      { label: 'Rate', value: '5.5% / 30 days' },
    ],
    minAmount: 100_000,
    maxAmount: 1_000_000,
    defaultAmount: 500_000,
    defaultMonths: 6,
    rate: 0.055,
    note:
      'Daily or weekly collection options are available. Final rate depends on your business verification and cash-flow analysis.',
  },
  {
    id: 'collateral',
    badge: 'Collateral',
    name: 'Collateral-Backed Loan',
    title: 'Collateral',
    emphasis: 'Loan',
    shortDescription: 'Larger facilities secured by assets.',
    description:
      'Larger facilities secured by vehicle, gold, or landed property. Up to 70% loan-to-value ratio.',
    specs: [
      { label: 'Amount', value: 'Up to 70% LTV' },
      { label: 'Tenor', value: '3 - 36 months' },
      { label: 'Rate', value: '3% - 5% / month' },
    ],
    minAmount: 500_000,
    maxAmount: 50_000_000,
    defaultAmount: 1_500_000,
    defaultMonths: 12,
    rate: 0.04,
    note:
      'Rate shown is indicative. Collateral valuation and perfection will confirm the final rate and loan-to-value ratio.',
  },
];

export const LOAN_ACCOUNTS: readonly LoanAccount[] = [
  { id: 'main', label: 'Main - Savings · 5112 600 042' },
  { id: 'current', label: 'Business - Current · 5112 600 891' },
];

export const LOAN_TENORS = [3, 6, 12, 18] as const;

export const LOAN_PURPOSES = [
  'Business expansion',
  'Working capital',
  'Inventory / stock',
  'Equipment purchase',
  'Home improvement',
  'Medical expenses',
  'School fees',
  'Debt consolidation',
  'Personal use',
  'Other (specify)',
] as const;

export const EMPLOYMENT_OPTIONS = [
  'Salary earner',
  'Self-employed',
  'Business owner',
  'Contract worker',
  'Other',
] as const;

export const LOAN_DOCUMENTS: readonly LoanDocument[] = [
  {
    id: 'id',
    name: 'Valid Government ID',
    sub: 'NIN, Passport, or Driver’s Licence',
    required: true,
    initiallyUploaded: false,
  },
  {
    id: 'payslip',
    name: 'Last 3 Payslips',
    sub: 'Salary evidence · PDF',
    required: true,
    initiallyUploaded: true,
    uploadedSub: 'payslips_jan_feb_mar_2026.pdf · 1.8 MB',
  },
  {
    id: 'statement',
    name: '6-Month Bank Statement',
    sub: 'Primary salary account · PDF',
    required: true,
    initiallyUploaded: false,
  },
  {
    id: 'employment',
    name: 'Letter of Employment',
    sub: 'Optional · Speeds up review',
    required: false,
    initiallyUploaded: false,
  },
  {
    id: 'utility',
    name: 'Utility Bill (Proof of Address)',
    sub: 'Not older than 3 months · Optional',
    required: false,
    initiallyUploaded: false,
  },
];

export const LOAN_CONSENTS: readonly LoanConsent[] = [
  {
    id: 'truth',
    text:
      'I confirm that the information provided is true and accurate. I understand that false information may result in rejection or legal action.',
  },
  {
    id: 'das',
    text:
      'I authorise Viscount Microfinance Bank to deduct monthly repayments via direct debit mandate on my Viscount account on the scheduled due dates.',
  },
  {
    id: 'credit',
    text:
      'I authorise Viscount to obtain my credit report from CRC Credit Bureau and FirstCentral, and to report my loan performance to credit bureaus as required by regulation.',
  },
  {
    id: 'terms',
    text: 'I have read and accept the Loan Agreement, Privacy Policy, and Terms of Service.',
  },
];

export const LOANS: readonly LoanRecord[] = [
  {
    id: 'LN-4821',
    productId: 'das',
    name: 'Salary-Backed Loan',
    status: 'active',
    statusLabel: 'Active',
    disbursedLabel: 'Disbursed 12 Feb 2026',
    principal: 1_022_400,
    paid: 255_600,
    outstanding: 766_800,
    totalRepayable: 1_022_400,
    monthlyRepayment: 85_200,
    processingFee: 20_448,
    paidInstallments: 3,
    totalInstallments: 12,
    progress: 25,
    nextLabel: 'Next Payment',
    nextDate: '30 Apr 2026',
    nextAmountLabel: '₦85,200',
    progressStart: '12 Feb 2026',
    progressEnd: '12 Feb 2027',
    repaymentMethod: 'Direct debit (salary deduction)',
    disbursementAccount: 'Main - Savings · 5112 600 042',
    standingTitle: 'Good standing',
    standingText:
      'Your payments are on time. Timely repayment improves your credit score and qualifies you for larger loan amounts in future.',
    schedule: [
      { installment: 1, day: '28', month: 'Feb', status: 'paid', title: 'Installment 1', sub: 'Debited via direct debit · REF LN/REP/4821/1', amount: 85_200, split: 'Principal ₦58,734 · Interest ₦26,466' },
      { installment: 2, day: '31', month: 'Mar', status: 'paid', title: 'Installment 2', sub: 'Debited via direct debit · REF LN/REP/4821/2', amount: 85_200, split: 'Principal ₦62,551 · Interest ₦22,649' },
      { installment: 3, day: '20', month: 'Apr', status: 'paid', title: 'Installment 3', sub: 'Debited via direct debit · REF LN/REP/4821/3', amount: 85_200, split: 'Principal ₦66,617 · Interest ₦18,583' },
      { installment: 4, day: '30', month: 'Apr', status: 'next', title: 'Installment 4', sub: 'Scheduled · 7 days away', amount: 85_200, split: 'Principal ₦70,947 · Interest ₦14,253' },
      { installment: 5, day: '31', month: 'May', status: 'pending', title: 'Installment 5', sub: 'Due in 38 days', amount: 85_200, split: 'Principal ₦75,558 · Interest ₦9,642' },
      { installment: 6, day: '30', month: 'Jun', status: 'pending', title: 'Installment 6', sub: 'Due in 68 days', amount: 85_200, split: 'Principal ₦80,469 · Interest ₦4,731' },
    ],
  },
  {
    id: 'LN-3914',
    productId: 'surecash',
    name: 'Business Working Capital',
    status: 'overdue',
    statusLabel: 'Overdue',
    disbursedLabel: 'Disbursed 08 Nov 2025',
    principal: 1_675_500,
    paid: 600_000,
    outstanding: 1_075_500,
    totalRepayable: 1_675_500,
    monthlyRepayment: 132_500,
    processingFee: 33_510,
    paidInstallments: 7,
    totalInstallments: 12,
    progress: 58,
    nextLabel: 'Overdue Since',
    nextDate: '18 Apr 2026',
    nextAmountLabel: '₦132,500',
    progressStart: '08 Nov 2025',
    progressEnd: '08 Nov 2026',
    repaymentMethod: 'Weekly direct debit',
    disbursementAccount: 'Business - Current · 5112 600 891',
    standingTitle: 'Action required',
    standingText:
      'Bring this loan current to avoid credit bureau reporting and further late fees.',
    schedule: [
      { installment: 6, day: '18', month: 'Feb', status: 'paid', title: 'Installment 6', sub: 'Debited via direct debit · REF LN/REP/3914/6', amount: 132_500 },
      { installment: 7, day: '18', month: 'Mar', status: 'paid', title: 'Installment 7', sub: 'Debited via direct debit · REF LN/REP/3914/7', amount: 132_500 },
      { installment: 8, day: '18', month: 'Apr', status: 'overdue', title: 'Installment 8', sub: 'Due 18 Apr 2026', amount: 132_500, fee: 4_250 },
      { installment: 9, day: '18', month: 'May', status: 'pending', title: 'Installment 9', sub: 'Pending', amount: 132_500 },
    ],
  },
  {
    id: 'LN-2156',
    productId: 'collateral',
    name: 'Vehicle-Backed Facility',
    status: 'closed',
    statusLabel: 'Paid Off',
    disbursedLabel: 'Disbursed 15 Aug 2024',
    closedLabel: 'Closed 15 Feb 2026',
    principal: 2_000_000,
    paid: 2_550_000,
    outstanding: 0,
    totalRepayable: 2_550_000,
    monthlyRepayment: 141_667,
    processingFee: 40_000,
    paidInstallments: 18,
    totalInstallments: 18,
    progress: 100,
    nextLabel: 'Closed On',
    nextDate: '15 Feb 2026',
    nextAmountLabel: 'Collateral Released',
    progressStart: '15 Aug 2024',
    progressEnd: '15 Feb 2026',
    repaymentMethod: 'Direct debit',
    disbursementAccount: 'Main - Savings · 5112 600 042',
    standingTitle: 'Closed facility',
    standingText:
      'This loan has been fully repaid and the collateral release has been completed.',
    schedule: [
      { installment: 16, day: '15', month: 'Dec', status: 'paid', title: 'Installment 16', sub: 'Debited via direct debit · REF LN/REP/2156/16', amount: 141_667 },
      { installment: 17, day: '15', month: 'Jan', status: 'paid', title: 'Installment 17', sub: 'Debited via direct debit · REF LN/REP/2156/17', amount: 141_667 },
      { installment: 18, day: '15', month: 'Feb', status: 'paid', title: 'Final Installment', sub: 'Facility closed · collateral released', amount: 141_667 },
    ],
  },
];
