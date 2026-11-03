import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';

import { Cluster, Line, Recording } from '../../api/models';
import { TranscriberApi } from '../../api/transcriber-api';
import { clusterName, formatDuration, formatOffset, swatch } from '../../shared/labels';
import { ClusterPanel } from './cluster-panel';

/** "frigate_loryta_fdoor" -> "loryta fdoor". */
export function cameraLabel(camera: string): string {
  return camera.replace(/^frigate_/, '').replace(/_/g, ' ');
}

@Component({
  selector: 'app-recording-card',
  imports: [DatePipe, ClusterPanel],
  templateUrl: './recording-card.html',
  styleUrl: './recording-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecordingCard {
  readonly recording = input.required<Recording>();
  readonly changed = output<void>();

  private readonly player = viewChild<ElementRef<HTMLAudioElement>>('player');
  private readonly currentTime = signal(-1);

  protected readonly audioUrl = computed(() => TranscriberApi.recordingAudio(this.recording().id));
  protected readonly camera = computed(() => cameraLabel(this.recording().camera));
  protected readonly clusters = computed(() => {
    const byLabel = new Map<string, Cluster>();
    for (const c of this.recording().clusters) {
      byLabel.set(c.cluster, c);
    }
    return byLabel;
  });
  /** The line being played, for highlighting. */
  protected readonly activeIdx = computed(() => {
    const t = this.currentTime();
    const line = this.recording().lines.find((l) => t >= l.start_s && t < l.end_s + 0.3);
    return line?.idx ?? -1;
  });

  protected readonly formatDuration = formatDuration;
  protected readonly formatOffset = formatOffset;

  protected lineName(line: Line): string {
    return clusterName(this.clusters().get(line.cluster ?? ''), line.cluster);
  }

  protected lineSwatch(line: Line): number {
    return swatch(this.clusters().get(line.cluster ?? ''), line.cluster);
  }

  protected seek(line: Line): void {
    const audio = this.player()?.nativeElement;
    if (!audio) {
      return;
    }
    audio.currentTime = line.start_s;
    audio.play().catch(() => undefined);
  }

  protected onTime(event: Event): void {
    this.currentTime.set((event.target as HTMLAudioElement).currentTime);
  }
}
