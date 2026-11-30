import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth.service';
import { notifyError, notifySuccess } from '../../../core/confirm-dialog';
import { LanguageService } from '../../../core/language.service';
import { TPipe } from '../../../core/t.pipe';
import { t } from '../../../core/i18n/ui';

@Component({
  selector: 'app-admin-login',
  imports: [ReactiveFormsModule, TPipe],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class AdminLogin {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly language = inject(LanguageService);

  toggleLanguage(): void {
    this.language.toggle();
  }

  readonly loading = signal(false);
  readonly showPassword = signal(false);

  readonly form = this.fb.nonNullable.group({
    email: ['myclinic@gmail.com', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  constructor() {
    if (this.auth.isLoggedIn()) {
      void this.router.navigateByUrl('/admin');
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      notifyError(t(this.language.lang(), 'admin.loginInvalid'));
      return;
    }
    this.loading.set(true);
    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({
      next: () => {
        this.loading.set(false);
        notifySuccess(t(this.language.lang(), 'admin.welcomeBack'));
        void this.router.navigateByUrl('/admin');
      },
      error: (err) => {
        this.loading.set(false);
        notifyError(err?.error?.message || t(this.language.lang(), 'admin.loginFailed'));
      },
    });
  }
}
