import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'auth/login',
    loadComponent: () =>
      import('./pages/auth/login/login').then((m) => m.Login),
  },
  {
    path: 'auth/activate',
    loadComponent: () =>
      import('./pages/auth/activate-user/activate-user').then((m) => m.ActivateUser),
  },
  {
    path: 'auth/forgot-password',
    loadComponent: () =>
      import('./pages/auth/forgot-password/forgot-password').then((m) => m.ForgotPassword),
  },
  { path: '', redirectTo: 'auth/login', pathMatch: 'full' },
];
