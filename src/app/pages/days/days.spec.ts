import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { DaysPage } from './days';

describe('DaysPage', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
  });

  it('lists days with their counts, dated in the API day (not shifted by time zone)', async () => {
    const fixture = TestBed.createComponent(DaysPage);
    const http = TestBed.inject(HttpTestingController);
    TestBed.tick(); // issues the request; whenStable would wait on it

    http
      .expectOne('/api/days')
      .flush([{ day: '2026-11-03', recordings: 2, audio_s: 125, pending: 1, lines: 9 }]);
    await fixture.whenStable();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Tue, Nov 3');
    expect(text).toContain('2 clips');
    expect(text).toContain('9 lines');
    expect(text).toContain('2m 5s');
    expect(text).toContain('1 transcribing');
    const link = fixture.nativeElement.querySelector('a.card') as HTMLAnchorElement;
    expect(link.getAttribute('href')).toBe('/days/2026-11-03');
    http.verify();
  });

  it('says so when there is nothing yet', async () => {
    const fixture = TestBed.createComponent(DaysPage);
    const http = TestBed.inject(HttpTestingController);
    TestBed.tick(); // issues the request; whenStable would wait on it
    http.expectOne('/api/days').flush([]);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Nothing transcribed yet');
  });
});
