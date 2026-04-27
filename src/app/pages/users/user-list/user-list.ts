import {
    ChangeDetectionStrategy,
    Component,
    computed,
    inject,
    OnInit,
    signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { BreadcrumbService } from '@core/services/breadcrumb.service';
import { AppButtonComponent } from '@shared/components/app-button/app-button';
import { TabsComponent } from '@shared/components/tabs/tabs';
import { TabComponent } from '@shared/components/tabs/tab';
import { PaginationComponent } from '@shared/components/pagination/pagination';
import { PageEyebrowComponent } from '@shared/components/page-eyebrow/page-eyebrow';

export type UserRole = 'APPROVER' | 'INITIATOR' | 'VIEW_ONLY';
export type UserStatus = 'active' | 'pending' | 'inactive';

export interface User {
  id: string;
  initials: string;
  color: string;
  name: string;
  isCurrentUser?: boolean;
  email: string;
  phone: string;
  role: UserRole;
  status: UserStatus;
  lastActive: string;
  lastActiveRelative: string;
}

interface ConfirmState {
  action: 'approve' | 'deactivate' | 'activate';
  user: User;
}

interface ToastState {
  message: string;
  type: 'success' | 'warning' | 'error';
}

@Component({
  selector: 'vmb-user-list',
  templateUrl: './user-list.html',
  styleUrl: './user-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AppButtonComponent, TabsComponent, TabComponent, PaginationComponent, PageEyebrowComponent],
})
export class UserListComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly breadcrumbService = inject(BreadcrumbService);

  protected readonly pageSize = signal(5);
  protected readonly currentPage = signal(1);
  protected readonly searchQuery = signal('');
  protected readonly activeFilter = signal<'all' | UserStatus>('all');
  protected readonly sortOrder = signal<'latest' | 'name' | 'role' | 'status'>('latest');
  protected readonly confirmState = signal<ConfirmState | null>(null);
  protected readonly toast = signal<ToastState | null>(null);
  protected readonly toastVisible = signal(false);

  protected readonly users = signal<User[]>([
    { id: 'VISC4821063', initials: 'OP', color: 'c1', name: 'Opeyemi Peter', isCurrentUser: true, email: 'opeyemi.peter@viscount.ng', phone: '+234 803 456 7890', role: 'APPROVER', status: 'active', lastActive: 'Now', lastActiveRelative: 'Online' },
    { id: 'VISC4820197', initials: 'JO', color: 'c3', name: 'Joshua Ogundare', email: 'joshua.ogundare@viscount.ng', phone: '+234 806 123 4567', role: 'INITIATOR', status: 'active', lastActive: '2 hours ago', lastActiveRelative: 'Today · 11:24' },
    { id: 'VISC4820088', initials: 'GA', color: 'c2', name: 'Ganiyat Agboola', email: 'ganiyat.agboola@viscount.ng', phone: '+234 805 987 6543', role: 'APPROVER', status: 'active', lastActive: 'Yesterday', lastActiveRelative: '22 Apr · 17:08' },
    { id: 'VISC4819442', initials: 'OA', color: 'c6', name: 'Oyindamola Alabi', email: 'oyindamola.alabi@viscount.ng', phone: '+234 807 234 5678', role: 'INITIATOR', status: 'active', lastActive: '3 days ago', lastActiveRelative: '21 Apr · 09:12' },
    { id: 'VISC4819108', initials: 'CO', color: 'c5', name: 'Chinedu Okafor', email: 'chinedu.okafor@viscount.ng', phone: '+234 802 876 5432', role: 'VIEW_ONLY', status: 'active', lastActive: '5 days ago', lastActiveRelative: '19 Apr · 14:55' },
    { id: 'VISC4822851', initials: 'IN', color: 'c4', name: 'Ifeoma Nwosu', email: 'ifeoma.nwosu@viscount.ng', phone: '+234 809 456 7891', role: 'INITIATOR', status: 'pending', lastActive: 'Today', lastActiveRelative: 'Created 10:42' },
    { id: 'VISC4822790', initials: 'KA', color: 'c2', name: 'Kunle Adeyemi', email: 'kunle.adeyemi@viscount.ng', phone: '+234 808 765 4321', role: 'APPROVER', status: 'pending', lastActive: 'Today', lastActiveRelative: 'Created 09:15' },
    { id: 'VISC4817334', initials: 'BA', color: 'c5', name: 'Bola Adesanya', email: 'bola.adesanya@viscount.ng', phone: '+234 801 234 5678', role: 'VIEW_ONLY', status: 'inactive', lastActive: '2 weeks ago', lastActiveRelative: '9 Apr · 08:30' },
  ]);

  protected readonly activeCount = computed(() => this.users().filter((u) => u.status === 'active').length);
  protected readonly pendingCount = computed(() => this.users().filter((u) => u.status === 'pending').length);
  protected readonly inactiveCount = computed(() => this.users().filter((u) => u.status === 'inactive').length);

  protected readonly filteredUsers = computed(() => {
    let result = [...this.users()];
    const filter = this.activeFilter();
    const q = this.searchQuery().toLowerCase().trim();

    if (filter !== 'all') {
      result = result.filter((u) => u.status === filter);
    }

    if (q) {
      result = result.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.id.toLowerCase().includes(q),
      );
    }

    const sort = this.sortOrder();
    if (sort === 'name') {
      result = result.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sort === 'role') {
      result = result.sort((a, b) => a.role.localeCompare(b.role));
    } else if (sort === 'status') {
      const order: Record<UserStatus, number> = { active: 0, pending: 1, inactive: 2 };
      result = result.sort((a, b) => order[a.status] - order[b.status]);
    }

    return result;
  });

  protected readonly paginatedUsers = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize();
    return this.filteredUsers().slice(start, start + this.pageSize());
  });

  ngOnInit(): void {
    this.breadcrumbService.set([{ label: 'Admin' }, { label: 'User Management' }]);
  }

  protected onSearch(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
    this.currentPage.set(1);
  }

  protected onFilterChange(filterId: string): void {
    this.activeFilter.set(filterId as 'all' | UserStatus);
    this.currentPage.set(1);
  }

  protected onSortChange(event: Event): void {
    this.sortOrder.set((event.target as HTMLSelectElement).value as 'latest' | 'name' | 'role' | 'status');
  }

  protected onPageChange(page: number): void {
    this.currentPage.set(page);
  }

  protected openConfirm(action: ConfirmState['action'], user: User): void {
    this.confirmState.set({ action, user });
  }

  protected dismissConfirm(): void {
    this.confirmState.set(null);
  }

  protected confirmAction(): void {
    const state = this.confirmState();
    if (!state) return;

    const { action, user } = state;
    this.users.update((users) =>
      users.map((u) => {
        if (u.id !== user.id) return u;
        if (action === 'approve') return { ...u, status: 'active' as UserStatus };
        if (action === 'deactivate') return { ...u, status: 'inactive' as UserStatus };
        if (action === 'activate') return { ...u, status: 'active' as UserStatus };
        return u;
      }),
    );

    const messages: Record<ConfirmState['action'], string> = {
      approve: `${user.name} has been approved`,
      deactivate: `${user.name} has been deactivated`,
      activate: `${user.name} has been activated`,
    };

    this.dismissConfirm();
    this.showToast(messages[action], action === 'deactivate' ? 'warning' : 'success');
  }

  protected showToast(message: string, type: ToastState['type']): void {
    this.toast.set({ message, type });
    this.toastVisible.set(true);
    setTimeout(() => this.toastVisible.set(false), 3500);
  }

  protected exportUsers(): void {
    this.showToast('User list exported successfully', 'success');
  }

  protected navigateToCreate(): void {
    this.router.navigate(['/users/create']);
  }

  protected roleLabel(role: UserRole): string {
    const labels: Record<UserRole, string> = {
      APPROVER: 'Approver',
      INITIATOR: 'Initiator',
      VIEW_ONLY: 'View only',
    };
    return labels[role];
  }

  protected actionLabel(action: ConfirmState['action']): string {
    const labels: Record<ConfirmState['action'], string> = {
      approve: 'Approve User',
      deactivate: 'Deactivate User',
      activate: 'Activate User',
    };
    return labels[action];
  }
}
