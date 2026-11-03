import { httpResource } from '@angular/common/http';
import { Injectable, computed } from '@angular/core';

import { Speaker } from '../api/models';
import { TranscriberApi } from '../api/transcriber-api';

/** The speaker list, shared by every page; reload() after any change. */
@Injectable({ providedIn: 'root' })
export class SpeakersStore {
  readonly resource = httpResource<Speaker[]>(() => TranscriberApi.speakers, {
    defaultValue: [],
  });

  readonly speakers = computed(() => this.resource.value());

  reload(): void {
    this.resource.reload();
  }
}
