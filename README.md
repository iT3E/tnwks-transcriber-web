# tnwks-transcriber-web

The frontend for [tnwks-transcriber](https://github.com/iT3E/tnwks-transcriber):
each day's speech clips with their audio and diarized transcript, speaker
labeling, the people list and full-text search. An Angular app served as
static files by nginx; the transcriber's `web` container serves the JSON API
it calls under `/api` (same origin, routed by the ingress).

## Workflow

This repo follows the app-repo standard in
[iT3E/app-repo-template](https://github.com/iT3E/app-repo-template), with
CI from [iT3E/github-workflows](https://github.com/iT3E/github-workflows);
`AGENTS.md` has the short version.

- Changes go through PRs, never straight to `main`. Merge only when every
  check is green (`gh-merge-safe.sh <pr> iT3E/tnwks-transcriber-web`).
- `task precommit:init` installs the hooks: betterleaks, the privacy
  denylist (staged files, git identity, commit message) and prettier (after `npm ci`).
- Each PR adds a Changie fragment (`changie new`) or carries the
  `skip-changelog` label. Merging fragments cuts a release (`vX.Y.Z` tag,
  GitHub Release, image `:X.Y.Z`).
- Renovate keeps dependencies current. Patch, digest and non-0.x minor
  updates merge themselves once CI is green; majors wait for review on the
  Renovate Dashboard issue. Template releases arrive as their own
  `renovate/template` PRs.

## Pages

| Path               | What                                                                                                                                                                                                                                                                   |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/days`            | days with clips, newest first                                                                                                                                                                                                                                          |
| `/days/yyyy-mm-dd` | that day's summary (**Summarize this day** sends the transcript to the LLM; **Summarize again** regenerates it), then its clips: audio player, the voices in each clip, and the transcript. Click a timestamp to play from there; the line being played is highlighted |
| `/speakers`        | the people: add, rename, delete (their labels go back to unknown)                                                                                                                                                                                                      |
| `/search`          | full-text search; a hit links to its clip on its day                                                                                                                                                                                                                   |

### Labeling a voice

Each clip lists its diarized voices ("Unknown A", "Unknown B", or the person
it was matched to, with the match score). **Play voice** plays only what that
voice said in the clip. **Label** assigns it to an existing person or creates
one. The transcriber then adds it to that person's voiceprint and re-matches
every clip, past ones too, so labeling one clip often labels many.
**Remove label** undoes a label you set. Names live in the transcriber's
database only.

## Development

```bash
npm ci
npm start          # ng serve on :4200; /api is proxied to 127.0.0.1:8081 (proxy.conf.json)
task test          # what CI runs: lint, prettier, unit tests, build, then the image and its tests
```

Run the API locally with the transcriber image (`... tnwks-transcriber:<version> web`, see its
README) on port 8081, against a Postgres with pgvector.

- Angular 22.2.0 with signals, `httpResource` for reads, signal forms, OnPush, zoneless.
- Unit tests: Vitest (`ng test`), synthetic data only (`src/testing/fixtures.ts`).
- Lint: angular-eslint (`npm run lint`). Format: prettier (`npm run format`).

## Image

`Dockerfile` builds with Node and serves `dist/` from
`nginxinc/nginx-unprivileged` (uid 101, port 8080), read-only except `/tmp`
and `/var/cache/nginx`. `nginx.conf`: SPA fallback, `/healthz`, immutable
caching for the content-hashed bundles, no-cache for `index.html`, and a CSP
with no inline scripts (critical-CSS inlining is off in `angular.json` for
that reason). Framing for Home Assistant is set by the ingress.
`bin/image-test` checks all of it on the built image.
