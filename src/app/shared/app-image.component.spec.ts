import { TestBed } from '@angular/core/testing';
import { AppImageComponent } from './app-image.component';

describe('AppImageComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppImageComponent],
    }).compileComponents();
  });

  it('shows a shimmer until the image loads', () => {
    const fixture = TestBed.createComponent(AppImageComponent);
    fixture.componentRef.setInput('src', '/data/images/wrestlers/sample.webp');
    fixture.componentRef.setInput('alt', 'Sample wrestler');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.shimmer')).toBeTruthy();
    fixture.nativeElement.querySelector('img').dispatchEvent(new Event('load'));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.shimmer')).toBeNull();
    expect(fixture.nativeElement.querySelector('img').classList).toContain('is-loaded');
  });

  it('shows the fallback placeholder when the image fails', () => {
    const fixture = TestBed.createComponent(AppImageComponent);
    fixture.componentRef.setInput('src', '/data/images/wrestlers/missing.webp');
    fixture.componentRef.setInput('alt', 'Missing wrestler');
    fixture.componentRef.setInput('fallbackText', 'M');
    fixture.detectChanges();
    fixture.nativeElement.querySelector('img').dispatchEvent(new Event('error'));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.shimmer')).toBeNull();
    expect(fixture.nativeElement.querySelector('img')).toBeNull();
    expect(fixture.nativeElement.querySelector('.fallback')?.textContent.trim()).toBe('M');
  });

  it('applies a configured image crop position', () => {
    const fixture = TestBed.createComponent(AppImageComponent);
    fixture.componentRef.setInput('src', '/data/images/wrestlers/sample.webp');
    fixture.componentRef.setInput('alt', 'Sample wrestler');
    fixture.componentRef.setInput('imagePosition', 'center 5%');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('img').style.objectPosition).toBe('center 5%');
  });
});
