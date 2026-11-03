import { Cluster, Speaker } from '../api/models';

/** "SPEAKER_01" -> "B": the clip-local letter for an unlabeled voice. */
export function clusterLetter(cluster: string | null): string {
  const n = cluster ? Number.parseInt(cluster.replace(/\D+/g, ''), 10) : Number.NaN;
  if (Number.isNaN(n) || n < 0) {
    return '?';
  }
  return n < 26 ? String.fromCharCode(65 + n) : String(n + 1);
}

export function speakerName(speaker: Pick<Speaker, 'id' | 'display_name'>): string {
  return speaker.display_name || speaker.id;
}

/** What to call a cluster: its person, or "Unknown B". */
export function clusterName(cluster: Cluster | undefined, label: string | null): string {
  if (cluster?.speaker_id) {
    return cluster.display_name || cluster.speaker_id;
  }
  return `Unknown ${clusterLetter(label)}`;
}

const SWATCHES = 8;

/** A stable swatch index: per person when labeled, per cluster when not. */
export function swatch(cluster: Cluster | undefined, label: string | null): number {
  const key = cluster?.speaker_id ?? `cluster:${label ?? ''}`;
  let h = 0;
  for (const ch of key) {
    h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  }
  return h % SWATCHES;
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  if (h) {
    return `${h}h ${m}m`;
  }
  return m ? `${m}m ${r}s` : `${r}s`;
}

/** Clip offset in seconds -> "1:05". */
export function formatOffset(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
