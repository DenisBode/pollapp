/** Row counts of the database tables. */
export interface PollStats {
  surveys: number;
  questions: number;
  options: number;
  endingSoon: number;
  past: number;
}
