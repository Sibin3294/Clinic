import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Banner } from '../../../core/clinic.models';
import { confirmDelete, notifyError, notifySuccess } from '../../../core/confirm-dialog';
import { ContentService } from '../../../core/content.service';
import { MediaUrlPipe } from '../../../core/media-url.pipe';
import { TPipe } from '../../../core/t.pipe';
import { LightboxDirective } from '../../../shared/lightbox.directive';
import { AdminIconBtn } from '../shared/admin-icon-btn';
import { UploadProgress } from '../shared/upload-progress';

@Component({
  selector: 'app-banners-admin',
  imports: [ReactiveFormsModule, MediaUrlPipe, TPipe, UploadProgress, AdminIconBtn, LightboxDirective],
  templateUrl: './banners-admin.html',
  styleUrl: '../admin.scss',
})
export class BannersAdmin {
  private readonly content = inject(ContentService);
  private readonly fb = inject(FormBuilder);

  readonly items = signal<Banner[]>([]);
  readonly formOpen = signal(false);
  readonly editingId = signal<string | null>(null);
  readonly formError = signal('');
  readonly uploading = signal(false);
  readonly uploadPercent = signal(0);
  readonly uploadPhase = signal<'upload' | 'processing'>('upload');

  readonly form = this.fb.nonNullable.group({
    src: ['', Validators.required],
    alt: ['', Validators.required],
    label: ['', Validators.required],
    order: [0],
    active: [true],
  });

  constructor() {
    this.reload();
  }

  reload(): void {
    this.content.listBannersAdmin().subscribe({
      next: (items) => this.items.set(items),
      error: () => notifyError('Could not load banners'),
    });
  }

  startCreate(): void {
    this.editingId.set(null);
    this.formError.set('');
    this.form.reset({ src: '', alt: '', label: '', order: this.items().length, active: true });
    this.formOpen.set(true);
  }

  startEdit(item: Banner): void {
    this.editingId.set(item.id);
    this.formError.set('');
    this.form.reset({
      src: item.src,
      alt: item.alt,
      label: item.label,
      order: item.order ?? 0,
      active: item.active ?? true,
    });
    this.formOpen.set(true);
  }

  closeForm(): void {
    this.formOpen.set(false);
    this.editingId.set(null);
    this.formError.set('');
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }

    this.uploading.set(true);
    this.uploadPercent.set(0);
    this.uploadPhase.set('upload');
    this.formError.set('');
    this.content.uploadImageWithProgress(file).subscribe({
      next: (event) => {
        if (event.stage === 'progress') {
          this.uploadPercent.set(event.percent);
          this.uploadPhase.set(event.phase);
          return;
        }
        this.form.patchValue({ src: event.url });
        this.uploadPercent.set(100);
        this.uploading.set(false);
        input.value = '';
        notifySuccess('Image uploaded');
      },
      error: (err) => {
        this.uploading.set(false);
        this.uploadPercent.set(0);
        this.uploadPhase.set('upload');
        const msg = err?.error?.message || 'Upload failed';
        this.formError.set(msg);
        notifyError(msg);
        input.value = '';
      },
    });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      notifyError('Please fill in the required fields');
      return;
    }
    const body = this.form.getRawValue();
    const id = this.editingId();
    const req = id ? this.content.updateBanner(id, body) : this.content.createBanner(body);
    req.subscribe({
      next: () => {
        notifySuccess(id ? 'Banner updated' : 'Banner created');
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

  async remove(item: Banner): Promise<void> {
    const ok = await confirmDelete(`Delete banner “${item.label}”?`, 'Delete banner?');
    if (!ok) return;
    this.content.deleteBanner(item.id).subscribe({
      next: () => {
        notifySuccess('Banner deleted');
        this.reload();
      },
      error: () => notifyError('Delete failed'),
    });
  }
}
