import { Component, inject, signal, computed } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Supabase } from './service/supabase';
import { SurveyCard } from './components/survey-card/survey-card';
import { SurveyList } from './components/survey-list/survey-list';

@Component({
  imports: [RouterOutlet, SurveyCard, SurveyList],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('pollapp');
  dbService = inject(Supabase);
}
