export interface Survey {
  id: number;
  created_at: string;
  title: string;
  description: string | null;
  category: string;
  end_date: string | null;
  question: string | null;
}

export interface Question {
  id: number;
  survey_id: number;
  text: string;
  allow_multiple: boolean;
  position: number;
  created_at?: string;
}

// Eingaben einer Frage aus dem Formular, vor dem Speichern
export interface NewQuestion {
  text: string;
  allowMultiple: boolean;
  answers: string[];
}

export interface Option {
  id: number;
  survey_id: number;
  question_id: number | null;
  text: string;
  votes: number;
  created_at?: string;
}
