import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { LegalNotice } from './pages/legal-notice/legal-notice';
import { Privacy } from './pages/privacy/privacy';
import { SurveyDetail } from './pages/survey-detail/survey-detail';

/**
 * Routes of the app: home screen, survey detail page, legal notice and privacy policy.
 * Unknown URLs lead to the home screen.
 */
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
    path: 'legal-notice',
    component: LegalNotice,
    title: 'Legal Notice | Poll App',
  },
  {
    path: 'privacy',
    component: Privacy,
    title: 'Privacy Policy | Poll App',
  },
  {
    path: '**',
    redirectTo: '',
  },
];
