import { Cluster } from '../api/models';
import {
  clusterLetter,
  clusterName,
  formatDuration,
  formatOffset,
  speakerName,
  swatch,
} from './labels';

const cluster = (over: Partial<Cluster> = {}): Cluster => ({
  cluster: 'SPEAKER_01',
  speech_s: 4,
  speaker_id: null,
  display_name: null,
  similarity: null,
  source: 'auto',
  has_embedding: true,
  ...over,
});

describe('labels', () => {
  it('letters unlabeled clusters by their index', () => {
    expect(clusterLetter('SPEAKER_00')).toBe('A');
    expect(clusterLetter('SPEAKER_01')).toBe('B');
    expect(clusterLetter('SPEAKER_30')).toBe('31');
    expect(clusterLetter(null)).toBe('?');
  });

  it('names a cluster by its person, else as unknown', () => {
    expect(clusterName(cluster(), 'SPEAKER_01')).toBe('Unknown B');
    expect(clusterName(cluster({ speaker_id: 'person1' }), 'SPEAKER_01')).toBe('person1');
    expect(clusterName(cluster({ speaker_id: 'person1', display_name: 'Example' }), 'x')).toBe(
      'Example',
    );
    expect(clusterName(undefined, 'SPEAKER_02')).toBe('Unknown C');
    expect(speakerName({ id: 'person2', display_name: null })).toBe('person2');
  });

  it('keeps one swatch per person across clips', () => {
    const a = swatch(cluster({ speaker_id: 'person1', cluster: 'SPEAKER_00' }), 'SPEAKER_00');
    const b = swatch(cluster({ speaker_id: 'person1', cluster: 'SPEAKER_03' }), 'SPEAKER_03');
    expect(a).toBe(b);
    expect(a).toBeGreaterThanOrEqual(0);
    expect(a).toBeLessThan(8);
  });

  it('formats durations and offsets', () => {
    expect(formatDuration(42)).toBe('42s');
    expect(formatDuration(125)).toBe('2m 5s');
    expect(formatDuration(3720)).toBe('1h 2m');
    expect(formatOffset(65.9)).toBe('1:05');
    expect(formatOffset(-3)).toBe('0:00');
  });
});
