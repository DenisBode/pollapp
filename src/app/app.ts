import { Component, inject, signal } from '@angular/core';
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

  ngOnInit() {
    this.dbService.getSurveys();
  }
}
