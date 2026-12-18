import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CATEGORIES } from '../../constants/categories';
import { DAY_MS, SOON_DAYS } from '../../constants/survey-time';
import { Survey } from '../../models/survey';
import { Supabase } from '../../service/supabase';
import { Dropdown, DropdownOption } from '../dropdown/dropdown';
import { SurveyCard } from '../survey-card/survey-card';

/** Maximum number of surveys shown under "Ending soon". */
const SOON_LIMIT = 3;

/** Value of the dropdown entry that shows all categories. */
const ALL_CATEGORIES = 'all';

type Tab = 'running' | 'finished';

/** Home screen list: surveys ending soon, tabs for active and past surveys, category filter per tab. */
@Component({
  imports: [SurveyCard, Dropdown],
  selector: 'app-survey-list',
  styleUrl: './survey-list.scss',
  templateUrl: './survey-list.html',
})
export class SurveyList implements OnInit {
  dbService = inject(Supabase);

  activeTab = signal<Tab>('running');
  selectedCategory = signal<Record<Tab, string>>({
    running: ALL_CATEGORIES,
    finished: ALL_CATEGORIES,
  });
  categoryOptions: DropdownOption[] = [
    { value: ALL_CATEGORIES, label: 'All Surveys' },
    ...CATEGORIES.map((category) => ({ value: category, label: category })),
  ];

  /** Surveys of the active tab, filtered by the category chosen for that tab. */
  visibleSurveys = computed<Survey[]>(() => {
    const tab = this.activeTab();
    const category = this.selectedCategory()[tab];
    const surveys = this.dbService
      .surveys()
      .filter((survey) => this.isFinished(survey) === (tab === 'finished'));
    if (category === ALL_CATEGORIES) return surveys;
    return surveys.filter((survey) => survey.category === category);
  });

  /** The SOON_LIMIT running surveys that end first within SOON_DAYS, earliest end date first. */
  endingSoon = computed<Survey[]>(() => {
    const now = Date.now();
    const limit = now + SOON_DAYS * DAY_MS;
    return this.dbService
      .surveys()
      .filter((survey) => this.endsBetween(survey, now, limit))
      .sort((a, b) => new Date(a.end_date!).getTime() - new Date(b.end_date!).getTime())
      .slice(0, SOON_LIMIT);
  });

  /** Loads the surveys when the list is shown. */
  ngOnInit(): void {
    this.dbService.getSurveys();
  }

  /**
   * Stores the chosen category for the active tab only.
   * @param value The category, or 'all'.
   */
  setCategory(value: string): void {
    this.selectedCategory.update((current) => ({ ...current, [this.activeTab()]: value }));
  }

  /**
   * Checks whether the end date of a survey has passed.
   * @param survey The survey to check.
   * @returns True if the survey has an end date in the past.
   */
  private isFinished(survey: Survey): boolean {
    return survey.end_date !== null && new Date(survey.end_date) < new Date();
  }

  /**
   * Checks whether a survey ends inside a time window.
   * @param survey The survey to check.
   * @param from Start of the window in milliseconds.
   * @param to End of the window in milliseconds.
   * @returns True if the end date lies between from and to.
   */
  private endsBetween(survey: Survey, from: number, to: number): boolean {
    if (survey.end_date === null) return false;
    const end = new Date(survey.end_date).getTime();
    return end > from && end < to;
  }
}
