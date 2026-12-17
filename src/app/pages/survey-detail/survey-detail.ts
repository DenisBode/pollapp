import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { RealtimeChannel } from '@supabase/supabase-js';
import { ActivatedRoute } from '@angular/router';
import { DatePipe } from '@angular/common';
import { Supabase } from '../../service/supabase';
import { Option } from '../../models/survey';

@Component({
  imports: [DatePipe],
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

  totalVotes = computed(() => this.options().reduce((sum, option) => sum + option.votes, 0));

  // Anteil einer Antwort an allen Stimmen in Prozent, gerundet
  percent(votes: number) {
    const total = this.totalVotes();
    return total === 0 ? 0 : Math.round((votes / total) * 100);
  }

  letter(i: number) {
    return String.fromCharCode(65 + i);
  }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.dbService.getSurveyById(Number(id));
      this.dbService.getOptionsBySurveyId(Number(id)).then((options) => this.options.set(options));
      this.optionsChannel = this.dbService.subscribeToOptions(Number(id), () => {
        console.log('realtime change');
        this.dbService
          .getOptionsBySurveyId(Number(id))
          .then((options) => this.options.set(options));
      });
    }
  }

  ngOnDestroy() {
    if (this.optionsChannel) {
      this.dbService.removeChannel(this.optionsChannel);
    }
  }

  toggleOption(id: number) {
    this.selectedIds.update((ids) =>
      ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id],
    );
    console.log('selected', this.selectedIds());
  }

  async completeSurvey() {
    if (this.selectedIds().length === 0 || this.isFinished()) return;
    const chosen = this.options().filter((option) => this.selectedIds().includes(option.id));
    for (const option of chosen) {
      await this.dbService.addVote(option.id, option.votes);
    }
    const surveyId = Number(this.route.snapshot.paramMap.get('id'));
    this.options.set(await this.dbService.getOptionsBySurveyId(surveyId));
    this.selectedIds.set([]);
  }
}
