import { Routes } from '@angular/router';

export const LOANS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./loans').then((m) => m.LoansComponent),
  },
  {
    path: 'apply',
    loadComponent: () => import('./apply-loan/apply-loan').then((m) => m.ApplyLoanComponent),
  },
  {
    path: ':loanId',
    loadComponent: () => import('./loan-detail/loan-detail').then((m) => m.LoanDetailComponent),
  },
];
