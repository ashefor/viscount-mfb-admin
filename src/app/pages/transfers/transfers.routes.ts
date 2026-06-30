import { Routes } from '@angular/router';

export const TRANSFERS_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'send-money',
    pathMatch: 'full',
  },
  {
    path: 'send-money',
    loadComponent: () => import('./transfers').then((m) => m.TransfersComponent),
  },
  {
    path: 'beneficiaries',
    loadComponent: () =>
      import('../beneficiaries/beneficiaries').then((m) => m.BeneficiariesComponent),
  },
  {
    path: 'bulk',
    loadComponent: () =>
      import('./bulk-transfers/bulk-transfers').then((m) => m.BulkTransfersComponent),
  },
  {
    path: 'bulk/create',
    loadComponent: () =>
      import('./create-bulk-transfer/create-bulk-transfer').then(
        (m) => m.CreateBulkTransferComponent,
      ),
  },
  {
    path: 'approvals',
    loadComponent: () =>
      import('./transfer-approvals/transfer-approvals').then(
        (m) => m.TransferApprovalsComponent,
      ),
  },
];
