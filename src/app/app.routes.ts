import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./shared/components/authenticated-layout/authenticated-layout').then(
        (m) => m.AuthenticatedLayoutComponent,
      ),
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./pages/dashboard/dashboard').then((m) => m.Dashboard),
      },
      {
        path: 'users',
        loadChildren: () =>
          import('./pages/users/users.routes').then((m) => m.USERS_ROUTES),
      },
      {
        path: 'bills',
        loadComponent: () =>
          import('./pages/bills/bills').then((m) => m.BillsComponent),
      },
      {
        path: 'transfers',
        loadChildren: () =>
          import('./pages/transfers/transfers.routes').then((m) => m.TRANSFERS_ROUTES),
      },
      {
        path: 'statements',
        loadChildren: () =>
          import('./pages/statements/statements.routes').then((m) => m.STATEMENTS_ROUTES),
      },
      {
        path: 'fixed-deposits',
        loadChildren: () =>
          import('./pages/fixed-deposits/fixed-deposits.routes').then(
            (m) => m.FIXED_DEPOSITS_ROUTES,
          ),
      },
      {
        path: 'beneficiaries',
        redirectTo: 'transfers/beneficiaries',
        pathMatch: 'full',
      },
      {
        path: 'help',
        loadComponent: () => import('./pages/support/support').then((m) => m.SupportComponent),
      },
      {
        path: 'developers',
        loadComponent: () =>
          import('./pages/developers/developers').then((m) => m.DevelopersComponent),
      },
      {
        path: 'loans',
        loadChildren: () =>
          import('./pages/loans/loans.routes').then((m) => m.LOANS_ROUTES),
      },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    ],
  },
  {
    path: 'auth',
    loadChildren: () => import('./pages/auth/auth.routes').then((m) => m.AUTH_ROUTES),
  },
  { path: '**', redirectTo: '' },
];
