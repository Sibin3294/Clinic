import { Injectable, computed, signal } from '@angular/core';

export interface LightboxImage {
  src: string;
  alt?: string;
}

export interface LightboxGallery {
  items: LightboxImage[];
  index: number;
}

@Injectable({ providedIn: 'root' })
export class ImageLightboxService {
  private readonly gallery = signal<LightboxGallery | null>(null);

  readonly active = computed(() => {
    const state = this.gallery();
    if (!state || !state.items.length) {
      return null;
    }
    const index = Math.min(Math.max(state.index, 0), state.items.length - 1);
    return state.items[index];
  });

  readonly index = computed(() => this.gallery()?.index ?? 0);
  readonly total = computed(() => this.gallery()?.items.length ?? 0);
  readonly hasMultiple = computed(() => this.total() > 1);

  open(src: string, alt = ''): void {
    const trimmed = src.trim();
    if (!trimmed) {
      return;
    }
    this.gallery.set({ items: [{ src: trimmed, alt }], index: 0 });
  }

  openGallery(images: Array<string | LightboxImage>, startIndex = 0): void {
    const items = images
      .map((item) =>
        typeof item === 'string'
          ? { src: item.trim(), alt: '' }
          : { src: (item.src || '').trim(), alt: item.alt || '' },
      )
      .filter((item) => !!item.src);

    if (!items.length) {
      return;
    }

    const index = Math.min(Math.max(startIndex, 0), items.length - 1);
    this.gallery.set({ items, index });
  }

  next(): void {
    const state = this.gallery();
    if (!state || state.items.length < 2) {
      return;
    }
    this.gallery.set({
      ...state,
      index: (state.index + 1) % state.items.length,
    });
  }

  prev(): void {
    const state = this.gallery();
    if (!state || state.items.length < 2) {
      return;
    }
    this.gallery.set({
      ...state,
      index: (state.index - 1 + state.items.length) % state.items.length,
    });
  }

  close(): void {
    this.gallery.set(null);
  }
}
