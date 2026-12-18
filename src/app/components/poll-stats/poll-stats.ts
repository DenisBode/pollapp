import { Component, ElementRef, inject, OnInit, output, signal, viewChild } from '@angular/core';
import { PollStats } from '../../models/poll-stats';
import { PollStatsService } from '../../service/poll-stats';

/** Overlay with row counts of the database. */
@Component({
  selector: 'app-poll-stats',
  styleUrl: './poll-stats.scss',
  templateUrl: './poll-stats.html',
  host: { '(document:keydown.escape)': 'closed.emit()' },
})
export class PollStatsOverlay implements OnInit {
  private statsService = inject(PollStatsService);
  private closeButton = viewChild.required<ElementRef<HTMLButtonElement>>('closeButton');

  closed = output<void>();
  stats = signal<PollStats | null>(null);

  /** Moves the focus into the dialog and loads the counts. */
  async ngOnInit(): Promise<void> {
    setTimeout(() => this.closeButton().nativeElement.focus());
    this.stats.set(await this.statsService.getPollStats());
  }
}
