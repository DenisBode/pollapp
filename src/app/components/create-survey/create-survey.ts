import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { CATEGORIES } from '../../constants/categories';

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
}
