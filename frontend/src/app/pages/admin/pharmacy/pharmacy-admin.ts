import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { concatMap, from } from 'rxjs';
import { ClinicService } from '../../../core/clinic.models';
import { confirmDelete, notifyError, notifySuccess } from '../../../core/confirm-dialog';
import { ContentService } from '../../../core/content.service';
import { mediaUrl } from '../../../core/api.config';
import { MAX_SERVICE_IMAGES, serviceImages, servicePrimaryImage } from '../../../core/service-media';
import { MediaUrlPipe } from '../../../core/media-url.pipe';
import { ImageLightboxService } from '../../../shared/image-lightbox.service';
import { LightboxDirective } from '../../../shared/lightbox.directive';
import { AdminIconBtn } from '../shared/admin-icon-btn';
import { AdminImageGallery } from '../shared/admin-image-gallery';
import { UploadProgress } from '../shared/upload-progress';

@Component({
  selector: 'app-pharmacy-admin',
  imports: [
    ReactiveFormsModule,
    MediaUrlPipe,
    UploadProgress,
    AdminIconBtn,
    LightboxDirective,
    AdminImageGallery,
  ],
  templateUrl: './pharmacy-admin.html',
  styleUrl: '../admin.scss',
})
export class PharmacyAdmin {
  private readonly content = inject(ContentService);
  private readonly fb = inject(FormBuilder);
  private readonly lightbox = inject(ImageLightboxService);

  readonly maxImages = MAX_SERVICE_IMAGES;
  readonly serviceImages = serviceImages;
  readonly servicePrimaryImage = servicePrimaryImage;

  readonly loading = signal(true);
  readonly item = signal<ClinicService | null>(null);
  readonly detailOpen = signal(false);
  readonly formOpen = signal(false);
  readonly formError = signal('');
  readonly images = signal<string[]>([]);
  readonly uploading = signal(false);
  readonly uploadPercent = signal(0);
  readonly uploadPhase = signal<'upload' | 'processing'>('upload');
  readonly uploadLabel = signal('');

  readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    department: ['', Validators.required],
    summary: ['', Validators.required],
    includes: [''],
    suitedFor: ['', Validators.required],
    duration: ['', Validators.required],
  });

  constructor() {
    this.reload();
  }

  reload(): void {
    this.loading.set(true);
    this.content.listServicesAdmin().subscribe({
      next: (items) => {
        this.item.set(items.find((service) => (service.slug || service.id) === 'pharmacy') || null);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        notifyError('Could not load pharmacy content');
      },
    });
  }

  imagesRemaining(): number {
    return Math.max(0, this.maxImages - this.images().length);
  }

  openDetails(): void {
    if (!this.item()) return;
    this.detailOpen.set(true);
  }

  closeDetails(): void {
    this.detailOpen.set(false);
  }

  openGallery(startIndex = 0): void {
    const urls = serviceImages(this.item()).map((src) => mediaUrl(src));
    this.lightbox.openGallery(urls, startIndex);
  }

  startEdit(): void {
    const current = this.item();
    if (!current) return;
    this.formError.set('');
    this.images.set(serviceImages(current));
    this.form.reset({
      name: current.name,
      department: current.department,
      summary: current.summary,
      includes: current.includes.join('\n'),
      suitedFor: current.suitedFor,
      duration: current.duration,
    });
    this.formOpen.set(true);
  }

  closeForm(): void {
    this.formOpen.set(false);
    this.formError.set('');
    this.uploadLabel.set('');
  }

  onImagesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const picked = Array.from(input.files || []);
    if (!picked.length) return;

    const remaining = this.imagesRemaining();
    if (remaining <= 0) {
      notifyError(`Maximum ${this.maxImages} images allowed`);
      input.value = '';
      return;
    }

    const files = picked.slice(0, remaining);
    if (picked.length > remaining) {
      notifyError(`Only ${remaining} more image${remaining === 1 ? '' : 's'} can be added`);
    }

    this.uploading.set(true);
    this.uploadPercent.set(0);
    this.uploadPhase.set('upload');
    this.formError.set('');
    this.uploadLabel.set(`Uploading 1 of ${files.length}`);

    let completed = 0;
    from(files)
      .pipe(
        concatMap((file, index) => {
          this.uploadLabel.set(`Uploading ${index + 1} of ${files.length}`);
          this.uploadPercent.set(0);
          this.uploadPhase.set('upload');
          return this.content.uploadImageWithProgress(file);
        }),
      )
      .subscribe({
        next: (event) => {
          if (event.stage === 'progress') {
            this.uploadPercent.set(event.percent);
            this.uploadPhase.set(event.phase);
            return;
          }
          this.images.update((list) => [...list, event.url].slice(0, this.maxImages));
          completed += 1;
          this.uploadPercent.set(100);
          if (completed >= files.length) {
            this.uploading.set(false);
            this.uploadLabel.set('');
            input.value = '';
            notifySuccess(files.length === 1 ? 'Image uploaded' : `${files.length} images uploaded`);
          }
        },
        error: (err) => {
          this.uploading.set(false);
          this.uploadPercent.set(0);
          this.uploadPhase.set('upload');
          this.uploadLabel.set('');
          const msg = err?.error?.message || 'Upload failed';
          this.formError.set(msg);
          notifyError(msg);
          input.value = '';
        },
      });
  }

  removeImage(index: number): void {
    this.images.update((list) => list.filter((_, i) => i !== index));
  }

  setPrimaryImage(index: number): void {
    this.images.update((list) => {
      if (index <= 0 || index >= list.length) return list;
      const next = [...list];
      const [selected] = next.splice(index, 1);
      next.unshift(selected);
      return next;
    });
  }

  save(): void {
    const current = this.item();
    if (!current) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      notifyError('Please fill in the required fields');
      return;
    }
    const raw = this.form.getRawValue();
    const images = this.images().filter(Boolean).slice(0, this.maxImages);
    const body = {
      name: raw.name,
      department: raw.department,
      summary: raw.summary,
      includes: raw.includes
        .split('\n')
        .map((part) => part.trim())
        .filter(Boolean),
      suitedFor: raw.suitedFor,
      duration: raw.duration,
      images,
      image: images[0] || '',
      active: false,
      slug: 'pharmacy',
    };
    this.content.updateService(current._id || current.id, body).subscribe({
      next: (saved) => {
        this.item.set(saved);
        this.closeForm();
        notifySuccess('Pharmacy content saved');
      },
      error: (err) => {
        const msg = err?.error?.message || 'Save failed';
        this.formError.set(msg);
        notifyError(msg);
      },
    });
  }

  async remove(): Promise<void> {
    const current = this.item();
    if (!current) return;
    const ok = await confirmDelete(`Delete ${current.name}?`, 'Delete pharmacy content?');
    if (!ok) return;
    this.content.deleteService(current._id || current.id).subscribe({
      next: () => {
        this.item.set(null);
        this.detailOpen.set(false);
        notifySuccess('Pharmacy content deleted');
      },
      error: () => notifyError('Delete failed'),
    });
  }
}
