import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, input, output, signal } from '@angular/core';

import { Summary } from '../../api/models';
import { TranscriberApi } from '../../api/transcriber-api';

/** The day's LLM summary, and the button that (re)generates it. */
@Component({
  selector: 'app-summary-panel',
  imports: [DatePipe],
  templateUrl: './summary-panel.html',
  styleUrl: './summary-panel.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SummaryPanel {
  readonly day = input.required<string>();
  readonly summary = input<Summary | null>(null);
  readonly enabled = input(false);
  /** False when the day has nothing transcribed yet. */
  readonly hasLines = input(true);
  readonly summarized = output<Summary>();

  private readonly api = inject(TranscriberApi);
  protected readonly busy = signal(false);
  protected readonly error = signal('');

  protected async summarize(): Promise<void> {
    this.busy.set(true);
    this.error.set('');
    try {
      this.summarized.emit(await this.api.summarize(this.day()));
    } catch (e) {
      const detail = e instanceof HttpErrorResponse ? e.error?.detail : undefined;
      this.error.set(
        typeof detail === 'string'
          ? `Couldn't summarize: ${detail}`
          : "Couldn't summarize. Try again.",
      );
    } finally {
      this.busy.set(false);
    }
  }
}
