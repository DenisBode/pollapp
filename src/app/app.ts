import { Component, inject, signal, computed } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Supabase } from './service/supabase';
import { SurveyCard } from './components/survey-card/survey-card';

@Component({
  imports: [RouterOutlet, SurveyCard],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('pollapp');
  dbService = inject(Supabase);

  activeTab = signal<'running' | 'finished'>('running');

  visibleSurveys = computed(() => {
    const surveys = this.dbService.surveys();
    const tab = this.activeTab();
    if (tab === 'running') {
      return surveys.filter(
        (survey) => survey.end_date === null || new Date(survey.end_date) > new Date(),
      );
    }
    return surveys.filter(
      (survey) => survey.end_date !== null && new Date(survey.end_date) < new Date(),
    );
  });

  ngOnInit() {
    this.dbService.getSurveys();
  }
}
