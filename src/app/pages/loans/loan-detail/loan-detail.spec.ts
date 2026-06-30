import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap } from '@angular/router';
import { LoanDetailComponent } from './loan-detail';

describe('LoanDetailComponent', () => {
  it('renders selected loan detail from the route param', async () => {
    const fixture = await createComponent('LN-4821');
    const host = fixture.nativeElement as HTMLElement;

    expect(host.textContent).toContain('Salary-Backed Loan');
    expect(host.textContent).toContain('LN-4821');
    expect(host.textContent).toContain('Repayment Schedule');
  });

  it('redirects unknown loan ids back to loans', async () => {
    const router = { navigate: vi.fn() };
    await createComponent('missing-loan', router);

    expect(router.navigate).toHaveBeenCalledWith(['/loans']);
  });
});

async function createComponent(
  loanId: string,
  router: { navigate: ReturnType<typeof vi.fn> } = { navigate: vi.fn() },
): Promise<ComponentFixture<LoanDetailComponent>> {
  TestBed.resetTestingModule();

  await TestBed.configureTestingModule({
    imports: [LoanDetailComponent],
    providers: [
      {
        provide: ActivatedRoute,
        useValue: {
          snapshot: {
            paramMap: convertToParamMap({ loanId }),
          },
        },
      },
      { provide: Router, useValue: router },
    ],
  }).compileComponents();

  const fixture = TestBed.createComponent(LoanDetailComponent);
  fixture.detectChanges();
  return fixture;
}
