import { Injectable } from '@angular/core';
import { SafeHtml } from '@angular/platform-browser';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SvgIconService {
  public svgIconMap = new Map<string, Observable<SafeHtml>>();
}