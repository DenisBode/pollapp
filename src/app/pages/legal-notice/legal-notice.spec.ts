import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { OWNER } from '../../constants/owner';
import { LegalNotice } from './legal-notice';

describe('LegalNotice', () => {
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LegalNotice],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(LegalNotice);
    await fixture.whenStable();
    element = fixture.nativeElement as HTMLElement;
  });

  it('should show the title', () => {
    expect(element.querySelector('h1')?.textContent).toContain('Legal Notice');
  });

  it('should name the owner with address and e-mail', () => {
    const text = element.textContent ?? '';
    expect(text).toContain(OWNER.name);
    expect(text).toContain(OWNER.street);
    expect(text).toContain(OWNER.postalCodeAndCity);
    expect(element.querySelector('a[href^="mailto:"]')?.getAttribute('href')).toBe(
      'mailto:' + OWNER.email,
    );
  });

  it('should show the footer with the links to both legal pages', () => {
    expect(element.querySelectorAll('app-footer a').length).toBe(2);
  });
});
