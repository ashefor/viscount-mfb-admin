import { Injectable, signal } from '@angular/core';

export interface BreadcrumbItem {
  label: string;
  route?: string;
}

@Injectable({ providedIn: 'root' })
export class BreadcrumbService {
  readonly crumbs = signal<BreadcrumbItem[]>([]);

  set(crumbs: BreadcrumbItem[]): void {
    this.crumbs.set(crumbs);
  }
}
