import {
  AfterViewInit,
  Component,
  DestroyRef,
  ElementRef,
  NgZone,
  OnDestroy,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import PhotoSwipeLightbox from 'photoswipe/lightbox';
import Swiper from 'swiper';
import { Autoplay, EffectCoverflow, Navigation } from 'swiper/modules';
import { GALLERY_IMAGES } from '../../core/gallery-images';
import { TPipe } from '../../core/t.pipe';
import { ScrollReveal } from '../../shared/scroll-reveal.directive';

@Component({
  selector: 'app-gallery',
  imports: [ScrollReveal, TPipe],
  templateUrl: './gallery.html',
  styleUrl: './gallery.scss',
})
export class Gallery implements AfterViewInit, OnDestroy {
  private readonly destroyRef = inject(DestroyRef);
  private readonly zone = inject(NgZone);

  readonly slides = GALLERY_IMAGES;
  readonly featured = this.slides.slice(0, Math.min(12, this.slides.length));
  readonly Math = Math;
  readonly featuredIndex = signal(0);
  readonly featuredProgress = computed(() =>
    this.featured.length ? ((this.featuredIndex() + 1) / this.featured.length) * 100 : 0,
  );

  private readonly featuredHost = viewChild<ElementRef<HTMLElement>>('featuredHost');
  private readonly gridHost = viewChild<ElementRef<HTMLElement>>('gridHost');

  private swiper?: Swiper;
  private lightbox?: PhotoSwipeLightbox;

  ngAfterViewInit(): void {
    this.zone.runOutsideAngular(() => {
      this.initSwiper();
      this.initLightbox();
    });

    this.destroyRef.onDestroy(() => this.teardown());
  }

  ngOnDestroy(): void {
    this.teardown();
  }

  openAt(index: number): void {
    if (!this.lightbox || index < 0 || index >= this.slides.length) {
      return;
    }
    this.lightbox.loadAndOpen(index);
  }

  openFeatured(): void {
    this.openAt(this.featuredIndex());
  }

  isTall(index: number): boolean {
    return index % 7 === 0 || index % 11 === 3;
  }

  isWide(index: number): boolean {
    return index % 9 === 2;
  }

  paddedIndex(index: number): string {
    return String(index + 1).padStart(2, '0');
  }

  private initSwiper(): void {
    const el = this.featuredHost()?.nativeElement;
    if (!el || this.featured.length === 0) {
      return;
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.swiper = new Swiper(el, {
      modules: [Navigation, Autoplay, EffectCoverflow],
      effect: 'coverflow',
      grabCursor: true,
      centeredSlides: true,
      slidesPerView: 'auto',
      loop: this.featured.length > 3,
      speed: reduceMotion ? 0 : 720,
      coverflowEffect: {
        rotate: 18,
        stretch: -18,
        depth: 160,
        modifier: 1,
        slideShadows: false,
      },
      autoplay: reduceMotion
        ? false
        : {
            delay: 4200,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
          },
      navigation: {
        nextEl: el.querySelector('.swiper-button-next') as HTMLElement,
        prevEl: el.querySelector('.swiper-button-prev') as HTMLElement,
      },
      breakpoints: {
        0: {
          coverflowEffect: {
            rotate: 10,
            stretch: -8,
            depth: 110,
            modifier: 1,
            slideShadows: false,
          },
        },
        760: {
          coverflowEffect: {
            rotate: 18,
            stretch: -18,
            depth: 160,
            modifier: 1,
            slideShadows: false,
          },
        },
      },
      on: {
        slideChange: (swiper) => {
          this.zone.run(() => this.featuredIndex.set(swiper.realIndex));
        },
      },
    });
  }

  private initLightbox(): void {
    const grid = this.gridHost()?.nativeElement;
    if (!grid) {
      return;
    }

    this.lightbox = new PhotoSwipeLightbox({
      gallery: grid,
      children: 'a',
      pswpModule: () => import('photoswipe'),
      showHideAnimationType: 'zoom',
      bgOpacity: 0.94,
      padding: { top: 28, bottom: 28, left: 18, right: 18 },
      wheelToZoom: true,
      imageClickAction: 'zoom',
      tapAction: 'zoom',
      doubleTapAction: 'zoom',
    });

    this.lightbox.init();
  }

  private teardown(): void {
    this.swiper?.destroy(true, true);
    this.swiper = undefined;
    this.lightbox?.destroy();
    this.lightbox = undefined;
  }
}
