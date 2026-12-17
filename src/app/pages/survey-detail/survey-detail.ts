import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Supabase } from '../../service/supabase';
import { Option } from '../../models/survey';

@Component({
  imports: [],
  selector: 'app-survey-detail',
  styleUrl: './survey-detail.scss',
  templateUrl: './survey-detail.html',
})
export class SurveyDetail {
  private route = inject(ActivatedRoute);
  dbService = inject(Supabase);
  options = signal<Option[]>([]);

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.dbService.getSurveyById(Number(id));
      this.dbService.getOptionsBySurveyId(Number(id)).then((options) => this.options.set(options));
    }
  }
}
