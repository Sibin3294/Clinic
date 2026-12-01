import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { concatMap, from } from 'rxjs';
import { Doctor } from '../../../core/clinic.models';
import { confirmDelete, notifyError, notifySuccess } from '../../../core/confirm-dialog';
import { ContentService } from '../../../core/content.service';
import { DOCTOR_PLACEHOLDER } from '../../../core/doctor-placeholder';
import { mediaUrl } from '../../../core/api.config';
import { MAX_DOCTOR_PHOTOS, doctorPhotos, doctorPrimaryPhoto } from '../../../core/doctor-photos';
import { MediaUrlPipe } from '../../../core/media-url.pipe';
import { TPipe } from '../../../core/t.pipe';
import { ImageLightboxService } from '../../../shared/image-lightbox.service';
import { LightboxDirective } from '../../../shared/lightbox.directive';
import { AdminIconBtn } from '../shared/admin-icon-btn';
import { AdminImageGallery } from '../shared/admin-image-gallery';
import { UploadProgress } from '../shared/upload-progress';

@Component({
  selector: 'app-doctors-admin',
  imports: [
    ReactiveFormsModule,
    MediaUrlPipe,
    TPipe,
    UploadProgress,
    AdminIconBtn,
    LightboxDirective,
    AdminImageGallery,
  ],
  templateUrl: './doctors-admin.html',
  styleUrl: '../admin.scss',
})
export class DoctorsAdmin {
  private readonly content = inject(ContentService);
  private readonly fb = inject(FormBuilder);
  private readonly lightbox = inject(ImageLightboxService);
  readonly doctorPlaceholder = DOCTOR_PLACEHOLDER;
  readonly maxPhotos = MAX_DOCTOR_PHOTOS;
  readonly doctorPhotos = doctorPhotos;
  readonly doctorPrimaryPhoto = doctorPrimaryPhoto;

  readonly items = signal<Doctor[]>([]);
  readonly selected = signal<Doctor | null>(null);
  readonly formOpen = signal(false);
  readonly editingId = signal<string | null>(null);
  readonly formError = signal('');
  readonly photos = signal<string[]>([]);
  readonly uploading = signal(false);
  readonly uploadPercent = signal(0);
  readonly uploadPhase = signal<'upload' | 'processing'>('upload');
  readonly uploadLabel = signal('');
  readonly tones = ['pine', 'copper', 'gold', 'clay', 'ink', 'sage'] as const;

  readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    specialty: ['', Validators.required],
    credentials: ['', Validators.required],
    years: [0, Validators.required],
    bio: ['', Validators.required],
    days: ['', Validators.required],
    hours: [''],
    appointmentPhone: [''],
    appointmentPhoneHref: [''],
    focus: [''],
    initials: ['', Validators.required],
    tone: ['pine' as Doctor['tone'], Validators.required],
    order: [0],
    active: [true],
  });

  constructor() {
    this.reload();
  }

  reload(): void {
    this.content.listDoctorsAdmin().subscribe({
      next: (items) => {
        this.items.set(items);
        const current = this.selected();
        if (current) {
          const refreshed =
            items.find((item) => (item._id || item.id) === (current._id || current.id)) || null;
          this.selected.set(refreshed);
        }
      },
      error: () => notifyError('Could not load doctors'),
    });
  }

  openDetails(item: Doctor): void {
    this.selected.set(item);
  }

  closeDetails(): void {
    this.selected.set(null);
  }

  openGallery(startIndex = 0): void {
    const urls = doctorPhotos(this.selected()).map((src) => mediaUrl(src));
    this.lightbox.openGallery(urls, startIndex);
  }

  photosRemaining(): number {
    return Math.max(0, this.maxPhotos - this.photos().length);
  }

  startCreate(): void {
    this.editingId.set(null);
    this.formError.set('');
    this.photos.set([]);
    this.form.reset({
      name: '',
      specialty: '',
      credentials: '',
      years: 0,
      bio: '',
      days: '',
      hours: '',
      appointmentPhone: '',
      appointmentPhoneHref: '',
      focus: '',
      initials: '',
      tone: 'pine',
      order: this.items().length,
      active: true,
    });
    this.formOpen.set(true);
  }

  startEdit(item: Doctor): void {
    this.editingId.set(item._id || item.id);
    this.formError.set('');
    this.photos.set(doctorPhotos(item));
    this.form.reset({
      name: item.name,
      specialty: item.specialty,
      credentials: item.credentials,
      years: item.years,
      bio: item.bio,
      days: item.days,
      hours: item.hours || '',
      appointmentPhone: item.appointmentPhone || '',
      appointmentPhoneHref: item.appointmentPhoneHref || '',
      focus: item.focus.join(', '),
      initials: item.initials,
      tone: item.tone,
      order: item.order ?? 0,
      active: item.active ?? true,
    });
    this.formOpen.set(true);
  }

  closeForm(): void {
    this.formOpen.set(false);
    this.editingId.set(null);
    this.formError.set('');
    this.uploadLabel.set('');
  }

  onPhotosSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const picked = Array.from(input.files || []);
    if (!picked.length) {
      return;
    }

    const remaining = this.photosRemaining();
    if (remaining <= 0) {
      notifyError(`Maximum ${this.maxPhotos} photos allowed`);
      input.value = '';
      return;
    }

    const files = picked.slice(0, remaining);
    if (picked.length > remaining) {
      notifyError(`Only ${remaining} more photo${remaining === 1 ? '' : 's'} can be added`);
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
          this.photos.update((list) => [...list, event.url].slice(0, this.maxPhotos));
          completed += 1;
          this.uploadPercent.set(100);
          if (completed >= files.length) {
            this.uploading.set(false);
            this.uploadLabel.set('');
            input.value = '';
            notifySuccess(files.length === 1 ? 'Photo uploaded' : `${files.length} photos uploaded`);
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

  removePhoto(index: number): void {
    this.photos.update((list) => list.filter((_, i) => i !== index));
  }

  setPrimaryPhoto(index: number): void {
    this.photos.update((list) => {
      if (index <= 0 || index >= list.length) {
        return list;
      }
      const next = [...list];
      const [selected] = next.splice(index, 1);
      next.unshift(selected);
      return next;
    });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      notifyError('Please fill in the required fields');
      return;
    }
    const raw = this.form.getRawValue();
    const photos = this.photos().filter(Boolean).slice(0, this.maxPhotos);
    const phone = raw.appointmentPhone.trim();
    const phoneHref =
      raw.appointmentPhoneHref.trim() ||
      (phone ? `tel:${phone.replace(/[^\d+]/g, '')}` : '');
    const body = {
      ...raw,
      hours: raw.hours.trim(),
      appointmentPhone: phone,
      appointmentPhoneHref: phoneHref,
      photos,
      photo: photos[0] || '',
      focus: raw.focus
        .split(',')
        .map((part) => part.trim())
        .filter(Boolean),
    };
    const id = this.editingId();
    const req = id ? this.content.updateDoctor(id, body) : this.content.createDoctor(body);
    req.subscribe({
      next: () => {
        notifySuccess(id ? 'Doctor updated' : 'Doctor created');
        this.closeForm();
        this.reload();
      },
      error: (err) => {
        const msg = err?.error?.message || 'Save failed';
        this.formError.set(msg);
        notifyError(msg);
      },
    });
  }

  async remove(item: Doctor): Promise<void> {
    const ok = await confirmDelete(`Delete ${item.name}?`, 'Delete doctor?');
    if (!ok) return;
    this.content.deleteDoctor(item._id || item.id).subscribe({
      next: () => {
        notifySuccess('Doctor deleted');
        if ((this.selected()?._id || this.selected()?.id) === (item._id || item.id)) {
          this.closeDetails();
        }
        this.reload();
      },
      error: () => notifyError('Delete failed'),
    });
  }
}
