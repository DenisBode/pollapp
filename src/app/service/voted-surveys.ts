import { Injectable, signal } from '@angular/core';

/** Key under which the ids of voted surveys are stored in the browser. */
const STORAGE_KEY = 'pollapp-voted-surveys';

/** Remembers in this browser which surveys the visitor has already voted on. */
@Injectable({
  providedIn: 'root',
})
export class VotedSurveys {
  private votedIds = signal<number[]>(this.readIds());

  /**
   * Checks whether a vote for a survey was saved in this browser.
   * @param surveyId The survey to check.
   * @returns True if the visitor has already voted on the survey.
   */
  hasVoted(surveyId: number): boolean {
    return this.votedIds().includes(surveyId);
  }

  /**
   * Remembers that the visitor voted on a survey. If the storage is not available,
   * the vote is only remembered until the page is reloaded.
   * @param surveyId The survey that was voted on.
   */
  markVoted(surveyId: number): void {
    if (this.hasVoted(surveyId)) return;
    this.votedIds.update((ids) => [...ids, surveyId]);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.votedIds()));
    } catch {
      return;
    }
  }

  /**
   * Reads the stored survey ids.
   * @returns The ids, or an empty list if nothing is stored or the storage is not available.
   */
  private readIds(): number[] {
    try {
      const ids: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
      return Array.isArray(ids) ? ids.filter((id) => typeof id === 'number') : [];
    } catch {
      return [];
    }
  }
}
