import { Routes } from '@angular/router';

export const FIXED_DEPOSITS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./fixed-deposit-list/fixed-deposit-list').then((m) => m.FixedDepositListComponent),
  },
  {
    path: 'create',
    loadComponent: () =>
      import('./create-fixed-deposit/create-fixed-deposit').then(
        (m) => m.CreateFixedDepositComponent,
      ),
  },
  {
    path: ':depositId',
    loadComponent: () =>
      import('./fixed-deposit-detail/fixed-deposit-detail').then(
        (m) => m.FixedDepositDetailComponent,
      ),
  },
];
