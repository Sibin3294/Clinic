import { Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../../core/auth.service';
import { TPipe } from '../../core/t.pipe';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

type AdminNavIcon =
  | 'dashboard'
  | 'banners'
  | 'doctors'
  | 'services'
  | 'labs'
  | 'pharmacy'
  | 'clinic'
  | 'enquiries';

@Component({
  selector: 'app-admin-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, TPipe],
  templateUrl: './admin-shell.html',
  styleUrl: './admin.scss',
})
export class AdminShell {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly admin = this.auth.currentAdmin;
  readonly menuOpen = signal(false);

  readonly navItems: Array<{
    path: string;
    icon: AdminNavIcon;
    labelKey?: string;
    label?: string;
    exact?: boolean;
  }> = [
    { path: '/admin', icon: 'dashboard', labelKey: 'admin.dashboard', exact: true },
    { path: '/admin/banners', icon: 'banners', labelKey: 'admin.banners' },
    { path: '/admin/doctors', icon: 'doctors', labelKey: 'admin.doctors' },
    { path: '/admin/services', icon: 'services', labelKey: 'admin.services' },
    { path: '/admin/labs', icon: 'labs', label: 'Labs' },
    { path: '/admin/pharmacy', icon: 'pharmacy', label: 'Pharmacy' },
    { path: '/admin/clinic', icon: 'clinic', labelKey: 'admin.clinic' },
    { path: '/admin/enquiries', icon: 'enquiries', labelKey: 'admin.enquiries' },
  ];

  constructor() {
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.closeMenu());
  }

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  logout(): void {
    this.closeMenu();
    this.auth.logout();
  }
}
