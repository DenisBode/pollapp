import { Injectable, signal } from '@angular/core';
import { createClient, RealtimeChannel, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';
import { NewQuestion, Option, Question, Survey } from '../models/survey';

@Injectable({ providedIn: 'root' })
export class Supabase {
  private supabase: SupabaseClient = createClient(environment.supabaseUrl, environment.supabaseKey);

  surveys = signal<Survey[]>([]);
  surveysLoading = signal(false);
  surveysError = signal(false);

  async getSurveys() {
    this.surveysLoading.set(true);
    this.surveysError.set(false);
    const { data: surveys, error } = await this.supabase.from('surveys').select('*');
    this.surveysLoading.set(false);
    if (error || !surveys) {
      console.error('getSurveys', error);
      this.surveysError.set(true);
      return;
    }
    this.surveys.set(surveys);
  }

  currentSurvey = signal<Survey | null>(null);
  detailLoading = signal(false);
  detailError = signal(false);

  // Keine gefundene Umfrage: currentSurvey bleibt null (-> "Survey not found.")
  async getSurveyById(id: number) {
    this.currentSurvey.set(null);
    this.detailError.set(false);
    if (!Number.isInteger(id)) return;
    this.detailLoading.set(true);
    const { data: surveys, error } = await this.supabase.from('surveys').select('*').eq('id', id);
    this.detailLoading.set(false);
    if (error) {
      console.error('getSurveyById', error);
      this.detailError.set(true);
      return;
    }
    this.currentSurvey.set(surveys?.[0] ?? null);
  }

  // Speichert Umfrage, dann jede Frage (in Reihenfolge) und deren Antworten
  async createSurvey(survey: Partial<Survey>, questions: NewQuestion[]): Promise<number | null> {
    const { data, error } = await this.supabase.from('surveys').insert(survey).select().single();
    console.log(data, error);
    if (error) return null;

    for (const [index, question] of questions.entries()) {
      const questionId = await this.createQuestion(data.id, question, index + 1);
      if (questionId === null) return null;
    }
    return data.id;
  }

  private async createQuestion(surveyId: number, question: NewQuestion, position: number) {
    const { data, error } = await this.supabase
      .from('questions')
      .insert({
        survey_id: surveyId,
        text: question.text,
        allow_multiple: question.allowMultiple,
        position,
      })
      .select()
      .single();
    if (error) {
      console.error('createQuestion', error);
      return null;
    }
    const rows = question.answers.map((text) => ({
      survey_id: surveyId,
      question_id: data.id,
      text,
    }));
    const { error: optionsError } = await this.supabase.from('options').insert(rows);
    if (optionsError) console.error('createOptions', optionsError);
    return data.id as number;
  }

  async getQuestionsBySurveyId(surveyId: number): Promise<Question[]> {
    const { data, error } = await this.supabase
      .from('questions')
      .select('*')
      .eq('survey_id', surveyId)
      .order('position');
    if (error) {
      console.error('getQuestions', error);
      this.detailError.set(true);
    }
    return data ?? [];
  }

  async getOptionsBySurveyId(surveyId: number): Promise<Option[]> {
    const { data, error } = await this.supabase
      .from('options')
      .select('*')
      .eq('survey_id', surveyId)
      .order('id');
    console.log('options', data, error);
    if (error) this.detailError.set(true);
    return data ?? [];
  }

  async addVote(optionId: number, currentVotes: number) {
    const { error } = await this.supabase
      .from('options')
      .update({ votes: currentVotes + 1 })
      .eq('id', optionId);
    if (error) console.log('addVote', error);
  }

  // Meldet sich bei Aenderungen an den Antworten einer Umfrage an
  subscribeToOptions(surveyId: number, onChange: () => void): RealtimeChannel {
    return this.supabase
      .channel('options-' + surveyId)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'options', filter: 'survey_id=eq.' + surveyId },
        () => onChange(),
      )
      .subscribe((status, err) => {
        console.log('Realtime-Status:', status, err ?? '');
      });
  }

  removeChannel(channel: RealtimeChannel) {
    this.supabase.removeChannel(channel);
  }
}
