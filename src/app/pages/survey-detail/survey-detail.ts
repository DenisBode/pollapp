import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { RealtimeChannel } from '@supabase/supabase-js';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { Supabase } from '../../service/supabase';
import { Option, Question } from '../../models/survey';
import { Header } from '../../components/header/header';

@Component({
  imports: [DatePipe, Header, RouterLink],
  selector: 'app-survey-detail',
  styleUrl: './survey-detail.scss',
  templateUrl: './survey-detail.html',
})
export class SurveyDetail implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  dbService = inject(Supabase);
  options = signal<Option[]>([]);
  selectedIds = signal<number[]>([]);
  private optionsChannel: RealtimeChannel | null = null;

  isFinished = computed(() => {
    const endDate = this.dbService.currentSurvey()?.end_date;
    return !!endDate && new Date(endDate) < new Date();
  });

  questions = signal<Question[]>([]);
  // Ergebnisse auf dem Handy auf-/zuklappbar (Desktop immer sichtbar)
  showResults = signal(true);

  totalVotes = computed(() => this.options().reduce((sum, option) => sum + option.votes, 0));

  // Antworten einer Frage
  optionsFor(questionId: number) {
    return this.options().filter((option) => option.question_id === questionId);
  }

  // Alle Stimmen einer Frage
  votesFor(questionId: number) {
    return this.optionsFor(questionId).reduce((sum, option) => sum + option.votes, 0);
  }

  // Anteil einer Antwort an allen Stimmen ihrer Frage in Prozent, gerundet
  percent(option: Option) {
    const total = option.question_id === null ? this.totalVotes() : this.votesFor(option.question_id);
    return total === 0 ? 0 : Math.round((option.votes / total) * 100);
  }

  letter(i: number) {
    return String.fromCharCode(65 + i);
  }

  private surveyId = Number(this.route.snapshot.paramMap.get('id'));

  ngOnInit() {
    this.loadSurvey();
    if (Number.isInteger(this.surveyId)) {
      this.optionsChannel = this.dbService.subscribeToOptions(this.surveyId, () => {
        console.log('realtime change');
        this.dbService
          .getOptionsBySurveyId(this.surveyId)
          .then((options) => this.options.set(options));
      });
    }
  }

  // Laedt Umfrage, Fragen und Antworten (auch fuer "Try again" nach einem Fehler)
  async loadSurvey() {
    await this.dbService.getSurveyById(this.surveyId);
    if (!this.dbService.currentSurvey()) return;
    this.questions.set(await this.dbService.getQuestionsBySurveyId(this.surveyId));
    this.options.set(await this.dbService.getOptionsBySurveyId(this.surveyId));
  }

  ngOnDestroy() {
    if (this.optionsChannel) {
      this.dbService.removeChannel(this.optionsChannel);
    }
  }

  // Mehrfachauswahl: an/aus. Einzelauswahl: andere Antworten derselben Frage abwaehlen
  toggleOption(id: number, question: Question) {
    if (question.allow_multiple) {
      this.selectedIds.update((ids) =>
        ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id],
      );
    } else {
      const otherIds = this.optionsFor(question.id).map((option) => option.id);
      this.selectedIds.update((ids) => [...ids.filter((i) => !otherIds.includes(i)), id]);
    }
    console.log('selected', this.selectedIds());
  }

  async completeSurvey() {
    if (this.selectedIds().length === 0 || this.isFinished()) return;
    const chosen = this.options().filter((option) => this.selectedIds().includes(option.id));
    for (const option of chosen) {
      await this.dbService.addVote(option.id, option.votes);
    }
    this.options.set(await this.dbService.getOptionsBySurveyId(this.surveyId));
    this.selectedIds.set([]);
  }
}
