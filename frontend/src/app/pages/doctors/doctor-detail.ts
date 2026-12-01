import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { ContentService } from '../../core/content.service';
import { DOCTOR_PLACEHOLDER } from '../../core/doctor-placeholder';
import { doctorPhotos, doctorPrimaryPhoto } from '../../core/doctor-photos';
import { MediaUrlPipe } from '../../core/media-url.pipe';
import { TPipe } from '../../core/t.pipe';
import { ImageLightboxService } from '../../shared/image-lightbox.service';
import { LightboxDirective } from '../../shared/lightbox.directive';
import { mediaUrl } from '../../core/api.config';

@Component({
  selector: 'app-doctor-detail',
  imports: [RouterLink, MediaUrlPipe, TPipe, LightboxDirective],
  templateUrl: './doctor-detail.html',
  styleUrl: './doctor-detail.scss',
})
export class DoctorDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly content = inject(ContentService);
  private readonly lightbox = inject(ImageLightboxService);

  private readonly slug = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('slug') || '')),
    { initialValue: '' },
  );

  readonly doctor = computed(() => {
    const key = this.slug();
    if (!key) {
      return null;
    }
    return (
      this.content.doctors().find((item) => item.id === key || item.slug === key) || null
    );
  });

  readonly doctorPlaceholder = DOCTOR_PLACEHOLDER;
  readonly ready = this.content.doctorsReady;
  readonly doctorPhotos = doctorPhotos;
  readonly doctorPrimaryPhoto = doctorPrimaryPhoto;

  openPhoto(startIndex = 0): void {
    const doctor = this.doctor();
    this.lightbox.openGallery(
      doctorPhotos(doctor).map((src) => mediaUrl(src)),
      startIndex,
    );
  }
}
