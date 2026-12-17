import { DatePipe } from '@angular/common';
import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { RealtimeChannel } from '@supabase/supabase-js';
import { Header } from '../../components/header/header';
import { Option, Question } from '../../models/survey';
import { Supabase } from '../../service/supabase';
import { answerLetter } from '../../utils/answer-letter';

/** Detail page of a survey: voting on the left, live results on the right. */
@Component({
  imports: [DatePipe, Header, RouterLink],
  selector: 'app-survey-detail',
  styleUrl: './survey-detail.scss',
  templateUrl: './survey-detail.html',
})
export class SurveyDetail implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  dbService = inject(Supabase);

  questions = signal<Question[]>([]);
  options = signal<Option[]>([]);
  selectedIds = signal<number[]>([]);
  showResults = signal(true);
  letter = answerLetter;

  private surveyId = Number(this.route.snapshot.paramMap.get('id'));
  private optionsChannel: RealtimeChannel | null = null;

  /** True if the end date of the survey has passed. Voting is then disabled. */
  isFinished = computed<boolean>(() => {
    const endDate = this.dbService.currentSurvey()?.end_date;
    return !!endDate && new Date(endDate) < new Date();
  });

  /** Sum of all votes of the survey. */
  totalVotes = computed<number>(() =>
    this.options().reduce((sum, option) => sum + option.votes, 0),
  );

  /** Loads the survey and subscribes to live vote changes. */
  ngOnInit(): void {
    this.loadSurvey();
    if (Number.isInteger(this.surveyId)) {
      this.optionsChannel = this.dbService.subscribeToOptions(this.surveyId, () =>
        this.loadOptions(),
      );
    }
  }

  /** Ends the live subscription when the page is left. */
  ngOnDestroy(): void {
    if (this.optionsChannel) {
      this.dbService.removeChannel(this.optionsChannel);
    }
  }

  /** Loads survey, questions and options. Also used by "Try again" after an error. */
  async loadSurvey(): Promise<void> {
    await this.dbService.getSurveyById(this.surveyId);
    if (!this.dbService.currentSurvey()) return;
    this.questions.set(await this.dbService.getQuestionsBySurveyId(this.surveyId));
    await this.loadOptions();
  }

  /** Reloads the options with their current votes. */
  async loadOptions(): Promise<void> {
    this.options.set(await this.dbService.getOptionsBySurveyId(this.surveyId));
  }

  /**
   * Returns the options of one question.
   * @param questionId The question id.
   * @returns The options that belong to the question.
   */
  optionsFor(questionId: number): Option[] {
    return this.options().filter((option) => option.question_id === questionId);
  }

  /**
   * Sums the votes of one question.
   * @param questionId The question id.
   * @returns The number of votes over all options of the question.
   */
  votesFor(questionId: number): number {
    return this.optionsFor(questionId).reduce((sum, option) => sum + option.votes, 0);
  }

  /**
   * Calculates the share of an option within its question.
   * @param option The option to calculate.
   * @returns The rounded percentage, 0 if there are no votes yet.
   */
  percent(option: Option): number {
    const total =
      option.question_id === null ? this.totalVotes() : this.votesFor(option.question_id);
    return total === 0 ? 0 : Math.round((option.votes / total) * 100);
  }

  /**
   * Selects or deselects an option. Single choice questions keep only one selected option.
   * @param id The option that was clicked.
   * @param question The question the option belongs to.
   */
  toggleOption(id: number, question: Question): void {
    if (question.allow_multiple) {
      this.selectedIds.update((ids) =>
        ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id],
      );
    } else {
      const otherIds = this.optionsFor(question.id).map((option) => option.id);
      this.selectedIds.update((ids) => [...ids.filter((i) => !otherIds.includes(i)), id]);
    }
  }

  /** Saves one vote for every selected option, then reloads the results and clears the selection. */
  async completeSurvey(): Promise<void> {
    if (this.selectedIds().length === 0 || this.isFinished()) return;
    const chosen = this.options().filter((option) => this.selectedIds().includes(option.id));
    for (const option of chosen) {
      await this.dbService.addVote(option.id, option.votes);
    }
    await this.loadOptions();
    this.selectedIds.set([]);
  }
}
