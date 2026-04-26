import { ChangeDetectionStrategy, Component, output } from '@angular/core';
import { AppButtonComponent } from '@shared/components/app-button/app-button';

@Component({
  selector: 'vmb-step-success',
  imports: [AppButtonComponent],
  templateUrl: './step-success.html',
  styleUrl: './step-success.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepSuccessComponent {
  signIn = output<void>();

  protected onSignIn(): void {
    this.signIn.emit();
  }
}
