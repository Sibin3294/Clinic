import { HttpClient, HttpEventType } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, filter, map, merge, of, scan, share, takeUntil, tap, timer } from 'rxjs';
import { API_BASE } from './api.config';
import { Banner, ClinicProfile, ClinicService, Doctor, Enquiry, EnquiryDraft } from './clinic.models';
import { localizeBanners, localizeClinic, localizeDoctors, localizeServices } from './i18n/localize';
import { LanguageService } from './language.service';
import { isStandaloneServiceSlug } from './standalone-services';

export type ImageUploadProgress =
  | { stage: 'progress'; percent: number; phase: 'upload' | 'processing' }
  | { stage: 'done'; url: string; filename: string };

const emptyClinic: ClinicProfile = {
  name: 'Mithra Clinic',
  city: '',
  tagline: '',
  lede: '',
  announcement: '',
  phoneDisplay: '',
  phoneHref: '',
  whatsappDisplay: '',
  whatsappHref: '',
  email: '',
  mapUrl: '',
  facebookUrl: '',
  instagramUrl: '',
  addressLines: [],
  hours: [],
  notes: [],
  departments: [],
};

@Injectable({ providedIn: 'root' })
export class ContentService {
  private readonly http = inject(HttpClient);
  private readonly language = inject(LanguageService);

  private readonly clinicRaw = signal<ClinicProfile>(emptyClinic);
  private readonly bannersRaw = signal<Banner[]>([]);
  private readonly doctorsRaw = signal<Doctor[]>([]);
  private readonly servicesRaw = signal<ClinicService[]>([]);
  private readonly laboratoryRaw = signal<ClinicService | null>(null);
  private readonly pharmacyRaw = signal<ClinicService | null>(null);

  readonly clinic = computed(() => localizeClinic(this.clinicRaw(), this.language.lang()));
  readonly banners = computed(() => localizeBanners(this.bannersRaw(), this.language.lang()));
  readonly doctors = computed(() => localizeDoctors(this.doctorsRaw(), this.language.lang()));
  readonly services = computed(() =>
    localizeServices(this.servicesRaw(), this.language.lang()).filter(
      (service) => !isStandaloneServiceSlug(service.slug || service.id),
    ),
  );
  readonly laboratory = computed(() => {
    const item = this.laboratoryRaw();
    return item ? localizeServices([item], this.language.lang())[0] : null;
  });
  readonly pharmacy = computed(() => {
    const item = this.pharmacyRaw();
    return item ? localizeServices([item], this.language.lang())[0] : null;
  });
  readonly loaded = signal(false);
  readonly doctorsReady = signal(false);

  loadPublicContent(): void {
    this.http.get<ClinicProfile>(`${API_BASE}/clinic`).subscribe({
      next: (clinic) => this.clinicRaw.set(clinic),
    });
    this.http.get<Banner[]>(`${API_BASE}/banners`).subscribe({
      next: (banners) => this.bannersRaw.set(banners),
    });
    this.http.get<Doctor[]>(`${API_BASE}/doctors`).subscribe({
      next: (doctors) => {
        this.doctorsRaw.set(doctors);
        this.doctorsReady.set(true);
      },
      error: () => this.doctorsReady.set(true),
    });
    this.http.get<ClinicService[]>(`${API_BASE}/services`).subscribe({
      next: (services) => {
        this.servicesRaw.set(services);
        this.loaded.set(true);
      },
    });
    this.http.get<ClinicService>(`${API_BASE}/services/standalone/laboratory`).subscribe({
      next: (item) => this.laboratoryRaw.set(item),
      error: () => this.laboratoryRaw.set(null),
    });
    this.http.get<ClinicService>(`${API_BASE}/services/standalone/pharmacy`).subscribe({
      next: (item) => this.pharmacyRaw.set(item),
      error: () => this.pharmacyRaw.set(null),
    });
  }

  submitEnquiry(draft: EnquiryDraft): Observable<Enquiry> {
    return this.http.post<Enquiry>(`${API_BASE}/enquiries`, draft);
  }

  listBannersAdmin() {
    return this.http.get<Banner[]>(`${API_BASE}/banners/all`);
  }

  createBanner(body: Partial<Banner>) {
    return this.http.post<Banner>(`${API_BASE}/banners`, body).pipe(tap(() => this.refreshPublic()));
  }

  updateBanner(id: string, body: Partial<Banner>) {
    return this.http.put<Banner>(`${API_BASE}/banners/${id}`, body).pipe(tap(() => this.refreshPublic()));
  }

  deleteBanner(id: string) {
    return this.http.delete(`${API_BASE}/banners/${id}`).pipe(tap(() => this.refreshPublic()));
  }

  uploadImage(file: File): Observable<{ url: string; filename: string }> {
    return this.uploadImageWithProgress(file).pipe(
      filter((event): event is Extract<ImageUploadProgress, { stage: 'done' }> => event.stage === 'done'),
      map((event) => ({ url: event.url, filename: event.filename })),
    );
  }

  uploadImageWithProgress(file: File): Observable<ImageUploadProgress> {
    const body = new FormData();
    body.append('image', file);

    // XHR only reports browser→API bytes. Locally that finishes in ms; Cloudinary
    // processing then takes seconds with no further events — so we map upload to
    // 0–70% and keep a processing ticker until the final response.
    const httpEvents$ = this.http
      .post<{ url: string; filename: string }>(`${API_BASE}/uploads`, body, {
        reportProgress: true,
        observe: 'events',
      })
      .pipe(
        map((event): ImageUploadProgress | null => {
          if (event.type === HttpEventType.Sent) {
            return { stage: 'progress', percent: 8, phase: 'upload' };
          }
          if (event.type === HttpEventType.UploadProgress) {
            const total = event.total || file.size || 1;
            const raw = Math.min(100, Math.round((100 * event.loaded) / total));
            if (raw >= 100) {
              return { stage: 'progress', percent: 70, phase: 'processing' };
            }
            return {
              stage: 'progress',
              percent: Math.max(8, Math.round(raw * 0.7)),
              phase: 'upload',
            };
          }
          if (
            event.type === HttpEventType.ResponseHeader ||
            event.type === HttpEventType.DownloadProgress
          ) {
            return { stage: 'progress', percent: 88, phase: 'processing' };
          }
          if (event.type === HttpEventType.Response && event.body) {
            return {
              stage: 'done',
              url: event.body.url,
              filename: event.body.filename,
            };
          }
          return null;
        }),
        filter((event): event is ImageUploadProgress => event !== null),
        share(),
      );

    const done$ = httpEvents$.pipe(filter((event) => event.stage === 'done'));

    const processingTicker$ = timer(250, 400).pipe(
      map((tick) => {
        const percent = Math.min(92, 70 + tick * 2);
        return {
          stage: 'progress' as const,
          percent,
          phase: 'processing' as const,
        };
      }),
      takeUntil(done$),
    );

    return merge(
      of({ stage: 'progress' as const, percent: 5, phase: 'upload' as const }),
      httpEvents$,
      processingTicker$,
    ).pipe(
      scan((prev, curr) => {
        if (curr.stage === 'done') {
          return curr;
        }
        if (prev.stage === 'done') {
          return prev;
        }
        return {
          stage: 'progress' as const,
          percent: Math.max(prev.percent, curr.percent),
          phase: curr.phase === 'processing' || prev.phase === 'processing' ? 'processing' : 'upload',
        };
      }),
    );
  }

  listDoctorsAdmin() {
    return this.http.get<Doctor[]>(`${API_BASE}/doctors/all`);
  }

  createDoctor(body: Partial<Doctor>) {
    return this.http.post<Doctor>(`${API_BASE}/doctors`, body).pipe(tap(() => this.refreshPublic()));
  }

  updateDoctor(id: string, body: Partial<Doctor>) {
    return this.http.put<Doctor>(`${API_BASE}/doctors/${id}`, body).pipe(tap(() => this.refreshPublic()));
  }

  deleteDoctor(id: string) {
    return this.http.delete(`${API_BASE}/doctors/${id}`).pipe(tap(() => this.refreshPublic()));
  }

  listServicesAdmin() {
    return this.http.get<ClinicService[]>(`${API_BASE}/services/all`);
  }

  createService(body: Partial<ClinicService>) {
    return this.http.post<ClinicService>(`${API_BASE}/services`, body).pipe(tap(() => this.refreshPublic()));
  }

  updateService(id: string, body: Partial<ClinicService>) {
    return this.http.put<ClinicService>(`${API_BASE}/services/${id}`, body).pipe(tap(() => this.refreshPublic()));
  }

  deleteService(id: string) {
    return this.http.delete(`${API_BASE}/services/${id}`).pipe(tap(() => this.refreshPublic()));
  }

  updateClinic(body: Partial<ClinicProfile>) {
    return this.http.put<ClinicProfile>(`${API_BASE}/clinic`, body).pipe(
      tap((clinic) => this.clinicRaw.set(clinic)),
    );
  }

  listEnquiries() {
    return this.http.get<Enquiry[]>(`${API_BASE}/enquiries`);
  }

  updateEnquiryStatus(id: string, status: Enquiry['status']) {
    return this.http.patch<Enquiry>(`${API_BASE}/enquiries/${id}`, { status });
  }

  deleteEnquiry(id: string) {
    return this.http.delete(`${API_BASE}/enquiries/${id}`);
  }

  private refreshPublic(): void {
    this.loadPublicContent();
  }
}
