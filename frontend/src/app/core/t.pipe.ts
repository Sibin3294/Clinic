import { Pipe, PipeTransform, inject } from '@angular/core';
import { Router } from '@angular/router';
import { t } from './i18n/ui';
import { LanguageService } from './language.service';

@Pipe({ name: 't', pure: false })
export class TPipe implements PipeTransform {
  private readonly language = inject(LanguageService);
  private readonly router = inject(Router);

  transform(key: string): string {
    // Admin desk stays English; public site keeps EN/ML preference.
    const lang = this.router.url.startsWith('/admin') ? 'en' : this.language.lang();
    return t(lang, key);
  }
}
