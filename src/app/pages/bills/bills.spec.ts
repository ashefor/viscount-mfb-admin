import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BillsComponent } from './bills';

describe('BillsComponent', () => {
  let fixture: ComponentFixture<BillsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BillsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BillsComponent);
    fixture.detectChanges();
  });

  it('renders the bills payment entry screen', () => {
    const host = fixture.nativeElement as HTMLElement;

    expect(host.querySelector('.page-title')?.textContent).toContain('Pay a bill');
    expect(host.textContent).toContain('Electricity');
    expect(host.textContent).toContain('Recently Paid');
  });

  it('prefills a recent bill and advances to review after verification', async () => {
    const host = fixture.nativeElement as HTMLElement;
    await selectRecentAedc(fixture);

    const reviewButton = findButton(host, 'Review Payment');
    expect(reviewButton.disabled).toBe(false);

    reviewButton.click();
    fixture.detectChanges();

    expect(host.textContent).toContain('Review Payment');
    expect(host.textContent).toContain('AEDC');
    expect(host.textContent).toContain('04521870123');
    expect(host.textContent).toContain('₦5,000.00');
  });

  it('shows an OTP error for 000000', async () => {
    const host = fixture.nativeElement as HTMLElement;
    await moveAedcPaymentToAuthorise(fixture);

    typeOtp(fixture, '000000');
    await wait(1600);
    fixture.detectChanges();

    expect(host.textContent).toContain("Code didn't match");
  });

  it('completes prepaid electricity payment and displays a recharge token', async () => {
    const host = fixture.nativeElement as HTMLElement;
    await moveAedcPaymentToAuthorise(fixture);

    typeOtp(fixture, '123456');
    await wait(1600);
    fixture.detectChanges();

    expect(host.textContent).toContain('Payment Successful');
    expect(host.textContent).toContain('Recharge Token');
    expect(host.textContent).toContain('kWh');
  });
});

async function selectRecentAedc(fixture: ComponentFixture<BillsComponent>): Promise<void> {
  const host = fixture.nativeElement as HTMLElement;
  findButton(host, 'AEDC · Prepaid').click();
  await wait(275);
  fixture.detectChanges();
}

async function moveAedcPaymentToAuthorise(fixture: ComponentFixture<BillsComponent>): Promise<void> {
  const host = fixture.nativeElement as HTMLElement;
  await selectRecentAedc(fixture);
  findButton(host, 'Review Payment').click();
  fixture.detectChanges();
  findButton(host, 'Continue to Authorise').click();
  fixture.detectChanges();
}

function typeOtp(fixture: ComponentFixture<BillsComponent>, code: string): void {
  const host = fixture.nativeElement as HTMLElement;
  const cells = Array.from(host.querySelectorAll('.code-cell'));
  code.split('').forEach((digit, index) => {
    const cell = cells[index];
    if (!(cell instanceof HTMLInputElement)) {
      throw new Error(`OTP cell ${index + 1} was not rendered.`);
    }
    cell.value = digit;
    cell.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
  });
}

function findButton(host: HTMLElement, text: string): HTMLButtonElement {
  const button = Array.from(host.querySelectorAll('button')).find((candidate) =>
    candidate.textContent?.includes(text),
  );
  if (!(button instanceof HTMLButtonElement)) {
    throw new Error(`Button containing "${text}" was not found.`);
  }
  return button;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
