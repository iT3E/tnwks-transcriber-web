import { DatePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { DaySummary } from '../../api/models';
import { TranscriberApi } from '../../api/transcriber-api';
import { formatDuration } from '../../shared/labels';

@Component({
  selector: 'app-days',
  imports: [RouterLink, DatePipe],
  templateUrl: './days.html',
  styleUrl: './days.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DaysPage {
  protected readonly days = httpResource<DaySummary[]>(() => TranscriberApi.days, {
    defaultValue: [],
  });
  protected readonly formatDuration = formatDuration;
}
