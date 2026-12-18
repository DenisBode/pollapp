import { Component, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PollStatsOverlay } from '../poll-stats/poll-stats';

/** Number of clicks that open the overlay. */
const STATS_CLICKS = 5;

/** Time window in milliseconds for the clicks. */
const STATS_CLICK_WINDOW_MS = 2000;

/** Page header with logo. The light theme (detail page) also shows the "Create survey" button. */
@Component({
  imports: [RouterLink, PollStatsOverlay],
  selector: 'app-header',
  styleUrl: './header.scss',
  templateUrl: './header.html',
})
export class Header {
  theme = input<'dark' | 'light'>('dark');
  showStats = signal(false);

  private logoClicks: number[] = [];

  /** Counts recent clicks on the logo and opens the overlay after STATS_CLICKS clicks. */
  onLogoClick(): void {
    const now = Date.now();
    const recent = this.logoClicks.filter((time) => now - time <= STATS_CLICK_WINDOW_MS);
    this.logoClicks = [...recent, now];
    if (this.logoClicks.length < STATS_CLICKS) return;
    this.logoClicks = [];
    this.showStats.set(true);
  }
}
