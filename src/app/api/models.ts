// Mirrors tnwks-transcriber's web API (transcriber/web.py, /api/openapi.json).

export interface DaySummary {
  day: string; // yyyy-mm-dd, in the API's time zone
  recordings: number;
  audio_s: number;
  pending: number;
  lines: number;
}

export interface Cluster {
  cluster: string; // diarization label within one clip, e.g. SPEAKER_00
  speech_s: number;
  speaker_id: string | null;
  display_name: string | null;
  similarity: number | null;
  source: 'auto' | 'manual';
  has_embedding: boolean;
}

export interface Line {
  idx: number;
  start_s: number;
  end_s: number;
  started_at: string;
  cluster: string | null;
  text: string;
}

export type RecordingStatus = 'pending' | 'processing' | 'done' | 'failed';

export interface Recording {
  id: string;
  camera: string;
  started_at: string;
  ended_at: string;
  duration_s: number;
  status: RecordingStatus;
  error: string | null;
  has_audio: boolean;
  clusters: Cluster[];
  lines: Line[];
}

export interface Summary {
  day: string;
  created_at: string;
  model: string;
  input_lines: number;
  truncated: boolean;
  content: string; // plain text, shown as text (never as HTML)
}

export interface Day {
  day: string;
  timezone: string;
  recordings: Recording[];
  summary: Summary | null;
  /** False when the transcriber has no LLM configured. */
  summaries_enabled: boolean;
}

export interface Speaker {
  id: string;
  display_name: string | null;
  samples: number;
  clusters: number;
  minutes: number;
}

export interface SearchHit {
  started_at: string;
  camera: string;
  speaker: string;
  display_name: string | null;
  text: string;
  recording_id: string;
  cluster: string | null;
}

export interface Relabeled {
  relabeled: number;
}
