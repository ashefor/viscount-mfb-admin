import { Routes } from '@angular/router';

export const STATEMENTS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./statement-list/statement-list').then((m) => m.StatementListComponent),
  },
  {
    path: 'transactions/:transactionId',
    loadComponent: () =>
      import('./transaction-detail/transaction-detail').then((m) => m.TransactionDetailComponent),
  },
];
