import { CdkTrapFocus } from '@angular/cdk/a11y';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { map } from 'rxjs';
import { AppButtonComponent } from '@shared/components/app-button/app-button';
import { ModalRef } from '@shared/components/modal/modal-ref';

type Priority = 'low' | 'normal' | 'high' | 'urgent';
type ContactMode = 'email' | 'phone' | 'app';
type TicketStep = 1 | 2 | 3 | 4 | 5;

interface TicketForm {
  category: FormControl<string>;
  title: FormControl<string>;
  description: FormControl<string>;
  incidentDate: FormControl<string>;
  resolution: FormControl<string>;
  priority: FormControl<Priority>;
  contact: FormControl<ContactMode>;
}

export interface SupportTicketModalResult {
  id: string;
  category: string;
  title: string;
  description: string;
  resolution: string;
  priority: Priority;
}

@Component({
  selector: 'vmb-support-ticket-modal',
  imports: [CdkTrapFocus, ReactiveFormsModule, AppButtonComponent],
  templateUrl: './support-ticket-modal.html',
  styleUrl: './support-modal.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'close()',
  },
})
export class SupportTicketModalComponent {
  private readonly modalRef = inject(ModalRef);

  protected readonly priorities: readonly Priority[] = ['low', 'normal', 'high', 'urgent'];
  protected readonly contactModes: readonly ContactMode[] = ['email', 'phone', 'app'];
  protected readonly steps: readonly TicketStep[] = [1, 2, 3, 4];
  protected readonly createStep = signal<TicketStep>(1);
  protected readonly attachedFiles = signal<readonly string[]>([]);
  protected readonly submittedTicket = signal<SupportTicketModalResult | null>(null);
  protected readonly form = new FormGroup<TicketForm>({
    category: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    title: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(5)] }),
    description: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(10), Validators.maxLength(1000)] }),
    incidentDate: new FormControl('2026-04-26', { nonNullable: true }),
    resolution: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(500)] }),
    priority: new FormControl<Priority>('normal', { nonNullable: true }),
    contact: new FormControl<ContactMode>('email', { nonNullable: true }),
  });
  private readonly formValue = toSignal(
    this.form.valueChanges.pipe(map(() => this.form.getRawValue())),
    { initialValue: this.form.getRawValue() },
  );
  protected readonly canAdvance = computed(() => {
    const step = this.createStep();
    const value = this.formValue();
    if (step === 1) return !!value.category && value.title.length >= 5;
    if (step === 2) return value.description.length >= 10;
    return true;
  });

  protected nextStep(): void {
    if (!this.canAdvance()) return;
    if (this.createStep() < 4) {
      this.createStep.update((step) => (step + 1) as TicketStep);
      return;
    }
    this.submitTicket();
  }

  protected prevStep(): void {
    if (this.createStep() > 1) this.createStep.update((step) => (step - 1) as TicketStep);
  }

  protected setPriority(priority: Priority): void {
    this.form.controls.priority.setValue(priority);
  }

  protected setContact(contact: ContactMode): void {
    this.form.controls.contact.setValue(contact);
  }

  protected onFiles(event: Event): void {
    const files = [...((event.target as HTMLInputElement).files ?? [])].map((file) => file.name);
    this.attachedFiles.set(files);
  }

  protected titleCount(): number {
    return this.form.controls.title.value.length;
  }

  protected descriptionCount(): number {
    return this.form.controls.description.value.length;
  }

  protected submitTicket(): void {
    const value = this.form.getRawValue();
    const result: SupportTicketModalResult = {
      id: `TKT-202604-${Math.floor(Math.random() * 9000 + 1000)}`,
      category: value.category,
      title: value.title,
      description: value.description,
      resolution: value.resolution,
      priority: value.priority,
    };
    this.submittedTicket.set(result);
    this.createStep.set(5);
  }

  protected close(): void {
    this.modalRef.close(this.submittedTicket());
  }
}
