import { computed, Injectable, signal } from '@angular/core';
import { createClient, RealtimeChannel, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';
import { NewQuestion, Option, Question, Survey } from '../models/survey';

/** Loads and saves surveys, questions and options in Supabase and holds the loaded data as signals. */
@Injectable({ providedIn: 'root' })
export class Supabase {
  private supabase: SupabaseClient = createClient(environment.supabaseUrl, environment.supabaseKey);

  surveys = signal<Survey[]>([]);
  surveysLoading = signal(false);
  surveysError = signal(false);

  currentSurvey = signal<Survey | null>(null);
  detailLoading = signal(false);
  detailError = signal(false);

  /** True if the end date of the current survey has passed. Voting is then locked. */
  currentSurveyFinished = computed<boolean>(() => {
    const endDate = this.currentSurvey()?.end_date;
    return !!endDate && new Date(endDate) < new Date();
  });

  /** Loads all surveys into `surveys` and sets the loading and error state. */
  async getSurveys(): Promise<void> {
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

  /**
   * Loads one survey into `currentSurvey`. Stays null if no survey has this id.
   * @param id The survey id from the route.
   */
  async getSurveyById(id: number): Promise<void> {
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

  /**
   * Saves a survey, then each question in order together with its answers.
   * @param survey The survey fields to insert.
   * @param questions The questions with their answers.
   * @returns The id of the new survey, or null if saving failed.
   */
  async createSurvey(survey: Partial<Survey>, questions: NewQuestion[]): Promise<number | null> {
    const { data, error } = await this.supabase.from('surveys').insert(survey).select().single();
    if (error) {
      console.error('createSurvey', error);
      return null;
    }
    for (const [index, question] of questions.entries()) {
      const row = this.toQuestionRow(data.id, question, index + 1);
      const questionId = await this.createQuestion(row, question.answers);
      if (questionId === null) return null;
    }
    return data.id;
  }

  /**
   * Builds the row for the table `questions`.
   * @param surveyId The survey the question belongs to.
   * @param question The question from the form.
   * @param position The order of the question within the survey, starting at 1.
   * @returns The fields to insert.
   */
  private toQuestionRow(
    surveyId: number,
    question: NewQuestion,
    position: number,
  ): Partial<Question> {
    return {
      survey_id: surveyId,
      text: question.text,
      allow_multiple: question.allowMultiple,
      position,
    };
  }

  /**
   * Saves one question and then its answers.
   * @param row The question fields to insert.
   * @param answers The answer texts of the question.
   * @returns The id of the new question, or null if saving failed.
   */
  private async createQuestion(row: Partial<Question>, answers: string[]): Promise<number | null> {
    const { data, error } = await this.supabase.from('questions').insert(row).select().single();
    if (error) {
      console.error('createQuestion', error);
      return null;
    }
    const saved = await this.createOptions(data.survey_id, data.id, answers);
    return saved ? (data.id as number) : null;
  }

  /**
   * Saves the answers of one question as options.
   * @param surveyId The survey the answers belong to.
   * @param questionId The question the answers belong to.
   * @param answers The answer texts.
   * @returns True if the answers were saved.
   */
  private async createOptions(
    surveyId: number,
    questionId: number,
    answers: string[],
  ): Promise<boolean> {
    const rows = answers.map((text) => ({ survey_id: surveyId, question_id: questionId, text }));
    const { error } = await this.supabase.from('options').insert(rows);
    if (error) console.error('createOptions', error);
    return !error;
  }

  /**
   * Loads the questions of a survey in their order.
   * @param surveyId The survey id.
   * @returns The questions, or an empty list on error.
   */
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

  /**
   * Loads all options of a survey.
   * @param surveyId The survey id.
   * @returns The options, or an empty list on error.
   */
  async getOptionsBySurveyId(surveyId: number): Promise<Option[]> {
    const { data, error } = await this.supabase
      .from('options')
      .select('*')
      .eq('survey_id', surveyId)
      .order('id');
    if (error) {
      console.error('getOptions', error);
      this.detailError.set(true);
    }
    return data ?? [];
  }

  /**
   * Adds one vote to an option. Does nothing if the current survey has ended.
   * @param optionId The option that was chosen.
   * @param currentVotes The number of votes before this vote.
   * @returns True if the vote was saved.
   */
  async addVote(optionId: number, currentVotes: number): Promise<boolean> {
    if (this.currentSurveyFinished()) return false;
    const { error } = await this.supabase
      .from('options')
      .update({ votes: currentVotes + 1 })
      .eq('id', optionId);
    if (error) console.error('addVote', error);
    return !error;
  }

  /**
   * Listens for vote changes of a survey's options (Realtime).
   * @param surveyId The survey to watch.
   * @param onChange Called after every change.
   * @returns The channel, needed to unsubscribe later.
   */
  subscribeToOptions(surveyId: number, onChange: () => void): RealtimeChannel {
    return this.supabase
      .channel('options-' + surveyId)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'options', filter: 'survey_id=eq.' + surveyId },
        () => onChange(),
      )
      .subscribe();
  }

  /**
   * Stops listening on a Realtime channel.
   * @param channel The channel returned by subscribeToOptions.
   */
  removeChannel(channel: RealtimeChannel): void {
    this.supabase.removeChannel(channel);
  }
}
