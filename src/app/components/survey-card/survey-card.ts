import { Component, computed, input } from '@angular/core';
import { Survey } from '../../models/survey';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';

const DAY_MS = 24 * 60 * 60 * 1000;

@Component({
  imports: [DatePipe, RouterLink],
  selector: 'app-survey-card',
  styleUrl: './survey-card.scss',
  templateUrl: './survey-card.html',
})
export class SurveyCard {
  survey = input.required<Survey>();
  variant = input<'soon' | 'list'>('list');

  daysLeft = computed(() => {
    const endDate = this.survey().end_date;
    if (endDate === null) return null;
    return Math.ceil((new Date(endDate).getTime() - Date.now()) / DAY_MS);
  });
}
