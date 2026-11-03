import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { Relabeled, Speaker, Summary } from './models';

/** URLs for reads (used with httpResource) and the API's mutations. */
@Injectable({ providedIn: 'root' })
export class TranscriberApi {
  private readonly http = inject(HttpClient);

  static readonly days = '/api/days';
  static readonly speakers = '/api/speakers';

  static day(day: string): string {
    return `/api/days/${encodeURIComponent(day)}`;
  }

  static search(q: string): string {
    return `/api/search?q=${encodeURIComponent(q)}`;
  }

  static recordingAudio(recordingId: string): string {
    return `/api/recordings/${encodeURIComponent(recordingId)}/audio`;
  }

  static clusterAudio(recordingId: string, cluster: string): string {
    return `/api/recordings/${encodeURIComponent(recordingId)}/clusters/${encodeURIComponent(cluster)}/audio`;
  }

  private static clusterSpeaker(recordingId: string, cluster: string): string {
    return `/api/recordings/${encodeURIComponent(recordingId)}/clusters/${encodeURIComponent(cluster)}/speaker`;
  }

  /** Summarize a day's transcript with the LLM (takes seconds); the API stores it. */
  summarize(day: string): Promise<Summary> {
    return firstValueFrom(this.http.post<Summary>(`${TranscriberApi.day(day)}/summary`, null));
  }

  createSpeaker(displayName: string): Promise<Speaker> {
    return firstValueFrom(
      this.http.post<Speaker>(TranscriberApi.speakers, { display_name: displayName }),
    );
  }

  renameSpeaker(id: string, displayName: string): Promise<Speaker> {
    return firstValueFrom(
      this.http.patch<Speaker>(`${TranscriberApi.speakers}/${encodeURIComponent(id)}`, {
        display_name: displayName,
      }),
    );
  }

  deleteSpeaker(id: string): Promise<Relabeled> {
    return firstValueFrom(
      this.http.delete<Relabeled>(`${TranscriberApi.speakers}/${encodeURIComponent(id)}`),
    );
  }

  /** Enroll: this clip's cluster is that speaker; the API re-matches every clip. */
  assign(recordingId: string, cluster: string, speakerId: string): Promise<Relabeled> {
    return firstValueFrom(
      this.http.put<Relabeled>(TranscriberApi.clusterSpeaker(recordingId, cluster), {
        speaker_id: speakerId,
      }),
    );
  }

  unassign(recordingId: string, cluster: string): Promise<Relabeled> {
    return firstValueFrom(
      this.http.delete<Relabeled>(TranscriberApi.clusterSpeaker(recordingId, cluster)),
    );
  }
}
