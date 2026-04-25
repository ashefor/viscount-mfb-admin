import { Component, input } from '@angular/core';

@Component({
  selector: 'vmb-auth-pill-info',
  imports: [],
  templateUrl: './auth-pill-info.html',
  styleUrl: './auth-pill-info.css',
})
export class AuthPillInfo {
  text = input.required<string>();
}
