import { Doctor } from './clinic.models';

export const MAX_DOCTOR_PHOTOS = 5;

export function doctorPhotos(doctor: Pick<Doctor, 'photo' | 'photos'> | null | undefined): string[] {
  if (!doctor) {
    return [];
  }
  const fromList = (doctor.photos || []).map((item) => item?.trim()).filter(Boolean);
  if (fromList.length) {
    return fromList.slice(0, MAX_DOCTOR_PHOTOS);
  }
  const primary = doctor.photo?.trim();
  return primary ? [primary] : [];
}

export function doctorPrimaryPhoto(
  doctor: Pick<Doctor, 'photo' | 'photos'> | null | undefined,
): string {
  return doctorPhotos(doctor)[0] || '';
}
