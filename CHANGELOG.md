# Changelog

Notable changes to this repository, newest first. Each PR adds a Changie
fragment under `.changes/unreleased/`; merging to `main` releases them.

## v0.1.0 - 2026-11-03

### Added

* First release: the transcriber frontend. Days, each day's clips with seekable audio and the diarized transcript (click a timestamp to play from it), per-voice playback and labeling (an existing person or a new one; the transcriber re-matches every clip), the people list (add, rename, delete) and full-text search. nginx image with an SPA fallback, immutable bundle caching and a strict CSP.
