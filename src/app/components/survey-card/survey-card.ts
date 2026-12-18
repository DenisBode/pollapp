import { DatePipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DAY_MS } from '../../constants/survey-time';
import { Survey } from '../../models/survey';

/** Card for one survey, as large "ending soon" card or as list card. Links to the detail page. */
@Component({
  imports: [DatePipe, RouterLink],
  selector: 'app-survey-card',
  styleUrl: './survey-card.scss',
  templateUrl: './survey-card.html',
})
export class SurveyCard {
  survey = input.required<Survey>();
  variant = input<'soon' | 'list'>('list');

  /** Days until the survey ends, rounded up. Null if the survey has no end date. */
  daysLeft = computed<number | null>(() => {
    const endDate = this.survey().end_date;
    if (endDate === null) return null;
    return Math.ceil((new Date(endDate).getTime() - Date.now()) / DAY_MS);
  });
}
