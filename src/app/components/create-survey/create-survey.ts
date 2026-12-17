import { Component, inject, signal, output } from '@angular/core';
import { Router } from '@angular/router';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { CATEGORIES } from '../../constants/categories';
import { Dropdown, DropdownOption } from '../dropdown/dropdown';
import { Supabase } from '../../service/supabase';
import { NewQuestion } from '../../models/survey';
import { notBlank, notInPast, today } from '../../validators/survey-validators';

// Ein Fragenblock im Formular: Fragetext, Mehrfachauswahl, Antwortfelder
interface QuestionForm {
  text: FormControl<string | null>;
  allowMultiple: FormControl<boolean | null>;
  answers: FormControl<string | null>[];
}

const MIN_ANSWERS = 2;
const MAX_ANSWERS = 6;
const MAX_QUESTIONS = 5;
// Maximale Zeichenzahl je Feld (eigene Annahme, nicht aus Figma/Checkliste)
const MAX_TITLE = 100;
const MAX_QUESTION = 200;
const MAX_ANSWER = 100;
const MAX_DESCRIPTION = 500;

@Component({
  imports: [ReactiveFormsModule, Dropdown],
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
  categoryOptions: DropdownOption[] = CATEGORIES.map((item) => ({ value: item, label: item }));

  category = new FormControl('', { validators: [Validators.required] });
  title = new FormControl('', {
    validators: [Validators.required, notBlank, Validators.maxLength(MAX_TITLE)],
  });
  description = new FormControl('', { validators: [Validators.maxLength(MAX_DESCRIPTION)] });
  endDate = new FormControl('', { validators: [notInPast] });
  questions: QuestionForm[] = [this.newQuestion()];

  maxAnswers = MAX_ANSWERS;
  maxQuestions = MAX_QUESTIONS;
  minAnswers = MIN_ANSWERS;
  maxTitle = MAX_TITLE;
  maxQuestion = MAX_QUESTION;
  maxAnswer = MAX_ANSWER;
  maxDescription = MAX_DESCRIPTION;
  today = today();

  letter(i: number) {
    return String.fromCharCode(65 + i);
  }

  // Neue leere Frage mit 2 Antwortfeldern
  newQuestion(): QuestionForm {
    return {
      text: new FormControl('', {
        validators: [Validators.required, notBlank, Validators.maxLength(MAX_QUESTION)],
      }),
      allowMultiple: new FormControl(false),
      answers: [this.newAnswer(), this.newAnswer()],
    };
  }

  newAnswer() {
    return new FormControl('', {
      validators: [Validators.required, notBlank, Validators.maxLength(MAX_ANSWER)],
    });
  }

  // Papierkorb an Name, Enddatum und Beschreibung: Feld leeren
  clearField(control: FormControl<string | null>) {
    control.reset('');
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

  // Papierkorb an einer Antwort: bei nur 2 Antworten leeren, sonst entfernen
  removeAnswer(question: QuestionForm, index: number) {
    if (question.answers.length <= MIN_ANSWERS) {
      question.answers[index].reset('');
      return;
    }
    question.answers.splice(index, 1);
  }

  canPublish() {
    return (
      this.title.valid &&
      this.category.valid &&
      this.endDate.valid &&
      this.description.valid &&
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
      title: this.title.value!.trim(),
      category: this.category.value!,
      question: this.questions[0].text.value?.trim() || null,
      description: this.description.value?.trim() || null,
      end_date: this.endDate.value || null,
    };
    const questions: NewQuestion[] = this.questions.map((question) => ({
      text: question.text.value!.trim(),
      allowMultiple: !!question.allowMultiple.value,
      answers: question.answers.map((answer) => answer.value!.trim()),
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
