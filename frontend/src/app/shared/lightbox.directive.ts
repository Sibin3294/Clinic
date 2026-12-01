import { Directive, HostListener, inject, input } from '@angular/core';
import { ImageLightboxService } from './image-lightbox.service';

@Directive({
  selector: 'img[appLightbox]',
  host: {
    class: 'lightbox-trigger',
    role: 'button',
    tabindex: '0',
  },
})
export class LightboxDirective {
  private readonly lightbox = inject(ImageLightboxService);

  /** Optional override; defaults to the image element's current src. */
  readonly lightboxSrc = input('', { alias: 'appLightbox' });
  readonly lightboxAlt = input('');

  @HostListener('click', ['$event'])
  onClick(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.open(event.currentTarget as HTMLImageElement);
  }

  @HostListener('keydown.enter', ['$event'])
  @HostListener('keydown.space', ['$event'])
  onKey(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.open(event.currentTarget as HTMLImageElement);
  }

  private open(img: HTMLImageElement): void {
    const src = this.lightboxSrc() || img.currentSrc || img.src;
    const alt = this.lightboxAlt() || img.alt || '';
    this.lightbox.open(src, alt);
  }
}
