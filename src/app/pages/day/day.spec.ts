import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { SpeakersStore } from '../../shared/speakers-store';
import { EXAMPLE_DAY } from '../../testing/fixtures';
import { DayPage } from './day';

describe('DayPage', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        // The voice panels' speaker list isn't what this test is about.
        { provide: SpeakersStore, useValue: { speakers: signal([]), reload: () => undefined } },
      ],
    });
  });

  it('shows each clip with its voices, lines and audio', async () => {
    const fixture = TestBed.createComponent(DayPage);
    fixture.componentRef.setInput('day', '2026-11-03');
    const http = TestBed.inject(HttpTestingController);
    TestBed.tick(); // issues the request; whenStable would wait on it

    http.expectOne('/api/days/2026-11-03').flush(EXAMPLE_DAY);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h1')?.textContent).toContain('Tuesday, November 3, 2026');
    expect(el.textContent).toContain('1 unlabeled voice');
    expect(el.textContent).toContain('example door');

    const lines = [...el.querySelectorAll('.lines li')].map((li) =>
      [...li.children].map((c) => c.textContent?.trim()),
    );
    expect(lines).toEqual([
      ['0:01', 'Example One', 'did the package come'],
      ['1:05', 'Unknown B', 'yes, by the door'],
    ]);

    const audio = el.querySelector('audio') as HTMLAudioElement;
    expect(audio.getAttribute('src')).toBe('/api/recordings/r1/audio');
    expect(el.textContent).toContain('matched 81%');
    expect(el.textContent).toContain('closest match 20%');
  });
});
