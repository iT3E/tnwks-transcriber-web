import { Day } from '../api/models';

/** A synthetic day for component tests. */
export const EXAMPLE_DAY: Day = {
  day: '2026-11-03',
  timezone: 'UTC',
  summary: null,
  summaries_enabled: true,
  recordings: [
    {
      id: 'r1',
      camera: 'frigate_example_door',
      started_at: '2026-11-03T17:30:00Z',
      ended_at: '2026-11-03T17:30:20Z',
      duration_s: 20,
      status: 'done',
      error: null,
      has_audio: true,
      clusters: [
        {
          cluster: 'SPEAKER_00',
          speech_s: 8,
          speaker_id: 'person1',
          display_name: 'Example One',
          similarity: 0.81,
          source: 'auto',
          has_embedding: true,
        },
        {
          cluster: 'SPEAKER_01',
          speech_s: 5,
          speaker_id: null,
          display_name: null,
          similarity: 0.2,
          source: 'auto',
          has_embedding: true,
        },
      ],
      lines: [
        {
          idx: 0,
          start_s: 1,
          end_s: 3,
          started_at: '2026-11-03T17:30:01Z',
          cluster: 'SPEAKER_00',
          text: 'did the package come',
        },
        {
          idx: 1,
          start_s: 65,
          end_s: 67,
          started_at: '2026-11-03T17:31:05Z',
          cluster: 'SPEAKER_01',
          text: 'yes, by the door',
        },
      ],
    },
  ],
};
