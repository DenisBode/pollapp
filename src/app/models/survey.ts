/** A survey row from the Supabase table `surveys`. */
export interface Survey {
  id: number;
  created_at: string;
  title: string;
  description: string | null;
  category: string;
  end_date: string | null;
  question: string | null;
}

/** A question row from the Supabase table `questions`. */
export interface Question {
  id: number;
  survey_id: number;
  text: string;
  allow_multiple: boolean;
  position: number;
  created_at?: string;
}

/** A question entered in the create form, before it is saved. */
export interface NewQuestion {
  text: string;
  allowMultiple: boolean;
  answers: string[];
}

/** An answer option row from the Supabase table `options`. */
export interface Option {
  id: number;
  survey_id: number;
  question_id: number | null;
  text: string;
  votes: number;
  created_at?: string;
}
