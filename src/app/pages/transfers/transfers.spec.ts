import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BreadcrumbService } from '@core/services/breadcrumb.service';
import { TransfersComponent } from './transfers';

describe('TransfersComponent', () => {
  let fixture: ComponentFixture<TransfersComponent>;

  beforeEach(async () => {
    window.scrollTo = vi.fn();

    await TestBed.configureTestingModule({
      imports: [TransfersComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TransfersComponent);
    fixture.detectChanges();
  });

  it('renders the transfer screen and sets breadcrumbs', () => {
    const host = fixture.nativeElement as HTMLElement;
    const breadcrumbs = TestBed.inject(BreadcrumbService).crumbs();

    expect(host.querySelector('.page-title')?.textContent).toContain('Send');
    expect(host.textContent).toContain('Transfer Summary');
    expect(breadcrumbs.map((crumb) => crumb.label)).toEqual([
      'Banking',
      'Transfers',
      'Send Money',
    ]);
  });

  it('switches transfer type and bank lock state', () => {
    const host = fixture.nativeElement as HTMLElement;
    const bankSelect = () => host.querySelector('.bank-select') as HTMLSelectElement | null;

    findTabButton(host, 'New').click();
    fixture.detectChanges();

    expect(bankSelect()?.disabled).toBe(true);
    findButton(host, 'Other Nigerian Bank').click();
    fixture.detectChanges();

    expect(bankSelect()?.disabled).toBe(false);
    expect(bankSelect()?.value).toBe('gtbank');
  });

  it('filters saved beneficiaries and selects one for review', () => {
    const host = fixture.nativeElement as HTMLElement;

    const search = host.querySelector('input[type="search"]');
    if (!(search instanceof HTMLInputElement)) throw new Error('Search input was not rendered');

    search.value = 'Ganiyat';
    search.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();

    expect(host.textContent).toContain('Ganiyat Adekunle');
    expect(host.textContent).not.toContain('AOC Law Firm');

    findButton(host, 'Ganiyat Adekunle').click();
    fixture.detectChanges();

    expect(host.textContent).toContain('Sending to');
    expect(host.textContent).toContain('0123 456 789');
  });

  it('resolves a new account and gates continue until amount is valid', async () => {
    const host = fixture.nativeElement as HTMLElement;

    findTabButton(host, 'New').click();
    fixture.detectChanges();

    findButton(host, 'Other Nigerian Bank').click();
    fixture.detectChanges();

    const account = host.querySelector('#accountNumber');
    if (!(account instanceof HTMLInputElement)) throw new Error('Account input was not rendered');

    account.value = '1234567890';
    account.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();

    await wait(450);
    fixture.detectChanges();

    expect(host.textContent).toContain('Verified');
    expect(findButton(host, 'Continue to Review').disabled).toBe(true);

    setAmount(host, 50000);
    fixture.detectChanges();

    expect(findButton(host, 'Continue to Review').disabled).toBe(false);
  });

  it('reviews, fails 000000 OTP, then succeeds with a valid authenticator code', async () => {
    const host = fixture.nativeElement as HTMLElement;

    findButton(host, 'Joshua Ogundare').click();
    setAmount(host, 12000);
    fixture.detectChanges();

    findButton(host, 'Continue to Review').click();
    fixture.detectChanges();

    expect(host.textContent).toContain('Review Transfer');
    expect(host.textContent).toContain('VMF');
    expect(host.textContent).toContain('Zero Fee');

    findButton(host, 'Confirm & Authenticate').click();
    fixture.detectChanges();

    fillOtp(host, '000000');
    fixture.detectChanges();
    findButton(host, 'Send Transfer').click();
    fixture.detectChanges();

    expect(host.textContent).toContain('Invalid authenticator code');

    fillOtp(host, '123456');
    fixture.detectChanges();
    findButton(host, 'Send Transfer').click();

    await wait(1500);
    fixture.detectChanges();

    expect(host.textContent).toContain('Transfer Successful');
    expect(host.textContent).toContain('VMF/TRF/');
    expect(host.textContent).toContain('Completed');
  });

  it('resets after a successful transfer', async () => {
    const host = fixture.nativeElement as HTMLElement;

    completeSuccessfulTransfer(host, fixture);
    await wait(1500);
    fixture.detectChanges();

    findButton(host, 'Send Another').click();
    fixture.detectChanges();

    expect(host.textContent).toContain('Transfer Details');
    expect(host.textContent).toContain('Saved');
    expect(findButton(host, 'Continue to Review').disabled).toBe(true);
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

function setAmount(host: HTMLElement, amount: number): void {
  const input = host.querySelector('.amount-input');
  if (!(input instanceof HTMLInputElement)) throw new Error('Amount input was not rendered');

  input.value = amount.toString();
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

function fillOtp(host: HTMLElement, code: string): void {
  const inputs = Array.from(host.querySelectorAll('.code-cell'));
  code.split('').forEach((digit, index) => {
    const input = inputs[index];
    if (!(input instanceof HTMLInputElement)) throw new Error('OTP input was not rendered');

    input.value = digit;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

function completeSuccessfulTransfer(
  host: HTMLElement,
  fixture: ComponentFixture<TransfersComponent>,
): void {
  findButton(host, 'Joshua Ogundare').click();
  setAmount(host, 12000);
  fixture.detectChanges();
  findButton(host, 'Continue to Review').click();
  fixture.detectChanges();
  findButton(host, 'Confirm & Authenticate').click();
  fixture.detectChanges();
  fillOtp(host, '123456');
  fixture.detectChanges();
  findButton(host, 'Send Transfer').click();
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
