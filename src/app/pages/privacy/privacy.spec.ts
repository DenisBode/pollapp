import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { OWNER } from '../../constants/owner';
import { Privacy } from './privacy';

describe('Privacy', () => {
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Privacy],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(Privacy);
    await fixture.whenStable();
    element = fixture.nativeElement as HTMLElement;
  });

  it('should show the title and the controller', () => {
    expect(element.querySelector('h1')?.textContent).toContain('Privacy Policy');
    expect(element.textContent).toContain(OWNER.name);
    expect(element.querySelector('a[href^="mailto:"]')?.getAttribute('href')).toBe(
      'mailto:' + OWNER.email,
    );
  });

  it('should explain where surveys are stored and what stays in the browser', () => {
    const text = element.textContent ?? '';
    expect(text).toContain('Supabase');
    expect(text).toContain('local storage');
  });

  it('should show the footer with the links to both legal pages', () => {
    expect(element.querySelectorAll('app-footer a').length).toBe(2);
  });
});
