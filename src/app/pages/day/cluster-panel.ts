import { DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { FormField, form, maxLength, required, submit } from '@angular/forms/signals';

import { Cluster } from '../../api/models';
import { TranscriberApi } from '../../api/transcriber-api';
import { clusterName, speakerName, swatch } from '../../shared/labels';
import { SpeakersStore } from '../../shared/speakers-store';

/** One diarized voice in a clip: play it, label it, or remove its label. */
@Component({
  selector: 'app-cluster-panel',
  imports: [FormField, DecimalPipe],
  templateUrl: './cluster-panel.html',
  styleUrl: './cluster-panel.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClusterPanel {
  readonly recordingId = input.required<string>();
  readonly cluster = input.required<Cluster>();
  /** Emitted after a label changed, so the day reloads (matching relabels every clip). */
  readonly changed = output<void>();

  private readonly api = inject(TranscriberApi);
  protected readonly store = inject(SpeakersStore);

  protected readonly name = computed(() => clusterName(this.cluster(), this.cluster().cluster));
  protected readonly swatch = computed(() => swatch(this.cluster(), this.cluster().cluster));
  protected readonly speakerName = speakerName;

  protected readonly editing = signal(false);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly playing = signal(false);

  protected readonly selected = signal('');
  protected readonly newPerson = signal({ name: '' });
  protected readonly newPersonForm = form(this.newPerson, (p) => {
    required(p.name, { message: 'A name is needed' });
    maxLength(p.name, 64, { message: 'At most 64 characters' });
  });

  private audio: HTMLAudioElement | null = null;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stop());
  }

  protected toggleVoice(): void {
    if (this.playing()) {
      this.stop();
      return;
    }
    this.audio = new Audio(TranscriberApi.clusterAudio(this.recordingId(), this.cluster().cluster));
    this.audio.addEventListener('ended', () => this.playing.set(false));
    this.audio.addEventListener('error', () => {
      this.playing.set(false);
      this.error.set("Couldn't play this voice.");
    });
    this.playing.set(true);
    this.audio.play().catch(() => this.playing.set(false));
  }

  private stop(): void {
    this.audio?.pause();
    this.audio = null;
    this.playing.set(false);
  }

  protected toggleEditing(): void {
    this.editing.update((v) => !v);
    this.error.set('');
    this.selected.set(this.cluster().speaker_id ?? '');
  }

  protected async assignExisting(): Promise<void> {
    const id = this.selected();
    if (id) {
      await this.run(() => this.api.assign(this.recordingId(), this.cluster().cluster, id));
    }
  }

  protected createAndAssign(): void {
    submit(this.newPersonForm, async () => {
      await this.run(async () => {
        const speaker = await this.api.createSpeaker(this.newPerson().name.trim());
        await this.api.assign(this.recordingId(), this.cluster().cluster, speaker.id);
        this.newPerson.set({ name: '' });
      });
    });
  }

  protected async removeLabel(): Promise<void> {
    await this.run(() => this.api.unassign(this.recordingId(), this.cluster().cluster));
  }

  private async run(action: () => Promise<unknown>): Promise<void> {
    this.busy.set(true);
    this.error.set('');
    try {
      await action();
      this.editing.set(false);
      this.store.reload();
      this.changed.emit();
    } catch {
      this.error.set('That didn’t work. Try again.');
    } finally {
      this.busy.set(false);
    }
  }
}
