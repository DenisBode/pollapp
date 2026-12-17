import { Injectable, signal } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';
import { Survey } from '../models/survey';

@Injectable({ providedIn: 'root' })
export class Supabase {
  private supabase: SupabaseClient = createClient(environment.supabaseUrl, environment.supabaseKey);

  surveys = signal<Survey[]>([]);

  async getSurveys() {
    let { data: surveys, error } = await this.supabase.from('surveys').select('*');
    if (!surveys) return;
    this.surveys.set(surveys);
  }
}
