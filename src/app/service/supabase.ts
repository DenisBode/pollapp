import { Injectable, signal } from '@angular/core';
import { createClient, RealtimeChannel, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';
import { NewQuestion, Option, Question, Survey } from '../models/survey';

@Injectable({ providedIn: 'root' })
export class Supabase {
  private supabase: SupabaseClient = createClient(environment.supabaseUrl, environment.supabaseKey);

  surveys = signal<Survey[]>([]);

  async getSurveys() {
    const { data: surveys } = await this.supabase.from('surveys').select('*');
    if (!surveys) return;
    this.surveys.set(surveys);
  }

  currentSurvey = signal<Survey | null>(null);

  async getSurveyById(id: number) {
    const { data: surveys } = await this.supabase.from('surveys').select('*').eq('id', id);
    if (!surveys || surveys.length === 0) {
      this.currentSurvey.set(null);
      return;
    }
    this.currentSurvey.set(surveys[0]);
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
    if (error) console.error('getQuestions', error);
    return data ?? [];
  }

  async getOptionsBySurveyId(surveyId: number): Promise<Option[]> {
    const { data, error } = await this.supabase
      .from('options')
      .select('*')
      .eq('survey_id', surveyId)
      .order('id');
    console.log('options', data, error);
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
