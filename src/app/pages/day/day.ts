import { DatePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Day, Summary } from '../../api/models';
import { TranscriberApi } from '../../api/transcriber-api';
import { RecordingCard } from './recording-card';
import { SummaryPanel } from './summary-panel';

@Component({
  selector: 'app-day',
  imports: [DatePipe, RouterLink, RecordingCard, SummaryPanel],
  templateUrl: './day.html',
  styleUrl: './day.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DayPage {
  /** The :day route param (yyyy-mm-dd), bound by withComponentInputBinding. */
  readonly day = input.required<string>();

  protected readonly data = httpResource<Day>(() => TranscriberApi.day(this.day()));
  protected readonly recordings = computed(() =>
    this.data.hasValue() ? this.data.value().recordings : [],
  );
  protected readonly hasLines = computed(() => this.recordings().some((r) => r.lines.length > 0));

  /** Show a new summary without refetching the whole day. */
  protected onSummarized(summary: Summary): void {
    this.data.update((d) => (d ? { ...d, summary } : d));
  }

  protected readonly unknownVoices = computed(
    () =>
      this.recordings()
        .flatMap((r) => r.clusters)
        .filter((c) => !c.speaker_id).length,
  );
}
