export type DepositStatus = 'active' | 'matured';
export type PayoutMethod = 'maturity' | 'quarterly' | 'upfront';

export interface FixedDeposit {
  id: string;
  name: string;
  status: DepositStatus;
  principal: number;
  rate: number;
  startDate: string;
  maturityDate: string;
  method: PayoutMethod;
  source: string;
  netInterest: number;
  tenorLabel: string;
  progress: number;
  maturityStatus: string;
  interestLabel: string;
}

export const FIXED_DEPOSITS: readonly FixedDeposit[] = [
  { id: 'FD-2604-0038', name: 'Emergency Reserve', status: 'active', principal: 500000, rate: 10, startDate: '20 Jan 2026', maturityDate: '02 May 2026', method: 'maturity', source: 'Main — Savings', netInterest: 11096, tenorLabel: '3m', progress: 90, maturityStatus: '9 days to go', interestLabel: 'Interest So Far' },
  { id: 'FD-2603-0021', name: 'School Fees Q4', status: 'active', principal: 2000000, rate: 12, startDate: '22 Mar 2026', maturityDate: '19 Sep 2026', method: 'quarterly', source: 'Business — Current', netInterest: 57698.63, tenorLabel: '6m', progress: 18, maturityStatus: '149 days to go', interestLabel: 'Interest Earned' },
  { id: 'FD-2601-0014', name: 'Car Fund', status: 'active', principal: 2500000, rate: 13, startDate: '10 Jan 2026', maturityDate: '10 Jan 2027', method: 'maturity', source: 'Main — Savings', netInterest: 91000, tenorLabel: '1y', progress: 28, maturityStatus: '262 days to go', interestLabel: 'Interest So Far' },
  { id: 'FD-2510-0098', name: 'Umrah Savings', status: 'matured', principal: 750000, rate: 11, startDate: '18 Dec 2025', maturityDate: '18 Apr 2026', method: 'upfront', source: 'Main — Savings', netInterest: 24750, tenorLabel: '4m', progress: 100, maturityStatus: 'Ready to withdraw', interestLabel: 'Interest Earned' },
];

export const SOURCE_ACCOUNTS = [
  { id: 'main', name: 'Main — Savings', nuban: '5112 600 042', balance: 8_250_400 },
  { id: 'current', name: 'Business — Current', nuban: '5112 600 891', balance: 12_840_200 },
  { id: 'target', name: 'Target — School Fees', nuban: '5112 600 117', balance: 180_500 },
] as const;

export function resolveRate(days: number, method: PayoutMethod): number {
  let base = days < 60 ? 9 : days < 120 ? 10 : days < 200 ? 12 : days < 300 ? 12.5 : 13;
  if (method === 'quarterly') base -= 0.5;
  if (method === 'upfront') base -= 1.5;
  return Math.max(base, 6);
}

export function calculateDeposit(amount: number, days: number, method: PayoutMethod): {
  annualRate: number;
  gross: number;
  wht: number;
  net: number;
  atMaturity: number;
  maturityDate: string;
} {
  const annualRate = resolveRate(days, method);
  const gross = amount * ((annualRate * (days / 365)) / 100);
  const wht = gross * 0.1;
  const net = gross - wht;
  const atMaturity = method === 'maturity' ? amount + net : amount;
  const maturity = new Date('2026-04-25T12:00:00');
  maturity.setDate(maturity.getDate() + days);
  return {
    annualRate,
    gross,
    wht,
    net,
    atMaturity,
    maturityDate: maturity.toLocaleDateString('en-NG', { day: '2-digit', month: 'short', year: 'numeric' }),
  };
}
