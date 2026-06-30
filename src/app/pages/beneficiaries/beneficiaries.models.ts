import { FormControl } from '@angular/forms';

export type BeneficiaryFilter = 'all' | 'favourites' | 'recent';
export type BeneficiarySort = 'recent' | 'name' | 'bank' | 'amount';

export interface Bank {
  code: string;
  name: string;
}

export interface Beneficiary {
  id: string;
  name: string;
  nickname: string;
  account: string;
  bankCode: string;
  bankName: string;
  favourite: boolean;
  transferCount: number;
  lastSentIso: string;
  lastAmount: number;
  initials: string;
}

export interface BeneficiaryForm {
  bankCode: FormControl<string>;
  account: FormControl<string>;
  nickname: FormControl<string>;
  favourite: FormControl<boolean>;
}

export interface BeneficiaryModalData {
  banks: readonly Bank[];
  beneficiary: Beneficiary | null;
}

export interface BeneficiaryModalResult {
  bankCode: string;
  account: string;
  nickname: string;
  favourite: boolean;
  resolvedName: string;
}

export interface DeleteBeneficiaryModalData {
  beneficiary: Beneficiary;
}
