import { Component, inject, signal, computed } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Supabase } from './service/supabase';
import { SurveyList } from './components/survey-list/survey-list';
import { Hero } from './components/hero/hero';

@Component({
  imports: [RouterOutlet, SurveyList, Hero],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('pollapp');
  dbService = inject(Supabase);
}
