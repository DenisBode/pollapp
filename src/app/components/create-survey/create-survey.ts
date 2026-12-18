import { Component, inject, output, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CATEGORIES } from '../../constants/categories';
import { SHOW_PLACEHOLDERS } from '../../constants/placeholders';
import { NewQuestion, Survey } from '../../models/survey';
import { Supabase } from '../../service/supabase';
import { answerLetter } from '../../utils/answer-letter';
import { notBlank, notInPast, today } from '../../validators/survey-validators';
import { Dropdown, DropdownOption } from '../dropdown/dropdown';

/** One question block of the form: question text, multiple choice flag and answer fields. */
interface QuestionForm {
  text: FormControl<string | null>;
  allowMultiple: FormControl<boolean | null>;
  answers: FormControl<string | null>[];
}

/** Limits for answers per question and questions per survey. */
const MIN_ANSWERS = 2;
const MAX_ANSWERS = 6;
const MAX_QUESTIONS = 5;

/** Maximum number of characters per field. */
const MAX_TITLE = 100;
const MAX_QUESTION = 200;
const MAX_ANSWER = 100;
const MAX_DESCRIPTION = 500;

/** Form to create a survey with one or more questions. Shown as overlay on the home screen. */
@Component({
  imports: [ReactiveFormsModule, Dropdown],
  selector: 'app-create-survey',
  styleUrl: './create-survey.scss',
  templateUrl: './create-survey.html',
})
export class CreateSurvey {
  dbService = inject(Supabase);
  private router = inject(Router);

  closed = output<void>();
  showSuccess = signal(false);
  saving = signal(false);
  saveError = signal(false);
  newSurveyId: number | null = null;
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
  letter = answerLetter;

  /**
   * Creates an empty question block with the minimum number of answers.
   * @returns The controls of the new question.
   */
  newQuestion(): QuestionForm {
    return {
      text: new FormControl('', {
        validators: [Validators.required, notBlank, Validators.maxLength(MAX_QUESTION)],
      }),
      allowMultiple: new FormControl(false),
      answers: [this.newAnswer(), this.newAnswer()],
    };
  }

  /**
   * Creates an empty answer field.
   * @returns The control of the new answer.
   */
  newAnswer(): FormControl<string | null> {
    return new FormControl('', {
      validators: [Validators.required, notBlank, Validators.maxLength(MAX_ANSWER)],
    });
  }

  /**
   * Builds the character counter of a text field.
   * @param control The control of the field.
   * @param max The maximum number of characters.
   * @returns The current and the maximum length, for example "23/100".
   */
  counter(control: FormControl<string | null>, max: number): string {
    return `${control.value?.length ?? 0}/${max}`;
  }

  /**
   * Checks whether a text field contains text. Blanks alone do not count.
   * @param control The control of the field.
   * @returns True if the counter of the field should be shown.
   */
  hasText(control: FormControl<string | null>): boolean {
    return (control.value ?? '').trim().length > 0;
  }

  /**
   * Checks whether a text field has reached its maximum length.
   * @param control The control of the field.
   * @param max The maximum number of characters.
   * @returns True if no more characters can be entered.
   */
  isFull(control: FormControl<string | null>, max: number): boolean {
    return (control.value?.length ?? 0) >= max;
  }

  /**
   * Returns the placeholder of a field, or an empty text while placeholders are switched off.
   * @param text The placeholder text of the field.
   * @returns The text if SHOW_PLACEHOLDERS is true, otherwise ''.
   */
  placeholder(text: string): string {
    return SHOW_PLACEHOLDERS ? text : '';
  }

  /**
   * Empties one field (trash icon next to name, end date and description).
   * @param control The control to empty.
   */
  clearField(control: FormControl<string | null>): void {
    control.reset('');
  }

  /** Adds a question block until the maximum is reached. */
  addQuestion(): void {
    if (this.questions.length >= MAX_QUESTIONS) return;
    this.questions.push(this.newQuestion());
  }

  /**
   * Trash icon of a question: removes the question so the following ones move up.
   * The only remaining question is emptied instead.
   * @param index Position of the question.
   */
  deleteQuestion(index: number): void {
    if (this.questions.length > 1) {
      this.questions.splice(index, 1);
      return;
    }
    this.questions[0].text.reset('');
    this.questions[0].answers.forEach((answer) => answer.reset(''));
  }

  /**
   * Adds an answer field until the maximum is reached.
   * @param question The question block to extend.
   */
  addAnswer(question: QuestionForm): void {
    if (question.answers.length >= MAX_ANSWERS) return;
    question.answers.push(this.newAnswer());
  }

  /**
   * Trash icon of an answer: emptied while only the minimum is left, otherwise removed.
   * @param question The question block of the answer.
   * @param index Position of the answer.
   */
  removeAnswer(question: QuestionForm, index: number): void {
    if (question.answers.length <= MIN_ANSWERS) {
      question.answers[index].reset('');
      return;
    }
    question.answers.splice(index, 1);
  }

  /**
   * Checks whether the whole form is valid. Controls the Publish button.
   * @returns True if all survey fields and all questions are valid.
   */
  canPublish(): boolean {
    const surveyFields = [this.title, this.category, this.endDate, this.description];
    return (
      surveyFields.every((control) => control.valid) &&
      this.questions.length <= MAX_QUESTIONS &&
      this.questions.every((question) => this.isQuestionValid(question))
    );
  }

  /**
   * Saves the survey and shows the success message, or an error if saving failed.
   * Does nothing while the form is invalid or a save is still running.
   */
  async publish(): Promise<void> {
    if (!this.canPublish() || this.saving()) return;
    this.saving.set(true);
    this.saveError.set(false);
    const id = await this.dbService.createSurvey(this.buildSurvey(), this.buildQuestions());
    this.saving.set(false);
    this.saveError.set(id === null);
    if (id === null) return;
    this.resetForm();
    this.newSurveyId = id;
    this.showSuccess.set(true);
  }

  /** Empties all fields and goes back to one question with two empty answers. */
  resetForm(): void {
    [this.category, this.title, this.description, this.endDate].forEach((control) =>
      control.reset(''),
    );
    this.questions = [this.newQuestion()];
  }

  /** Closes the success message and opens the new survey. */
  closeSuccess(): void {
    this.showSuccess.set(false);
    if (this.newSurveyId !== null) {
      this.router.navigate(['/survey', this.newSurveyId]);
    }
  }

  /**
   * Checks one question block: text valid, 2 to 6 answers, every answer valid.
   * @param question The question block to check.
   * @returns True if the question can be saved.
   */
  private isQuestionValid(question: QuestionForm): boolean {
    const answerCount = question.answers.length;
    return (
      question.text.valid &&
      answerCount >= MIN_ANSWERS &&
      answerCount <= MAX_ANSWERS &&
      question.answers.every((answer) => answer.valid)
    );
  }

  /**
   * Builds the survey row from the form values. Optional empty fields become null.
   * @returns The fields for the table `surveys`.
   */
  private buildSurvey(): Partial<Survey> {
    return {
      title: this.title.value!.trim(),
      category: this.category.value!,
      question: this.questions[0].text.value?.trim() || null,
      description: this.description.value?.trim() || null,
      end_date: this.endDate.value || null,
    };
  }

  /**
   * Builds the questions with trimmed texts from the form values.
   * @returns The questions with their answers.
   */
  private buildQuestions(): NewQuestion[] {
    return this.questions.map((question) => ({
      text: question.text.value!.trim(),
      allowMultiple: !!question.allowMultiple.value,
      answers: question.answers.map((answer) => answer.value!.trim()),
    }));
  }
}
