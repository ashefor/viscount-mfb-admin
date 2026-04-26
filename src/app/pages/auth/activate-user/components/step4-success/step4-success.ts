import {
  ChangeDetectionStrategy,
  Component,
  inject,
  output,
} from '@angular/core';
import { Router } from '@angular/router';
import { AppButtonComponent } from '../../../../../shared/components/app-button/app-button';

@Component({
  selector: 'app-step4-success',
  imports: [AppButtonComponent],
  templateUrl: './step4-success.html',
  styleUrl: './step4-success.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Step4SuccessComponent {
  signIn = output<void>();

  private readonly router = inject(Router);

  protected onSignIn(): void {
    this.signIn.emit();
    this.router.navigate(['/auth/login']);
  }
}
