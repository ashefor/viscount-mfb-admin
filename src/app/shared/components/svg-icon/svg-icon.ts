import { HttpClient, HttpBackend } from '@angular/common/http';
import { Component, effect, input, OnInit, signal } from '@angular/core';
import { SafeHtml, DomSanitizer } from '@angular/platform-browser';
import { map, shareReplay } from 'rxjs';
import { SvgIconService } from './svg-icon-service';

@Component({
  selector: 'vmb-svg-icon',
  imports: [],
  templateUrl: './svg-icon.html',
  styleUrl: './svg-icon.css',
})
export class SvgIcon implements OnInit {
  iconName = input.required<string>({ 'alias': 'name' });
  svgIcon = signal<SafeHtml>('');
  httpClient: HttpClient;

  constructor(httpBackend: HttpBackend, private sanitizer: DomSanitizer, private svgIconService: SvgIconService) {
    this.httpClient = new HttpClient(httpBackend);

    effect(() => {
      if (this.iconName()) {
        this.loadSvg();
      }
    });
  }

  ngOnInit(): void {
    // this.loadSvg();
  }

  loadSvg() {
    if (!this.iconName()) {
      this.svgIcon.set('');
      return;
    }

    const svgPath = `./icons/${this.iconName()}.svg`;

    if (!this.svgIconService.svgIconMap.has(svgPath)) {
      const svg$ = this.httpClient.get(svgPath, { responseType: 'text' }).pipe(
        map((svg) => this.sanitizer.bypassSecurityTrustHtml(svg)),
        shareReplay(1),
      );
      this.svgIconService.svgIconMap.set(svgPath, svg$);
    }
    const cachedSvg$ = this.svgIconService.svgIconMap.get(svgPath);

    cachedSvg$?.subscribe({

      next: (svg) => {
        this.svgIcon.set(svg);
      },
      error: (error) => {
        this.svgIcon.set('');
      },
    }
    );
  }
}
