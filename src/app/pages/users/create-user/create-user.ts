import {
    ChangeDetectionStrategy,
    Component,
    computed,
    DestroyRef,
    inject,
    OnInit,
    signal,
} from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { BreadcrumbService } from '@core/services/breadcrumb.service';
import { AppButtonComponent } from '@shared/components/app-button/app-button';
import { AppInputComponent } from '@shared/components/app-input/app-input';
import { PageEyebrowComponent } from '@shared/components/page-eyebrow/page-eyebrow';

export type UserTypeId = 'APPROVER' | 'INITIATOR' | 'VIEW_ONLY';

interface UserTypeDefinition {
  id: UserTypeId;
  label: string;
  tag: string;
  tagVariant: 'highest' | 'standard' | 'limited';
  desc: string;
  perms: string[];
}

interface SuccessData {
  email: string;
  role: string;
  bvn: string;
}

@Component({
  selector: 'vmb-create-user',
  templateUrl: './create-user.html',
  styleUrl: './create-user.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AppButtonComponent, AppInputComponent, PageEyebrowComponent, ReactiveFormsModule, RouterLink],
})
export class CreateUserComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly breadcrumbService = inject(BreadcrumbService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly selectedUserType = signal<UserTypeId | null>(null);
  protected readonly isSubmitting = signal(false);
  protected readonly isSuccess = signal(false);
  protected readonly successData = signal<SuccessData | null>(null);
  private readonly existingEmails = [
    'joshua.ogundare@viscount.ng',
    'opeyemi.peter@viscount.ng',
    'ganiyat.agboola@viscount.ng',
  ];

  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email, this.duplicateEmailValidator.bind(this)]],
    bvn: ['', [Validators.required, Validators.pattern(/^\d{11}$/)]],
    phone: ['', [Validators.required, Validators.pattern(/^\+234\s\d{3}\s\d{3}\s\d{4}$/)]],
  });

  protected readonly formValues = toSignal(this.form.valueChanges, {
    initialValue: this.form.value,
  });

  protected readonly isFormValid = computed(
    () => this.form.valid && !!this.selectedUserType(),
  );

  protected readonly userTypes: UserTypeDefinition[] = [
    {
      id: 'APPROVER',
      label: 'Approver',
      tag: 'Highest Access',
      tagVariant: 'highest',
      desc: 'Can review, approve, or reject transactions initiated by others. Full visibility across accounts.',
      perms: ['Approve or decline transactions', 'View all account balances & history', 'Manage beneficiaries'],
    },
    {
      id: 'INITIATOR',
      label: 'Initiator',
      tag: 'Standard Access',
      tagVariant: 'standard',
      desc: 'Can create and submit transactions for approval. Cannot approve their own transactions.',
      perms: ['Initiate transfers & bill payments', 'View assigned accounts', 'Track transaction status'],
    },
    {
      id: 'VIEW_ONLY',
      label: 'View Only',
      tag: 'Limited Access',
      tagVariant: 'limited',
      desc: 'Read-only access for auditors or observers. Cannot initiate or approve any transactions.',
      perms: ['View account balances', 'Download statements', 'View transaction history'],
    },
  ];

  ngOnInit(): void {
    this.breadcrumbService.set([
      { label: 'Admin' },
      { label: 'User Management', route: '/users' },
      { label: 'Create User' },
    ]);
    this.normaliseIdentityFields();
  }

  protected selectType(typeId: UserTypeId): void {
    this.selectedUserType.set(typeId);
  }

  protected selectedTypeLabel = computed<string>(() => {
    const id = this.selectedUserType();
    if (!id) return '';
    return this.userTypes.find((t) => t.id === id)?.label ?? '';
  });

  protected submitForm(): void {
    if (!this.isFormValid()) return;

    this.isSubmitting.set(true);

    // Simulate API call
    setTimeout(() => {
      this.isSubmitting.set(false);
      this.successData.set({
        email: this.form.value.email ?? '',
        role: this.selectedTypeLabel(),
        bvn: this.form.value.bvn ?? '',
      });
      this.isSuccess.set(true);
    }, 1200);
  }

  protected resetAndCreateAnother(): void {
    this.form.reset();
    this.selectedUserType.set(null);
    this.isSuccess.set(false);
    this.successData.set(null);
  }

  protected goBack(): void {
    this.router.navigate(['/users']);
  }

  private duplicateEmailValidator(control: AbstractControl<string>): ValidationErrors | null {
    return this.existingEmails.includes(control.value.toLowerCase().trim())
      ? { duplicateEmail: true }
      : null;
  }

  private normaliseIdentityFields(): void {
    this.form.controls.email.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        const normalised = value.trim().toLowerCase();
        if (normalised !== value) this.form.controls.email.setValue(normalised, { emitEvent: false });
      });

    this.form.controls.bvn.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        const normalised = value.replace(/\D/g, '').slice(0, 11);
        if (normalised !== value) this.form.controls.bvn.setValue(normalised, { emitEvent: false });
      });

    this.form.controls.phone.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        const digits = value.replace(/\D/g, '').replace(/^234/, '').slice(0, 10);
        const normalised = digits ? `+234 ${digits.slice(0, 3)}${digits.length > 3 ? ` ${digits.slice(3, 6)}` : ''}${digits.length > 6 ? ` ${digits.slice(6, 10)}` : ''}` : '';
        if (normalised !== value) this.form.controls.phone.setValue(normalised, { emitEvent: false });
      });
  }
}
