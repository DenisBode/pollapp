import { Component, computed, signal, inject } from '@angular/core';
import { Supabase } from '../../service/supabase';
import { SurveyCard } from '../survey-card/survey-card';
import { CATEGORIES } from '../../constants/categories';

@Component({
  imports: [SurveyCard],
  selector: 'app-survey-list',
  styleUrl: './survey-list.scss',
  templateUrl: './survey-list.html',
})
export class SurveyList {
  dbService = inject(Supabase);

  activeTab = signal<'running' | 'finished'>('running');
  selectedCategory = signal({ running: 'all', finished: 'all' });
  categories = CATEGORIES;

  setCategory(value: string) {
    this.selectedCategory.update((current) => ({ ...current, [this.activeTab()]: value }));
  }

  visibleSurveys = computed(() => {
    const surveys = this.dbService.surveys();
    const tab = this.activeTab();
    const category = this.selectedCategory()[tab];

    let result;
    if (tab === 'running') {
      result = surveys.filter(
        (survey) => survey.end_date === null || new Date(survey.end_date) > new Date(),
      );
    } else {
      result = surveys.filter(
        (survey) => survey.end_date !== null && new Date(survey.end_date) < new Date(),
      );
    }

    if (category !== 'all') {
      result = result.filter((survey) => survey.category === category);
    }

    return result;
  });

  ngOnInit() {
    this.dbService.getSurveys();
  }
}
