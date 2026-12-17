import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Hero } from '../../components/hero/hero';
import { SurveyList } from '../../components/survey-list/survey-list';
import { CreateSurvey } from '../../components/create-survey/create-survey';
import { Header } from '../../components/header/header';

@Component({
  imports: [Header, Hero, SurveyList, CreateSurvey],
  selector: 'app-home',
  styleUrl: './home.scss',
  templateUrl: './home.html',
})
export class Home implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  showCreate = signal(false);

  // "Create survey" im Header der Detailseite fuehrt zu /?create=1 -> Formular oeffnen
  ngOnInit() {
    if (this.route.snapshot.queryParamMap.get('create')) {
      this.showCreate.set(true);
      this.router.navigate([], { queryParams: {}, replaceUrl: true });
    }
  }
}
