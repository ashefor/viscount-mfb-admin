import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ValidateUser } from './validate-user';

describe('ValidateUser', () => {
  let component: ValidateUser;
  let fixture: ComponentFixture<ValidateUser>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ValidateUser]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ValidateUser);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
