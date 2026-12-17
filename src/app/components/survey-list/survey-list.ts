import { Component, computed, signal, inject } from '@angular/core';
import { Supabase } from '../../service/supabase';
import { SurveyCard } from '../survey-card/survey-card';
import { CATEGORIES } from '../../constants/categories';
import { Dropdown, DropdownOption } from '../dropdown/dropdown';

const SOON_DAYS = 7;

@Component({
  imports: [SurveyCard, Dropdown],
  selector: 'app-survey-list',
  styleUrl: './survey-list.scss',
  templateUrl: './survey-list.html',
})
export class SurveyList {
  dbService = inject(Supabase);

  activeTab = signal<'running' | 'finished'>('running');
  selectedCategory = signal({ running: 'all', finished: 'all' });
  categories = CATEGORIES;
  categoryOptions: DropdownOption[] = [
    { value: 'all', label: 'All Surveys' },
    ...CATEGORIES.map((category) => ({ value: category, label: category })),
  ];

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

  endingSoon = computed(() => {
    const now = new Date().getTime();
    const limit = now + SOON_DAYS * 24 * 60 * 60 * 1000;

    return this.dbService
      .surveys()
      .filter((survey) => {
        if (survey.end_date === null) return false;
        const end = new Date(survey.end_date).getTime();
        return end > now && end < limit;
      })
      .sort((a, b) => new Date(a.end_date!).getTime() - new Date(b.end_date!).getTime());
  });

  ngOnInit() {
    this.dbService.getSurveys();
  }
}
