import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { Summary } from '../../api/models';
import { SummaryPanel } from './summary-panel';

const SUMMARY: Summary = {
  day: '2026-11-03',
  created_at: '2026-11-03T18:00:00Z',
  model: 'claude-sonnet',
  input_lines: 16,
  truncated: false,
  content: 'Overview\nA delivery at the door.',
};

function setup(inputs: Record<string, unknown>) {
  TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
  const fixture = TestBed.createComponent(SummaryPanel);
  fixture.componentRef.setInput('day', '2026-11-03');
  for (const [k, v] of Object.entries(inputs)) {
    fixture.componentRef.setInput(k, v);
  }
  const el = fixture.nativeElement as HTMLElement;
  return { fixture, el, http: TestBed.inject(HttpTestingController) };
}

describe('SummaryPanel', () => {
  it('summarizes the day and emits the result', async () => {
    const { fixture, el, http } = setup({ enabled: true });
    const got: Summary[] = [];
    fixture.componentInstance.summarized.subscribe((s) => got.push(s));
    await fixture.whenStable();

    const button = el.querySelector('button')!;
    expect(button.textContent?.trim()).toBe('Summarize this day');
    button.click();
    TestBed.tick();
    expect(button.textContent?.trim()).toBe('Summarizing…');
    const req = http.expectOne('/api/days/2026-11-03/summary');
    expect(req.request.method).toBe('POST');
    req.flush(SUMMARY);
    await fixture.whenStable();
    expect(got).toEqual([SUMMARY]);

    fixture.componentRef.setInput('summary', SUMMARY);
    await fixture.whenStable();
    expect(el.querySelector('.text')?.textContent).toBe('Overview\nA delivery at the door.');
    expect(el.textContent).toContain('16 lines');
    expect(el.querySelector('button')?.textContent?.trim()).toBe('Summarize again');
  });

  it('shows the API reason when it fails', async () => {
    const { fixture, el, http } = setup({ enabled: true });
    await fixture.whenStable();
    el.querySelector('button')!.click();
    TestBed.tick();
    http
      .expectOne('/api/days/2026-11-03/summary')
      .flush({ detail: 'LiteLLM unreachable' }, { status: 502, statusText: 'Bad Gateway' });
    // The rejection reaches summarize()'s catch a few microtasks later.
    await new Promise((r) => setTimeout(r));
    await fixture.whenStable();
    expect(el.querySelector('[role=alert]')?.textContent).toContain('LiteLLM unreachable');
  });

  it('offers nothing when summaries are off, and renders text, not HTML', async () => {
    const { fixture, el } = setup({
      enabled: false,
      summary: { ...SUMMARY, content: '<img src=x onerror=alert(1)> plain' },
    });
    await fixture.whenStable();
    expect(el.querySelector('button')).toBeNull();
    expect(el.querySelector('.text img')).toBeNull();
    expect(el.querySelector('.text')?.textContent).toContain('<img src=x');
  });
});
