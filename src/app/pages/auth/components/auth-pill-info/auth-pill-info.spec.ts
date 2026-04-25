import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuthPillInfo } from './auth-pill-info';

describe('AuthPillInfo', () => {
  let component: AuthPillInfo;
  let fixture: ComponentFixture<AuthPillInfo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuthPillInfo]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AuthPillInfo);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
