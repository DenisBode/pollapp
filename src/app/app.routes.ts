import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { SurveyDetail } from './pages/survey-detail/survey-detail';

/** Routes of the app: home screen and survey detail page. Unknown URLs lead to the home screen. */
export const routes: Routes = [
  {
    path: '',
    component: Home,
  },
  {
    path: 'survey/:id',
    component: SurveyDetail,
  },
  {
    path: '**',
    redirectTo: '',
  },
];
