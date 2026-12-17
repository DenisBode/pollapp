import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Supabase } from '../../service/supabase';

@Component({
  imports: [],
  selector: 'app-survey-detail',
  styleUrl: './survey-detail.scss',
  templateUrl: './survey-detail.html',
})
export class SurveyDetail {
  private route = inject(ActivatedRoute);
  dbService = inject(Supabase);

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.dbService.getSurveyById(Number(id));
    }
  }
}
