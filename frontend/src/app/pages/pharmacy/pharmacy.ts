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
  selector: 'app-pharmacy',
  imports: [RouterLink, ScrollReveal, TPipe, MediaUrlPipe, LightboxDirective],
  templateUrl: './pharmacy.html',
  styleUrl: '../laboratory/laboratory.scss',
})
export class Pharmacy {
  private readonly content = inject(ContentService);
  private readonly lightbox = inject(ImageLightboxService);

  readonly pharmacy = this.content.pharmacy;
  readonly images = computed(() => serviceImages(this.pharmacy()));
  readonly primaryImage = computed(() => servicePrimaryImage(this.pharmacy()));
  readonly highlights = ['pharmacy.h1', 'pharmacy.h2', 'pharmacy.h3', 'pharmacy.h4'] as const;

  openImage(startIndex = 0): void {
    this.lightbox.openGallery(
      this.images().map((src) => mediaUrl(src)),
      startIndex,
    );
  }
}
