import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuthFormCardFooter } from './auth-form-card-footer';

describe('AuthFormCardFooter', () => {
  let component: AuthFormCardFooter;
  let fixture: ComponentFixture<AuthFormCardFooter>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuthFormCardFooter]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AuthFormCardFooter);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
