import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { RealtimeChannel } from '@supabase/supabase-js';
import { ActivatedRoute } from '@angular/router';
import { Supabase } from '../../service/supabase';
import { Option } from '../../models/survey';

@Component({
  imports: [],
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

  // Abgelaufen, wenn end_date in der Vergangenheit liegt
  isFinished = computed(() => {
    const endDate = this.dbService.currentSurvey()?.end_date;
    return !!endDate && new Date(endDate) < new Date();
  });

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.dbService.getSurveyById(Number(id));
      this.dbService.getOptionsBySurveyId(Number(id)).then((options) => this.options.set(options));
      this.optionsChannel = this.dbService.subscribeToOptions(Number(id), () => {
        console.log('realtime change');
        this.dbService.getOptionsBySurveyId(Number(id)).then((options) => this.options.set(options));
      });
    }
  }

  ngOnDestroy() {
    if (this.optionsChannel) {
      this.dbService.removeChannel(this.optionsChannel);
    }
  }

  toggleOption(id: number) {
    this.selectedIds.update((ids) => (ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id]));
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
