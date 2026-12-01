import { Component, input, output } from '@angular/core';

export type AdminIconName = 'edit' | 'delete' | 'contacted' | 'close' | 'view';

@Component({
  selector: 'app-admin-icon-btn',
  template: `
    <button
      type="button"
      [class]="'btn-icon ' + tone()"
      [attr.aria-label]="label()"
      [title]="label()"
      [disabled]="disabled()"
      (click)="pressed.emit($event)"
    >
      @switch (icon()) {
        @case ('edit') {
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M4 20h4.5L19 9.5 14.5 5 4 15.5V20z"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linejoin="round"
            />
            <path
              d="M12.5 7.5l4 4"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
            />
          </svg>
        }
        @case ('delete') {
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M5 7h14M9 7V5h6v2M8 7l1 12h6l1-12"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        }
        @case ('contacted') {
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8" />
            <path
              d="M7.5 12.2l2.8 2.8 6.2-6.2"
              fill="none"
              stroke="currentColor"
              stroke-width="1.9"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        }
        @case ('close') {
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M7 7l10 10M17 7L7 17"
              fill="none"
              stroke="currentColor"
              stroke-width="1.9"
              stroke-linecap="round"
            />
          </svg>
        }
        @case ('view') {
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linejoin="round"
            />
            <circle cx="12" cy="12" r="2.6" fill="none" stroke="currentColor" stroke-width="1.8" />
          </svg>
        }
      }
    </button>
  `,
  styles: `
    :host {
      display: inline-flex;
      flex: 0 0 auto;
      vertical-align: middle;
    }

    .btn-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 2.25rem;
      height: 2.25rem;
      padding: 0;
      border: 1px solid transparent;
      border-radius: 10px;
      cursor: pointer;
      font: inherit;
      transition:
        background 0.15s ease,
        border-color 0.15s ease,
        transform 0.15s ease,
        opacity 0.15s ease;
    }

    .btn-icon:hover:not(:disabled) {
      transform: translateY(-1px);
    }

    .btn-icon:disabled {
      opacity: 0.55;
      cursor: not-allowed;
      transform: none;
    }

    .btn-icon svg {
      width: 1.05rem;
      height: 1.05rem;
      display: block;
    }

    .btn-edit {
      background: var(--admin-edit-soft, #f7ecd4);
      color: var(--admin-edit, #8a6a2f);
      border-color: #e2d0a8;
    }

    .btn-edit:hover:not(:disabled) {
      background: #f0e2c2;
    }

    .btn-danger {
      background: var(--admin-danger-soft, #f8e4e0);
      color: var(--admin-danger, #a9443a);
      border-color: #ecc4bd;
    }

    .btn-danger:hover:not(:disabled) {
      background: #f3d5d0;
    }

    .btn-info {
      background: var(--admin-info-soft, #e4eef4);
      color: var(--admin-info, #2f617a);
      border-color: #bfd5e1;
    }

    .btn-info:hover:not(:disabled) {
      background: #d5e5ee;
    }

    .btn-muted {
      background: var(--admin-muted-soft, #e8ece9);
      color: var(--admin-muted, #5a6660);
      border-color: #d2d8d4;
    }

    .btn-muted:hover:not(:disabled) {
      background: #dde3df;
    }

    .btn-success {
      background: var(--admin-save-soft, #dcefe3);
      color: var(--admin-save, #1f6b45);
      border-color: #b9ddc6;
    }

    .btn-success:hover:not(:disabled) {
      background: #d5eadc;
    }
  `,
})
export class AdminIconBtn {
  readonly icon = input.required<AdminIconName>();
  readonly label = input.required<string>();
  readonly tone = input<'btn-edit' | 'btn-danger' | 'btn-info' | 'btn-muted' | 'btn-success'>('btn-edit');
  readonly disabled = input(false);
  readonly pressed = output<MouseEvent>();
}
