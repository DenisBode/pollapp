import { Component, inject, signal, output } from '@angular/core';
import { Router } from '@angular/router';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { CATEGORIES } from '../../constants/categories';
import { Supabase } from '../../service/supabase';
import { NewQuestion } from '../../models/survey';

// Ein Fragenblock im Formular: Fragetext, Mehrfachauswahl, Antwortfelder
interface QuestionForm {
  text: FormControl<string | null>;
  allowMultiple: FormControl<boolean | null>;
  answers: FormControl<string | null>[];
}

const MIN_ANSWERS = 2;
const MAX_ANSWERS = 6;
const MAX_QUESTIONS = 5;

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
  questions: QuestionForm[] = [this.newQuestion()];

  maxAnswers = MAX_ANSWERS;
  maxQuestions = MAX_QUESTIONS;
  minAnswers = MIN_ANSWERS;

  letter(i: number) {
    return String.fromCharCode(65 + i);
  }

  // Neue leere Frage mit 2 Antwortfeldern
  newQuestion(): QuestionForm {
    return {
      text: new FormControl('', { validators: [Validators.required] }),
      allowMultiple: new FormControl(false),
      answers: [this.newAnswer(), this.newAnswer()],
    };
  }

  newAnswer() {
    return new FormControl('', { validators: [Validators.required] });
  }

  addQuestion() {
    if (this.questions.length >= MAX_QUESTIONS) return;
    this.questions.push(this.newQuestion());
  }

  // Papierkorb: Frage 1 wird nur geleert, jede weitere Frage verschwindet ganz
  deleteQuestion(index: number) {
    if (index === 0) {
      const first = this.questions[0];
      first.text.reset('');
      first.answers.forEach((answer) => answer.reset(''));
      return;
    }
    this.questions.splice(index, 1);
  }

  addAnswer(question: QuestionForm) {
    if (question.answers.length >= MAX_ANSWERS) return;
    question.answers.push(this.newAnswer());
  }

  removeAnswer(question: QuestionForm, index: number) {
    if (question.answers.length <= MIN_ANSWERS) return;
    question.answers.splice(index, 1);
  }

  canPublish() {
    return (
      this.title.valid &&
      this.category.valid &&
      this.questions.length <= MAX_QUESTIONS &&
      this.questions.every(
        (question) =>
          question.text.valid &&
          question.answers.length >= MIN_ANSWERS &&
          question.answers.length <= MAX_ANSWERS &&
          question.answers.every((answer) => answer.valid),
      )
    );
  }

  async publish() {
    if (!this.canPublish()) return;
    const survey = {
      title: this.title.value!,
      category: this.category.value!,
      question: this.questions[0].text.value || null,
      description: this.description.value || null,
      end_date: this.endDate.value || null,
    };
    const questions: NewQuestion[] = this.questions.map((question) => ({
      text: question.text.value!,
      allowMultiple: !!question.allowMultiple.value,
      answers: question.answers.map((answer) => answer.value!),
    }));
    const id = await this.dbService.createSurvey(survey, questions);
    if (id === null) return;

    this.resetForm();
    this.newSurveyId = id;
    this.showSuccess.set(true);
  }

  // Alle Felder leeren, wieder eine Frage mit 2 leeren Antworten
  resetForm() {
    [this.category, this.title, this.description, this.endDate].forEach((control) =>
      control.reset(''),
    );
    this.questions = [this.newQuestion()];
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
