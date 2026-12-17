import { AbstractControl, ValidationErrors } from '@angular/forms';

// Lehnt Eingaben ab, die nur aus Leerzeichen bestehen (leere Felder prueft Validators.required)
export function notBlank(control: AbstractControl): ValidationErrors | null {
  const value = control.value as string | null;
  if (!value) return null;
  return value.trim().length === 0 ? { blank: true } : null;
}

// Enddatum darf nicht vor heute liegen, heute ist erlaubt
export function notInPast(control: AbstractControl): ValidationErrors | null {
  const value = control.value as string | null;
  if (!value) return null;
  return value < today() ? { inPast: true } : null;
}

// Heutiges Datum als 'yyyy-MM-dd' (lokale Zeit, gleiches Format wie input type="date")
export function today(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}
