import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { mediaUrl } from '../../core/api.config';
import { ContentService } from '../../core/content.service';
import { serviceImages, servicePrimaryImage } from '../../core/service-media';
import { MediaUrlPipe } from '../../core/media-url.pipe';
import { TPipe } from '../../core/t.pipe';
import { ImageLightboxService } from '../../shared/image-lightbox.service';
import { LightboxDirective } from '../../shared/lightbox.directive';
import { ScrollReveal } from '../../shared/scroll-reveal.directive';

@Component({
  selector: 'app-laboratory',
  imports: [RouterLink, ScrollReveal, TPipe, MediaUrlPipe, LightboxDirective],
  templateUrl: './laboratory.html',
  styleUrl: './laboratory.scss',
})
export class Laboratory {
  private readonly content = inject(ContentService);
  private readonly lightbox = inject(ImageLightboxService);

  readonly laboratory = this.content.laboratory;
  readonly images = computed(() => serviceImages(this.laboratory()));
  readonly primaryImage = computed(() => servicePrimaryImage(this.laboratory()));
  readonly highlights = ['lab.h1', 'lab.h2', 'lab.h3', 'lab.h4', 'lab.h5'] as const;

  openImage(startIndex = 0): void {
    this.lightbox.openGallery(
      this.images().map((src) => mediaUrl(src)),
      startIndex,
    );
  }
}
