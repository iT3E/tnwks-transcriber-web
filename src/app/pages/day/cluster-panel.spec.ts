import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { ClusterPanel } from './cluster-panel';
import { EXAMPLE_DAY } from '../../testing/fixtures';

const unknown = EXAMPLE_DAY.recordings[0].clusters[1];

function setup() {
  TestBed.configureTestingModule({
    providers: [provideHttpClient(), provideHttpClientTesting()],
  });
  const fixture = TestBed.createComponent(ClusterPanel);
  fixture.componentRef.setInput('recordingId', 'r1');
  fixture.componentRef.setInput('cluster', unknown);
  const http = TestBed.inject(HttpTestingController);
  const el = fixture.nativeElement as HTMLElement;
  const button = (label: string) =>
    [...el.querySelectorAll('button')].find((b) => b.textContent?.trim() === label)!;
  return { fixture, http, el, button };
}

describe('ClusterPanel', () => {
  it('labels an unknown voice as a new person, then asks for a reload', async () => {
    const { fixture, http, el, button } = setup();
    let changed = 0;
    fixture.componentInstance.changed.subscribe(() => changed++);
    TestBed.tick(); // the speakers store's request; whenStable would wait on it
    http.expectOne('/api/speakers').flush([]);
    await fixture.whenStable();

    expect(el.textContent).toContain('Unknown B');
    button('Label').click();
    await fixture.whenStable();

    const input = el.querySelector('form.new input') as HTMLInputElement;
    input.value = 'Example Two';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    (el.querySelector('form.new') as HTMLFormElement).dispatchEvent(new Event('submit'));
    await Promise.resolve(); // submit() runs the action in a microtask

    const post = http.expectOne('/api/speakers');
    expect(post.request.method).toBe('POST');
    expect(post.request.body).toEqual({ display_name: 'Example Two' });
    post.flush({ id: 'person2', display_name: 'Example Two', samples: 0, clusters: 0, minutes: 0 });
    await Promise.resolve();
    await Promise.resolve();

    const put = http.expectOne('/api/recordings/r1/clusters/SPEAKER_01/speaker');
    expect(put.request.method).toBe('PUT');
    expect(put.request.body).toEqual({ speaker_id: 'person2' });
    put.flush({ relabeled: 1 });
    await Promise.resolve();
    await Promise.resolve();
    TestBed.tick();

    expect(changed).toBe(1);
    http.expectOne('/api/speakers').flush([]); // the store reloads
    await fixture.whenStable();
    expect(el.querySelector('.editor')).toBeNull();
  });

  it('does not submit an empty name', async () => {
    const { fixture, http, el, button } = setup();
    TestBed.tick();
    http.expectOne('/api/speakers').flush([]);
    await fixture.whenStable();
    button('Label').click();
    await fixture.whenStable();
    (el.querySelector('form.new') as HTMLFormElement).dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    expect(el.textContent).toContain('A name is needed');
    http.verify();
  });
});
