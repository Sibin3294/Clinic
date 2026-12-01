import { Banner, ClinicProfile, ClinicService, Doctor } from '../clinic.models';
import { Lang } from '../language.service';
import { BANNER_ML, CLINIC_ML, DOCTOR_ML, SERVICE_ML } from './content-ml';

/** CMS stores English by default; Malayalam overlays apply when lang is ml. */
export function localizeClinic(clinic: ClinicProfile, lang: Lang): ClinicProfile {
  if (lang !== 'ml') {
    return clinic;
  }
  return {
    ...clinic,
    ...CLINIC_ML,
    phoneDisplay: clinic.phoneDisplay,
    phoneHref: clinic.phoneHref,
    whatsappDisplay: clinic.whatsappDisplay,
    whatsappHref: clinic.whatsappHref,
    email: clinic.email,
    mapUrl: clinic.mapUrl,
    facebookUrl: clinic.facebookUrl,
    instagramUrl: clinic.instagramUrl,
  };
}

export function localizeBanners(banners: Banner[], lang: Lang): Banner[] {
  if (lang !== 'ml') {
    return banners;
  }
  return banners.map((banner) => {
    const overlay = BANNER_ML[banner.src] || {};
    return { ...banner, ...overlay };
  });
}

export function localizeDoctors(doctors: Doctor[], lang: Lang): Doctor[] {
  if (lang !== 'ml') {
    return doctors;
  }
  return doctors.map((doctor) => {
    const key = doctor.slug || doctor.id;
    const overlay = DOCTOR_ML[key] || {};
    return {
      ...doctor,
      ...overlay,
      appointmentPhone: doctor.appointmentPhone,
      appointmentPhoneHref: doctor.appointmentPhoneHref,
      photo: doctor.photo,
      photos: doctor.photos,
      years: doctor.years,
    };
  });
}

export function localizeServices(services: ClinicService[], lang: Lang): ClinicService[] {
  if (lang !== 'ml') {
    return services;
  }
  return services.map((service) => {
    const key = service.slug || service.id;
    const overlay = SERVICE_ML[key] || {};
    return { ...service, ...overlay, image: service.image, images: service.images };
  });
}
