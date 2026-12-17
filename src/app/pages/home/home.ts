import { Component, signal } from '@angular/core';
import { Hero } from '../../components/hero/hero';
import { SurveyList } from '../../components/survey-list/survey-list';
import { CreateSurvey } from '../../components/create-survey/create-survey';

@Component({
  imports: [Hero, SurveyList, CreateSurvey],
  selector: 'app-home',
  styleUrl: './home.scss',
  templateUrl: './home.html',
})
export class Home {
  showCreate = signal(false);
}
