import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormField, form, maxLength, required, submit } from '@angular/forms/signals';

import { Speaker } from '../../api/models';
import { TranscriberApi } from '../../api/transcriber-api';
import { speakerName } from '../../shared/labels';
import { SpeakersStore } from '../../shared/speakers-store';

@Component({
  selector: 'app-speakers',
  imports: [FormField, DecimalPipe],
  templateUrl: './speakers.html',
  styleUrl: './speakers.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpeakersPage {
  private readonly api = inject(TranscriberApi);
  protected readonly store = inject(SpeakersStore);
  protected readonly speakerName = speakerName;

  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly renaming = signal<string | null>(null);

  protected readonly createModel = signal({ name: '' });
  protected readonly createForm = form(this.createModel, (p) => {
    required(p.name, { message: 'A name is needed' });
    maxLength(p.name, 64, { message: 'At most 64 characters' });
  });

  protected readonly renameModel = signal({ name: '' });
  protected readonly renameForm = form(this.renameModel, (p) => {
    required(p.name, { message: 'A name is needed' });
    maxLength(p.name, 64, { message: 'At most 64 characters' });
  });

  protected create(): void {
    submit(this.createForm, async () => {
      await this.run(async () => {
        await this.api.createSpeaker(this.createModel().name.trim());
        this.createModel.set({ name: '' });
      });
    });
  }

  protected startRename(s: Speaker): void {
    this.renameModel.set({ name: s.display_name ?? '' });
    this.renaming.set(s.id);
  }

  protected saveRename(id: string): void {
    submit(this.renameForm, async () => {
      await this.run(async () => {
        await this.api.renameSpeaker(id, this.renameModel().name.trim());
        this.renaming.set(null);
      });
    });
  }

  protected async remove(s: Speaker): Promise<void> {
    const ok = confirm(
      `Delete ${speakerName(s)}? Their voiceprint is removed and every clip labeled with them goes back to unknown.`,
    );
    if (ok) {
      await this.run(() => this.api.deleteSpeaker(s.id));
    }
  }

  private async run(action: () => Promise<unknown>): Promise<void> {
    this.busy.set(true);
    this.error.set('');
    try {
      await action();
      this.store.reload();
    } catch {
      this.error.set('That didn’t work. Try again.');
    } finally {
      this.busy.set(false);
    }
  }
}
