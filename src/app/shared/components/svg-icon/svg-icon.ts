import { HttpClient, HttpBackend } from '@angular/common/http';
import { Component, input, OnChanges, SimpleChanges, signal } from '@angular/core';
import { SafeHtml, DomSanitizer } from '@angular/platform-browser';
import { map, shareReplay, take } from 'rxjs';
import { SvgIconService } from './svg-icon-service';

@Component({
  selector: 'vmb-svg-icon',
  standalone: true,
  styleUrl: './svg-icon.scss',
  templateUrl: './svg-icon.html',
})
export class SvgIcon implements OnChanges {
  iconName = input.required<string>({ alias: 'name' });
  // svgIcon = signal<SafeHtml>;
  svgIcon = signal<SafeHtml>('');

  private httpClient: HttpClient;

  constructor(
    httpBackend: HttpBackend,
    private sanitizer: DomSanitizer,
    private svgIconService: SvgIconService
  ) {
    this.httpClient = new HttpClient(httpBackend);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['iconName']) {
      this.loadSvg();
    }
  }

  private loadSvg() {
    const name = this.iconName();

    if (!name) {
      this.svgIcon.set('');
      return;
    }

    const svgPath = `./icons/${name}.svg`;

    if (!this.svgIconService.svgIconMap.has(svgPath)) {
      const svg$ = this.httpClient.get(svgPath, { responseType: 'text' }).pipe(
        map(svg => this.sanitizer.bypassSecurityTrustHtml(svg)),
        shareReplay(1)
      );

      this.svgIconService.svgIconMap.set(svgPath, svg$);
    }

    const cachedSvg$ = this.svgIconService.svgIconMap.get(svgPath)!;

    cachedSvg$
      .pipe(take(1))
      .subscribe(svg => this.svgIcon.set(svg));;
  }
}