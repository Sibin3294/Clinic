import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { API_BASE } from '../../../core/api.config';
import { ClinicProfile } from '../../../core/clinic.models';
import { notifyError, notifySuccess } from '../../../core/confirm-dialog';
import { ContentService } from '../../../core/content.service';
import { TPipe } from '../../../core/t.pipe';
import { AdminIconBtn } from '../shared/admin-icon-btn';

@Component({
  selector: 'app-clinic-admin',
  imports: [ReactiveFormsModule, TPipe, AdminIconBtn],
  templateUrl: './clinic-admin.html',
  styleUrl: '../admin.scss',
})
export class ClinicAdmin {
  private readonly content = inject(ContentService);
  private readonly http = inject(HttpClient);
  private readonly fb = inject(FormBuilder);

  readonly loading = signal(true);
  readonly profile = signal<ClinicProfile | null>(null);
  readonly detailOpen = signal(false);
  readonly formOpen = signal(false);
  readonly formError = signal('');

  readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    city: ['', Validators.required],
    tagline: ['', Validators.required],
    lede: ['', Validators.required],
    announcement: ['', Validators.required],
    phoneDisplay: ['', Validators.required],
    phoneHref: ['', Validators.required],
    whatsappDisplay: [''],
    whatsappHref: [''],
    email: ['', [Validators.required, Validators.email]],
    mapUrl: [''],
    facebookUrl: [''],
    instagramUrl: [''],
    addressLines: [''],
    hours: [''],
    notes: [''],
    departments: [''],
  });

  constructor() {
    this.reload();
  }

  reload(): void {
    this.loading.set(true);
    this.http.get<ClinicProfile>(`${API_BASE}/clinic`).subscribe({
      next: (clinic) => {
        this.profile.set(clinic);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        notifyError('Could not load clinic profile');
      },
    });
  }

  openDetails(): void {
    if (!this.profile()) return;
    this.detailOpen.set(true);
  }

  closeDetails(): void {
    this.detailOpen.set(false);
  }

  startEdit(): void {
    const clinic = this.profile();
    if (!clinic) return;
    this.formError.set('');
    this.form.reset({
      name: clinic.name,
      city: clinic.city,
      tagline: clinic.tagline,
      lede: clinic.lede,
      announcement: clinic.announcement,
      phoneDisplay: clinic.phoneDisplay,
      phoneHref: clinic.phoneHref,
      whatsappDisplay: clinic.whatsappDisplay || '',
      whatsappHref: clinic.whatsappHref || '',
      email: clinic.email,
      mapUrl: clinic.mapUrl || '',
      facebookUrl: clinic.facebookUrl || '',
      instagramUrl: clinic.instagramUrl || '',
      addressLines: (clinic.addressLines || []).join('\n'),
      notes: (clinic.notes || []).join('\n'),
      departments: (clinic.departments || []).join('\n'),
      hours: (clinic.hours || []).map((h) => `${h.days}|${h.time}`).join('\n'),
    });
    this.formOpen.set(true);
  }

  closeForm(): void {
    this.formOpen.set(false);
    this.formError.set('');
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      notifyError('Please fill in the required fields');
      return;
    }
    const raw = this.form.getRawValue();
    const body = {
      name: raw.name,
      city: raw.city,
      tagline: raw.tagline,
      lede: raw.lede,
      announcement: raw.announcement,
      phoneDisplay: raw.phoneDisplay,
      phoneHref: raw.phoneHref,
      whatsappDisplay: raw.whatsappDisplay.trim(),
      whatsappHref: raw.whatsappHref.trim(),
      email: raw.email,
      mapUrl: raw.mapUrl.trim(),
      facebookUrl: raw.facebookUrl.trim(),
      instagramUrl: raw.instagramUrl.trim(),
      addressLines: splitLines(raw.addressLines),
      notes: splitLines(raw.notes),
      departments: splitLines(raw.departments),
      hours: splitLines(raw.hours).map((line) => {
        const [days, ...rest] = line.split('|');
        return { days: days.trim(), time: rest.join('|').trim() || '' };
      }),
    };

    this.content.updateClinic(body).subscribe({
      next: (clinic) => {
        this.profile.set(clinic);
        this.closeForm();
        this.detailOpen.set(true);
        notifySuccess('Clinic profile saved');
      },
      error: (err) => {
        const msg = err?.error?.message || 'Save failed';
        this.formError.set(msg);
        notifyError(msg);
      },
    });
  }
}

function splitLines(value: string): string[] {
  return value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}
