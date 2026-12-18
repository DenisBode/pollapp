import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';
import { DAY_MS, SOON_DAYS } from '../constants/survey-time';
import { PollStats } from '../models/poll-stats';

/** Counts rows in Supabase without loading them. */
@Injectable({ providedIn: 'root' })
export class PollStatsService {
  private supabase: SupabaseClient = createClient(environment.supabaseUrl, environment.supabaseKey);

  /**
   * Counts surveys, questions and options, plus surveys ending soon and past surveys.
   * @returns The counts.
   */
  async getPollStats(): Promise<PollStats> {
    const now = new Date();
    const soon = new Date(now.getTime() + SOON_DAYS * DAY_MS);
    const [surveys, questions, options, endingSoon, past] = await Promise.all([
      this.countRows('surveys'),
      this.countRows('questions'),
      this.countRows('options'),
      this.countSurveysEnding(now, soon),
      this.countSurveysEnding(null, now),
    ]);
    return { surveys, questions, options, endingSoon, past };
  }

  /**
   * Counts all rows of a table.
   * @param table The table name.
   * @returns The number of rows, 0 on error.
   */
  private async countRows(table: string): Promise<number> {
    const { count, error } = await this.supabase
      .from(table)
      .select('*', { count: 'exact', head: true });
    if (error) console.error('countRows', error);
    return count ?? 0;
  }

  /**
   * Counts surveys whose end date lies in a time window.
   * @param from Start of the window, or null for no lower limit.
   * @param to End of the window.
   * @returns The number of surveys, 0 on error.
   */
  private async countSurveysEnding(from: Date | null, to: Date): Promise<number> {
    let query = this.supabase
      .from('surveys')
      .select('*', { count: 'exact', head: true })
      .lt('end_date', to.toISOString());
    if (from) query = query.gt('end_date', from.toISOString());
    const { count, error } = await query;
    if (error) console.error('countSurveysEnding', error);
    return count ?? 0;
  }
}
