import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { TranscriberApi } from './transcriber-api';

describe('TranscriberApi', () => {
  let api: TranscriberApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(TranscriberApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('builds encoded read URLs', () => {
    expect(TranscriberApi.day('2026-11-03')).toBe('/api/days/2026-11-03');
    expect(TranscriberApi.search('a "b" c')).toBe('/api/search?q=a%20%22b%22%20c');
    expect(TranscriberApi.clusterAudio('r1', 'SPEAKER_00')).toBe(
      '/api/recordings/r1/clusters/SPEAKER_00/audio',
    );
  });

  it('assigns a cluster to a speaker with PUT', async () => {
    const done = api.assign('r1', 'SPEAKER_00', 'person1');
    const req = http.expectOne('/api/recordings/r1/clusters/SPEAKER_00/speaker');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ speaker_id: 'person1' });
    req.flush({ relabeled: 3 });
    await expect(done).resolves.toEqual({ relabeled: 3 });
  });

  it('creates, renames and deletes speakers', async () => {
    const created = api.createSpeaker('Example');
    const post = http.expectOne('/api/speakers');
    expect(post.request.method).toBe('POST');
    expect(post.request.body).toEqual({ display_name: 'Example' });
    post.flush({ id: 'person1', display_name: 'Example', samples: 0, clusters: 0, minutes: 0 });
    await expect(created).resolves.toMatchObject({ id: 'person1' });

    const renamed = api.renameSpeaker('person1', 'Other');
    const patch = http.expectOne('/api/speakers/person1');
    expect(patch.request.method).toBe('PATCH');
    patch.flush({ id: 'person1', display_name: 'Other', samples: 0, clusters: 0, minutes: 0 });
    await renamed;

    const deleted = api.deleteSpeaker('person1');
    const del = http.expectOne('/api/speakers/person1');
    expect(del.request.method).toBe('DELETE');
    del.flush({ relabeled: 0 });
    await deleted;
  });
});
