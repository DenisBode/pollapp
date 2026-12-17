import { AbstractControl, ValidationErrors } from '@angular/forms';

/**
 * Rejects values that consist only of whitespace. Empty values are left to Validators.required.
 * @param control The form control to check.
 * @returns `{ blank: true }` if the value is blank, otherwise null.
 */
export function notBlank(control: AbstractControl): ValidationErrors | null {
  const value = control.value as string | null;
  if (!value) return null;
  return value.trim().length === 0 ? { blank: true } : null;
}

/**
 * Rejects dates before today. Today itself is allowed.
 * @param control The form control holding a date string (yyyy-MM-dd).
 * @returns `{ inPast: true }` if the date lies in the past, otherwise null.
 */
export function notInPast(control: AbstractControl): ValidationErrors | null {
  const value = control.value as string | null;
  if (!value) return null;
  return value < today() ? { inPast: true } : null;
}

/**
 * Returns today's date in local time, in the format of an input type="date".
 * @returns Today as yyyy-MM-dd.
 */
export function today(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}
