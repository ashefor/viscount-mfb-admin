import {
    ChangeDetectionStrategy,
    Component,
    computed,
    input,
    output
} from '@angular/core';

@Component({
  selector: 'vmb-pagination',
  templateUrl: './pagination.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginationComponent {
  total = input.required<number>();
  pageSize = input<number>(10);
  currentPage = input<number>(1);
  styleClass = input<string>('');

  pageChange = output<number>();

  protected readonly _currentPage = computed(() => this.currentPage());

  protected readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.total() / this.pageSize())),
  );

  protected readonly rangeStart = computed(() =>
    this.total() === 0 ? 0 : (this._currentPage() - 1) * this.pageSize() + 1,
  );

  protected readonly rangeEnd = computed(() =>
    Math.min(this._currentPage() * this.pageSize(), this.total()),
  );

  protected readonly pages = computed<number[]>(() => {
    const total = this.totalPages();
    const current = this._currentPage();
    const delta = 2;
    const range: number[] = [];

    for (
      let i = Math.max(1, current - delta);
      i <= Math.min(total, current + delta);
      i++
    ) {
      range.push(i);
    }

    return range;
  });

  goTo(page: number): void {
    if (page < 1 || page > this.totalPages() || page === this._currentPage()) return;
    this.pageChange.emit(page);
  }

  protected prev(): void {
    this.goTo(this._currentPage() - 1);
  }

  protected next(): void {
    this.goTo(this._currentPage() + 1);
  }
}
