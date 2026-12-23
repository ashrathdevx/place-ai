# Personal DSA Universe — review build

The ordinary Visualize navigation opens the original six-card catalogue at /visualize (also available at /visualize?view=catalog). The DSA Universe remains available at /profile?tab=universe and /visualize?view=universe. All normal topic routes are preserved. The new universe links to all 22 existing cinematic simulations.

## Implemented in the local-first review
- Profile overview: identity, real activity, six/weekly heatmap metrics, real progress and resume preview.
- DSA universe: seven connected worlds, search, map/list view, topic status, related-concept links, mobile list.
- Notebook: create, edit, duplicate, delete, search and reopen executed examples, including cinematic comparison and supported custom C++, and classic trace/compare configurations. Browser limit: 40 examples; no silent eviction.
- Learning Replay: most recent 30 sessions, resume exact compatible step or rebuild from start, versioned trace data. This is deterministic trace replay, not a screen recording.
- Revision Radar / Navigator: prioritize low assessment scores, older mastery and active concepts; rule-based recommendation with explanations, no LLM service.
- Universe Evolution: topic/world status and semantic colours, linked progress.
- Profile Settings: existing identity/photo settings plus playback speed, reduced motion and default narration.
- Developer Passport: explicitly exported text learning record, optional display name; no public or verified credential.

## Data and limitations
Production Netlify is a static export. The existing login UI does not implement real authentication; the editable profile and old quick-check scores are local. This implementation keeps learning data on the same device, not account-bound and not cross-device. It does not upload notes, code, output, profile data or activity. Existing profile fields and photo/resume storage remain unchanged.

Mastery requires viewing every trace step and a recent score at least 80% on an assessment with >=3 questions. Finishing a trace or opening a lesson alone is not mastery. Low scores or mastery older than seven days trigger revision. Only curated cinematic concept keys appear in the mastery map; other classic topics remain accessible and can save and replay trace examples. Custom code is never graded as a curated concept.

Activity records focused visible interaction time between steps, capped at 45 seconds per interval; this is an estimate, not total dwell time. Day/streak display uses the configured profile timezone when valid. Storage is local and has a finite quota; a failed save does not claim success.

The initial release is suitable for review only until full browser/deployment checks pass. Future stage: implement real auth with server-enforced per-user data ownership, durable database migrations, sync/conflict and data deletion/export, authenticated practice evidence, optional public passport publishing with user-controlled visibility, and an opt-in LLM navigator if desired. Do not treat client-generated mastery as verified certification.

## Security and compatibility
Only supported interpreter code is restored; no eval or arbitrary execution added. User text is escaped or assigned using textContent. No credentials, third-party analytics or new paid service.
Existing shared classic URLs, normal navigation and lesson links preserved.

## Checks
Run:
- node --test tests/learning-universe.test.mjs tests/logic-studio-routing.test.mjs
- npm run build:arena
- node scripts/universe-browser-smoke.mjs (after installing the Playwright Chromium browser)
- npm run verify (may expose pre-existing TypeScript failures)

Browser smoke script covers notebook restoration, refresh, replay, profile preferences, classic trace capture, export and mobile width. Local execution in the connector workspace is blocked by the missing Chromium executable; verify on an installed browser or a Netlify deploy preview before merging.
