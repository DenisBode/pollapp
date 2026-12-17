export interface Survey {
  id: number;
  created_at: string;
  title: string;
  description: string | null;
  category: string;
  end_date: string | null;
  question: string | null;
}
