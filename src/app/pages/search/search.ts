import { DatePipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormField, form, maxLength, minLength, submit } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';

import { SearchHit } from '../../api/models';
import { TranscriberApi } from '../../api/transcriber-api';
import { cameraLabel } from '../day/recording-card';

/** yyyy-mm-dd of an ISO timestamp, in the browser's (the household's) time zone. */
export function localDay(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

@Component({
  selector: 'app-search',
  imports: [FormField, DatePipe, RouterLink],
  templateUrl: './search.html',
  styleUrl: './search.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchPage {
  protected readonly model = signal({ q: '' });
  protected readonly searchForm = form(this.model, (p) => {
    minLength(p.q, 2, { message: 'At least 2 characters' });
    maxLength(p.q, 200);
  });

  /** The submitted query; empty means no request. */
  protected readonly query = signal('');
  protected readonly hits = httpResource<SearchHit[]>(() =>
    this.query() ? TranscriberApi.search(this.query()) : undefined,
  );

  protected readonly cameraLabel = cameraLabel;
  protected readonly localDay = localDay;

  protected search(): void {
    submit(this.searchForm, async () => {
      this.query.set(this.model().q.trim());
    });
  }
}
