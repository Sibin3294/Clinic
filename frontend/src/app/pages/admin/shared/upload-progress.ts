import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-upload-progress',
  template: `
    <div class="upload-progress" role="status" aria-live="polite" [attr.aria-busy]="true">
      <div class="upload-progress-head">
        <span class="upload-progress-label">
          <span class="upload-progress-spinner" aria-hidden="true"></span>
          <strong>{{ label() }}</strong>
        </span>
        <span class="upload-progress-pct">{{ percent() }}%</span>
      </div>
      <div class="upload-progress-track" aria-hidden="true">
        <span class="upload-progress-fill" [style.width.%]="percent()"></span>
      </div>
      <p class="upload-progress-note">{{ note() }}</p>
    </div>
  `,
  styles: `
    .upload-progress {
      display: grid;
      gap: 0.5rem;
      margin-top: 0.65rem;
      padding: 0.95rem 1rem;
      border-radius: 12px;
      border: 1px solid color-mix(in srgb, var(--pine, #12352f) 28%, var(--line, #e4dccf));
      background: linear-gradient(
        180deg,
        rgba(255, 253, 248, 0.98),
        color-mix(in srgb, var(--pine, #12352f) 6%, #fff)
      );
      box-shadow: 0 8px 20px rgba(18, 53, 47, 0.06);
    }

    .upload-progress-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      color: var(--pine, #12352f);
      font-size: 0.94rem;
    }

    .upload-progress-label {
      display: inline-flex;
      align-items: center;
      gap: 0.55rem;
    }

    .upload-progress-spinner {
      width: 0.95rem;
      height: 0.95rem;
      border-radius: 50%;
      border: 2px solid color-mix(in srgb, var(--pine, #12352f) 22%, transparent);
      border-top-color: var(--pine, #12352f);
      animation: upload-spin 0.7s linear infinite;
    }

    .upload-progress-pct {
      font-variant-numeric: tabular-nums;
      font-weight: 600;
    }

    .upload-progress-track {
      height: 0.6rem;
      border-radius: 999px;
      background: color-mix(in srgb, var(--pine, #12352f) 12%, #fff);
      overflow: hidden;
    }

    .upload-progress-fill {
      display: block;
      height: 100%;
      min-width: 0.4rem;
      border-radius: inherit;
      background: linear-gradient(
        90deg,
        var(--pine, #12352f),
        color-mix(in srgb, var(--gold, #a68446) 55%, var(--pine, #12352f))
      );
      transition: width 0.25s ease;
    }

    .upload-progress-note {
      margin: 0;
      font-size: 0.82rem;
      color: var(--ink-soft, #5f6b66);
    }

    @keyframes upload-spin {
      to {
        transform: rotate(360deg);
      }
    }
  `,
})
export class UploadProgress {
  readonly percent = input(0);
  readonly phase = input<'upload' | 'processing'>('upload');

  readonly label = computed(() =>
    this.phase() === 'processing' ? 'Processing image…' : 'Uploading image…',
  );

  readonly note = computed(() =>
    this.phase() === 'processing'
      ? 'Saving to cloud storage — please wait.'
      : 'Please wait — do not close this dialog.',
  );
}
