import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { CATEGORIES } from '../../constants/categories';

const MIN_ANSWERS = 2;
const MAX_ANSWERS = 6;

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-create-survey',
  styleUrl: './create-survey.scss',
  templateUrl: './create-survey.html',
})
export class CreateSurvey {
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
}
