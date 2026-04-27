import { ChangeDetectionStrategy, Component, input, TemplateRef } from '@angular/core';

@Component({
  selector: 'vmb-tab',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '',
})
export class TabComponent {
  id = input.required<string>();
  label = input.required<string | TemplateRef<unknown>>();
}
