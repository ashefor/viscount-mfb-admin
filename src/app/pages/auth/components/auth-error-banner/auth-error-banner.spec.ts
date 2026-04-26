import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuthErrorBanner } from './auth-error-banner';

describe('AuthErrorBanner', () => {
  let component: AuthErrorBanner;
  let fixture: ComponentFixture<AuthErrorBanner>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuthErrorBanner]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AuthErrorBanner);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
