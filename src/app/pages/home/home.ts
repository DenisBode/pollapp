import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CreateSurvey } from '../../components/create-survey/create-survey';
import { Footer } from '../../components/footer/footer';
import { Header } from '../../components/header/header';
import { Hero } from '../../components/hero/hero';
import { SurveyList } from '../../components/survey-list/survey-list';

/** Home screen: hero, survey list and the create form as overlay. */
@Component({
  host: { '(document:keydown.escape)': 'showCreate.set(false)' },
  imports: [Header, Hero, SurveyList, CreateSurvey, Footer],
  selector: 'app-home',
  styleUrl: './home.scss',
  templateUrl: './home.html',
})
export class Home implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  showCreate = signal(false);

  /** Opens the create form if the page was called with ?create=1, then removes the parameter. */
  ngOnInit(): void {
    if (this.route.snapshot.queryParamMap.get('create')) {
      this.showCreate.set(true);
      this.router.navigate([], { queryParams: {}, replaceUrl: true });
    }
  }
}
