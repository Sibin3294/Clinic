import { Component, computed, input, output } from '@angular/core';
import { MediaUrlPipe } from '../../../core/media-url.pipe';

@Component({
  selector: 'app-admin-image-gallery',
  imports: [MediaUrlPipe],
  template: `
    <div class="admin-gallery">
      @if (images().length) {
        <button
          type="button"
          class="admin-gallery-hero"
          (click)="open.emit(0)"
          [attr.aria-label]="heroLabel()"
        >
          <img [src]="images()[0] | mediaUrl" [alt]="alt()" />
          <span class="admin-gallery-veil" aria-hidden="true"></span>
          <span class="admin-gallery-pill">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M4 7.5h3.2l1.1-1.8h7.4L16.8 7.5H20v11H4V7.5z"
                fill="none"
                stroke="currentColor"
                stroke-width="1.7"
                stroke-linejoin="round"
              />
              <circle cx="12" cy="13" r="3.1" fill="none" stroke="currentColor" stroke-width="1.7" />
            </svg>
            @if (images().length > 1) {
              {{ images().length }} photos · Gallery
            } @else {
              View image
            }
          </span>
        </button>

        @if (images().length > 1) {
          <div class="admin-gallery-thumbs" role="list">
            @for (src of images(); track src; let i = $index) {
              <button
                type="button"
                class="admin-gallery-thumb"
                role="listitem"
                [class.is-cover]="i === 0"
                [attr.aria-label]="'Open image ' + (i + 1)"
                (click)="open.emit(i)"
              >
                <img [src]="src | mediaUrl" [alt]="alt() + ' ' + (i + 1)" />
              </button>
            }
          </div>
        }
      } @else {
        <div class="admin-gallery-empty">No images yet</div>
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
    }

    .admin-gallery {
      display: grid;
      gap: 0.7rem;
    }

    .admin-gallery-hero {
      position: relative;
      display: block;
      width: 100%;
      padding: 0;
      border: 0;
      border-radius: 18px;
      overflow: hidden;
      cursor: zoom-in;
      background: #efe9de;
      isolation: isolate;
      aspect-ratio: 4 / 3;
      box-shadow: 0 14px 28px rgba(18, 53, 47, 0.08);
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }

    .admin-gallery-hero:hover {
      transform: translateY(-2px);
      box-shadow: 0 18px 34px rgba(18, 53, 47, 0.12);
    }

    .admin-gallery-hero img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      transition: transform 0.35s ease;
    }

    .admin-gallery-hero:hover img {
      transform: scale(1.03);
    }

    .admin-gallery-veil {
      position: absolute;
      inset: 0;
      background: linear-gradient(
        180deg,
        transparent 42%,
        rgba(8, 24, 20, 0.55) 100%
      );
      pointer-events: none;
    }

    .admin-gallery-pill {
      position: absolute;
      left: 0.75rem;
      bottom: 0.75rem;
      z-index: 1;
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.42rem 0.72rem;
      border-radius: 999px;
      background: rgba(255, 253, 248, 0.92);
      color: var(--pine, #12352f);
      font-size: 0.78rem;
      font-weight: 620;
      letter-spacing: 0.01em;
      backdrop-filter: blur(8px);
      box-shadow: 0 8px 18px rgba(8, 24, 20, 0.16);
    }

    .admin-gallery-pill svg {
      width: 0.95rem;
      height: 0.95rem;
      display: block;
    }

    .admin-gallery-thumbs {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(3.35rem, 1fr));
      gap: 0.45rem;
    }

    .admin-gallery-thumb {
      position: relative;
      aspect-ratio: 1;
      padding: 0;
      border: 1px solid color-mix(in srgb, var(--line, #e4dccf) 80%, transparent);
      border-radius: 12px;
      overflow: hidden;
      background: #efe9de;
      cursor: zoom-in;
      transition: transform 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;
    }

    .admin-gallery-thumb:hover,
    .admin-gallery-thumb.is-cover {
      transform: translateY(-1px);
      border-color: color-mix(in srgb, var(--pine, #12352f) 35%, var(--line, #e4dccf));
      box-shadow: 0 0 0 1px color-mix(in srgb, var(--pine, #12352f) 18%, transparent);
    }

    .admin-gallery-thumb img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .admin-gallery-empty {
      display: grid;
      place-items: center;
      aspect-ratio: 4 / 3;
      border-radius: 18px;
      border: 1px dashed var(--line, #e4dccf);
      background: color-mix(in srgb, var(--pine, #12352f) 4%, #fff);
      color: var(--ink-soft, #5f6b66);
      font-size: 0.9rem;
    }
  `,
})
export class AdminImageGallery {
  readonly images = input<string[]>([]);
  readonly alt = input('Gallery image');
  readonly open = output<number>();

  readonly heroLabel = computed(() =>
    this.images().length > 1
      ? `Open gallery, ${this.images().length} photos`
      : 'View image',
  );
}
