import { Component, inject, signal, output } from '@angular/core';
import { Router } from '@angular/router';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { CATEGORIES } from '../../constants/categories';
import { Supabase } from '../../service/supabase';

const MIN_ANSWERS = 2;
const MAX_ANSWERS = 6;

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-create-survey',
  styleUrl: './create-survey.scss',
  templateUrl: './create-survey.html',
})
export class CreateSurvey {
  dbService = inject(Supabase);
  private router = inject(Router);

  showSuccess = signal(false);
  newSurveyId: number | null = null;
  categories = CATEGORIES;

  category = new FormControl('', { validators: [Validators.required] });
  title = new FormControl('', { validators: [Validators.required] });
  description = new FormControl('');
  endDate = new FormControl('');
  question = new FormControl('', { validators: [Validators.required] });
  answers = [
    new FormControl('', { validators: [Validators.required] }),
    new FormControl('', { validators: [Validators.required] }),
  ];

  maxAnswers = MAX_ANSWERS;
  minAnswers = MIN_ANSWERS;

  letter(i: number) {
    return String.fromCharCode(65 + i);
  }

  addAnswer() {
    if (this.answers.length >= MAX_ANSWERS) return;
    this.answers.push(new FormControl('', { validators: [Validators.required] }));
  }

  removeAnswer(index: number) {
    if (this.answers.length <= MIN_ANSWERS) return;
    this.answers.splice(index, 1);
  }

  canPublish() {
    return (
      this.title.valid &&
      this.category.valid &&
      this.question.valid &&
      this.answers.every((answer) => answer.valid)
    );
  }

  async publish() {
    if (!this.canPublish()) return;
    const survey = {
      title: this.title.value!,
      category: this.category.value!,
      question: this.question.value || null,
      description: this.description.value || null,
      end_date: this.endDate.value || null,
    };
    const answers = this.answers.map((answer) => answer.value!);
    const id = await this.dbService.createSurvey(survey, answers);
    if (id === null) return;

    this.resetForm();
    this.newSurveyId = id;
    this.showSuccess.set(true);
  }

  // Alle Felder leeren, wieder 2 leere Antworten
  resetForm() {
    [this.category, this.title, this.description, this.endDate, this.question].forEach((control) =>
      control.reset(''),
    );
    this.answers = [
      new FormControl('', { validators: [Validators.required] }),
      new FormControl('', { validators: [Validators.required] }),
    ];
  }

  // Meldung schliessen und zur neuen Umfrage wechseln
  closeSuccess() {
    this.showSuccess.set(false);
    if (this.newSurveyId !== null) {
      this.router.navigate(['/survey', this.newSurveyId]);
    }
  }

  closed = output<void>();
}
