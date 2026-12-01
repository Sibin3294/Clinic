import { ClinicService } from './clinic.models';

export const MAX_SERVICE_IMAGES = 5;

export function serviceImages(
  item: Pick<ClinicService, 'image' | 'images'> | null | undefined,
): string[] {
  if (!item) {
    return [];
  }
  const fromList = (item.images || []).map((entry) => entry?.trim()).filter(Boolean);
  if (fromList.length) {
    return fromList.slice(0, MAX_SERVICE_IMAGES);
  }
  const primary = item.image?.trim();
  return primary ? [primary] : [];
}

export function servicePrimaryImage(
  item: Pick<ClinicService, 'image' | 'images'> | null | undefined,
): string {
  return serviceImages(item)[0] || '';
}
