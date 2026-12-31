# Changelog

Notable changes to this repository, newest first. Each PR adds a Changie
fragment under `.changes/unreleased/`; merging to `main` releases them.

## v0.3.0 - 2026-12-31

### Changed

* The repository setup follows app-repo-template v0.24.0

## v0.2.0 - 2026-11-03

### Added

* Day summaries: a summary panel on each day. "Summarize this day" asks the transcriber for an LLM summary (overview, conversations, plans and to-dos with their quoted lines) and shows it; "Summarize again" regenerates it. The text is rendered as text, never HTML. Hidden when the transcriber has summaries off.

## v0.1.0 - 2026-11-03

### Added

* First release: the transcriber frontend. Days, each day's clips with seekable audio and the diarized transcript (click a timestamp to play from it), per-voice playback and labeling (an existing person or a new one; the transcriber re-matches every clip), the people list (add, rename, delete) and full-text search. nginx image with an SPA fallback, immutable bundle caching and a strict CSP.
