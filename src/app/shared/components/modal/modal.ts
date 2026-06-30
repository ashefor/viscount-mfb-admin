import {
    ChangeDetectionStrategy,
    Component,
    input,
    output,
} from '@angular/core';

@Component({
  selector: 'vmb-modal',
  imports: [],
  templateUrl: './modal.html',
  styleUrl: './modal.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Modal {
  eyebrow = input<string>('');
  title = input<string>('');
  titleEmphasis = input<string>('');
  eyebrowColor = input<string>('');

  closeRequested = output<void>();
}
