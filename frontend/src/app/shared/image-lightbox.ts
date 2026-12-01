import { Component, DestroyRef, HostListener, effect, inject } from '@angular/core';
import { ImageLightboxService } from './image-lightbox.service';

@Component({
  selector: 'app-image-lightbox',
  template: `
    @if (lightbox.active(); as image) {
      <div
        class="image-lightbox"
        role="dialog"
        aria-modal="true"
        [attr.aria-label]="image.alt || 'Image preview'"
        (click)="lightbox.close()"
      >
        <button type="button" class="image-lightbox-close" (click)="lightbox.close()" aria-label="Close">
          ×
        </button>

        @if (lightbox.hasMultiple()) {
          <p class="image-lightbox-counter" aria-live="polite">
            {{ lightbox.index() + 1 }} / {{ lightbox.total() }}
          </p>
          <button
            type="button"
            class="image-lightbox-nav is-prev"
            (click)="onPrev($event)"
            aria-label="Previous image"
          >
            ‹
          </button>
          <button
            type="button"
            class="image-lightbox-nav is-next"
            (click)="onNext($event)"
            aria-label="Next image"
          >
            ›
          </button>
        }

        <img [src]="image.src" [alt]="image.alt || ''" (click)="$event.stopPropagation()" />
      </div>
    }
  `,
  styles: `
    .image-lightbox {
      position: fixed;
      inset: 0;
      z-index: 10000;
      display: grid;
      place-items: center;
      padding: 1.25rem;
      background: rgba(6, 16, 14, 0.92);
      cursor: zoom-out;
      animation: lightbox-fade 0.18s ease;
    }

    .image-lightbox img {
      max-width: min(92vw, 1100px);
      max-height: 86vh;
      width: auto;
      height: auto;
      object-fit: contain;
      border-radius: 12px;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
      cursor: default;
      animation: lightbox-zoom 0.2s ease;
    }

    .image-lightbox-close,
    .image-lightbox-nav {
      position: absolute;
      border: 0;
      border-radius: 999px;
      background: rgba(247, 241, 230, 0.14);
      color: #f7f1e6;
      cursor: pointer;
      line-height: 1;
    }

    .image-lightbox-close {
      top: 1rem;
      right: 1rem;
      width: 2.75rem;
      height: 2.75rem;
      font-size: 1.75rem;
    }

    .image-lightbox-nav {
      top: 50%;
      transform: translateY(-50%);
      width: 3rem;
      height: 3rem;
      font-size: 1.85rem;
    }

    .image-lightbox-nav.is-prev {
      left: 1rem;
    }

    .image-lightbox-nav.is-next {
      right: 1rem;
    }

    .image-lightbox-close:hover,
    .image-lightbox-nav:hover {
      background: rgba(247, 241, 230, 0.24);
    }

    .image-lightbox-counter {
      position: absolute;
      top: 1.15rem;
      left: 50%;
      transform: translateX(-50%);
      margin: 0;
      padding: 0.35rem 0.75rem;
      border-radius: 999px;
      background: rgba(247, 241, 230, 0.14);
      color: #f7f1e6;
      font-size: 0.9rem;
      font-variant-numeric: tabular-nums;
    }

    @keyframes lightbox-fade {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
    }

    @keyframes lightbox-zoom {
      from {
        opacity: 0.6;
        transform: scale(0.96);
      }
      to {
        opacity: 1;
        transform: scale(1);
      }
    }

    @media (max-width: 700px) {
      .image-lightbox-nav.is-prev {
        left: 0.4rem;
      }

      .image-lightbox-nav.is-next {
        right: 0.4rem;
      }

      .image-lightbox img {
        max-height: 78vh;
      }
    }
  `,
})
export class ImageLightbox {
  readonly lightbox = inject(ImageLightboxService);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    effect(() => {
      const open = !!this.lightbox.active();
      if (typeof document === 'undefined') {
        return;
      }
      document.body.style.overflow = open ? 'hidden' : '';
    });

    this.destroyRef.onDestroy(() => {
      if (typeof document !== 'undefined') {
        document.body.style.overflow = '';
      }
    });
  }

  onPrev(event: MouseEvent): void {
    event.stopPropagation();
    this.lightbox.prev();
  }

  onNext(event: MouseEvent): void {
    event.stopPropagation();
    this.lightbox.next();
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.lightbox.close();
  }

  @HostListener('document:keydown.arrowleft')
  onArrowLeft(): void {
    this.lightbox.prev();
  }

  @HostListener('document:keydown.arrowright')
  onArrowRight(): void {
    this.lightbox.next();
  }
}
