import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { LoansComponent } from './loans';

describe('LoansComponent', () => {
  let fixture: ComponentFixture<LoansComponent>;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoansComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(LoansComponent);
    fixture.detectChanges();
  });

  it('renders the loans dashboard', () => {
    const host = fixture.nativeElement as HTMLElement;

    expect(host.querySelector('.page-title')?.textContent).toContain('Your loans');
    expect(host.textContent).toContain('Total Outstanding');
    expect(host.textContent).toContain('Loan Accounts');
  });

  it('filters loans by status with shared tabs', () => {
    const host = fixture.nativeElement as HTMLElement;

    findTabButton(host, 'Overdue').click();
    fixture.detectChanges();

    const cards = Array.from(host.querySelectorAll('.loan-card'));
    expect(cards.length).toBe(1);
    expect(cards[0]?.textContent).toContain('Business Working Capital');
    expect(cards[0]?.textContent).toContain('Overdue');
  });

  it('navigates to apply and passes selected product from product cards', () => {
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const host = fixture.nativeElement as HTMLElement;

    findButton(host, 'Oxygen SureCash').click();
    fixture.detectChanges();

    expect(navigate).toHaveBeenCalledWith(['/loans/apply'], {
      queryParams: { product: 'surecash' },
    });
  });
});

function findButton(host: HTMLElement, text: string): HTMLButtonElement {
  const button = Array.from(host.querySelectorAll('button')).find((candidate) =>
    candidate.textContent?.includes(text),
  );
  if (!(button instanceof HTMLButtonElement)) {
    throw new Error(`Button containing "${text}" was not found.`);
  }
  return button;
}

function findTabButton(host: HTMLElement, text: string): HTMLButtonElement {
  const button = Array.from(host.querySelectorAll('.filter-tab')).find((candidate) =>
    candidate.textContent?.includes(text),
  );
  if (!(button instanceof HTMLButtonElement)) {
    throw new Error(`Tab containing "${text}" was not found.`);
  }
  return button;
}
