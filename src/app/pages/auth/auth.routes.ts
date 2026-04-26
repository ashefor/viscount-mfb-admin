import { Routes } from "@angular/router";

export const AUTH_ROUTES: Routes = [
    {
        path: 'login',
        loadComponent: () =>
            import('./login/login').then((m) => m.Login),
    },
    {
        path: 'activate',
        loadComponent: () =>
            import('./activate-user/activate-user').then((m) => m.ActivateUser),
    },
    {
        path: 'forgot-password',
        loadComponent: () =>
            import('./forgot-password/forgot-password').then((m) => m.ForgotPassword),
    },
    {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full'
    }
]