import { Component, input } from '@angular/core';
import { SvgIcon } from '../svg-icon/svg-icon';

@Component({
  selector: 'vmb-note-alert-card',
  imports: [SvgIcon],
  templateUrl: './note-alert-card.html',
  styleUrl: './note-alert-card.scss',
})
export class NoteAlertCard {
  theme = input<'primary' | 'secondary'>('primary');
  title = input<string>('');
  iconName = input<string>('information-icon');
}
