import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Footer } from './footer';

describe('Footer', () => {
  let fixture: ComponentFixture<Footer>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Footer],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(Footer);
    await fixture.whenStable();
    element = fixture.nativeElement as HTMLElement;
  });

  it('should link to the legal notice and the privacy policy', () => {
    const links = Array.from(element.querySelectorAll('a'));
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/legal-notice', '/privacy']);
    expect(links.map((link) => link.textContent?.trim())).toEqual([
      'Legal Notice',
      'Privacy Policy',
    ]);
  });

  it('should use the dark style by default and the light style on light pages', async () => {
    expect(element.querySelector('.footer-light')).toBeNull();
    fixture.componentRef.setInput('theme', 'light');
    await fixture.whenStable();
    expect(element.querySelector('.footer-light')).toBeTruthy();
  });
});
