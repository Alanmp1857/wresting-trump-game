import { NgOptimizedImage } from '@angular/common';
import { Component, OnChanges, SimpleChanges, computed, input, signal } from '@angular/core';

@Component({
  selector: 'app-image',
  imports: [NgOptimizedImage],
  template: `
    <div
      class="image-frame"
      [class.is-loading]="isLoading()"
      [class.is-failed]="failed()"
      [attr.role]="failed() || !src() ? 'img' : null"
      [attr.aria-label]="failed() || !src() ? alt() : null">
      @if (src(); as imageSource) {
        @if (!failed()) {
          @if (optimized()) {
            <img
              [ngSrc]="imageSource"
              [fill]="true"
              [priority]="priority()"
              [style.object-position]="imagePosition()"
              [alt]="alt()"
              [class.is-loaded]="loaded()"
              (load)="markLoaded()"
              (error)="markFailed()" />
          } @else {
            <img
              [src]="imageSource"
              width="768"
              height="960"
              loading="lazy"
              decoding="async"
              [attr.fetchpriority]="priority() ? 'high' : 'auto'"
              [style.object-position]="imagePosition()"
              [alt]="alt()"
              [class.is-loaded]="loaded()"
              (load)="markLoaded()"
              (error)="markFailed()" />
          }
        }
        @if (isLoading()) {
          <span class="shimmer" aria-hidden="true"></span>
        }
      }
      @if (!src() || failed()) {
        <span class="fallback" aria-hidden="true">{{ fallbackText() }}</span>
      }
    </div>
  `,
  styleUrl: './app-image.component.css',
})
export class AppImageComponent implements OnChanges {
  readonly src = input<string | null>(null);
  readonly alt = input.required<string>();
  readonly fallbackText = input('');
  readonly imagePosition = input('center');
  readonly optimized = input(true);
  readonly priority = input(false);

  readonly loaded = signal(false);
  readonly failed = signal(false);
  readonly isLoading = computed(() => !!this.src() && !this.loaded() && !this.failed());

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['src']) {
      this.loaded.set(false);
      this.failed.set(false);
    }
  }

  markLoaded(): void {
    this.loaded.set(true);
  }

  markFailed(): void {
    this.failed.set(true);
  }
}
