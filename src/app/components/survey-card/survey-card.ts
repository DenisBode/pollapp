import { Component, input } from '@angular/core';
import { Survey } from '../../models/survey';
import { DatePipe } from '@angular/common';

@Component({
  imports: [DatePipe],
  selector: 'app-survey-card',
  styleUrl: './survey-card.scss',
  templateUrl: './survey-card.html',
})
export class SurveyCard {
  survey = input.required<Survey>();
}
