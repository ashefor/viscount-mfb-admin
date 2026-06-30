import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap } from '@angular/router';
import { ApplyLoanComponent } from './apply-loan';

describe('ApplyLoanComponent', () => {
  let fixture: ComponentFixture<ApplyLoanComponent>;
  const router = { navigate: vi.fn() };

  beforeEach(async () => {
    window.scrollTo = vi.fn();
    router.navigate.mockReset();

    await TestBed.configureTestingModule({
      imports: [ApplyLoanComponent],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              queryParamMap: convertToParamMap({ product: 'surecash' }),
            },
          },
        },
        { provide: Router, useValue: router },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ApplyLoanComponent);
    fixture.detectChanges();
  });

  it('preselects the product from query params', () => {
    const host = fixture.nativeElement as HTMLElement;

    expect(host.textContent).toContain('Oxygen SureCash');
    expect(host.querySelector('.product-card.active')?.textContent).toContain('Oxygen');
  });

  it('updates amount and repayment summary from the amount slider', () => {
    const host = fixture.nativeElement as HTMLElement;

    findButton(host, 'Continue').click();
    fixture.detectChanges();

    const slider = host.querySelector('.slider');
    if (!(slider instanceof HTMLInputElement)) throw new Error('Amount slider was not rendered');

    slider.value = '750000';
    slider.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();

    expect(host.textContent).toContain('₦750,000.00');
    expect(host.textContent).toContain('Estimated Monthly Repayment');
  });

  it('clamps typed amount values to the selected product limit', () => {
    const host = fixture.nativeElement as HTMLElement;

    findButton(host, 'Continue').click();
    fixture.detectChanges();

    const amountInput = host.querySelector('.amount-input');
    if (!(amountInput instanceof HTMLInputElement)) throw new Error('Amount input was not rendered');

    amountInput.value = '9,999,999';
    amountInput.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();

    expect(amountInput.value).toBe('1,000,000');
    expect(host.textContent).toContain('₦1,000,000.00');
  });

  it('simulates document upload state', () => {
    const host = fixture.nativeElement as HTMLElement;
    goToStep(host, fixture, ['Continue', 'Continue', 'Continue']);

    findButton(host, 'Valid Government ID').click();
    fixture.detectChanges();

    expect(host.textContent).toContain('id_document.pdf');
  });

  it('gates submit on consents and shows success after submission', async () => {
    const host = fixture.nativeElement as HTMLElement;
    goToStep(host, fixture, ['Continue', 'Continue', 'Continue', 'Continue to Review']);

    const submitBeforeConsent = findButton(host, 'Submit Application');
    expect(submitBeforeConsent.disabled).toBe(true);

    Array.from(host.querySelectorAll('.consent-item input')).forEach((input) => {
      if (!(input instanceof HTMLInputElement)) throw new Error('Consent input was not rendered');
      input.click();
    });
    fixture.detectChanges();

    const submit = findButton(host, 'Submit Application');
    expect(submit.disabled).toBe(false);
    submit.click();

    await wait(1300);
    fixture.detectChanges();

    expect(host.textContent).toContain('Application Received');
    expect(host.textContent).toContain('APP-');
  });
});

function goToStep(
  host: HTMLElement,
  fixture: ComponentFixture<ApplyLoanComponent>,
  labels: string[],
): void {
  labels.forEach((label) => {
    findButton(host, label).click();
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
