# Private similarity review
Run with Node 24.18+, project dependencies and a read-only judge DATABASE_URL in a trusted operator shell. Keep output private.

    node integrity/similarity.mjs PROBLEM_SLUG CONTEST_SLUG
    node integrity/similarity.mjs PROBLEM_SLUG --practice
    node --test tests/similarity.test.mjs

Optionally append a starter source file path to exclude matching starter windows. Only use a template shared by the reviewed cohort. Latest accepted non-custom submission per user per language. No writes, no external service, no automatic sanctions. Stops above 200 entries or 1.5 MB total.

Review candidates share at least 85% Dice similarity over distinct 12-token windows after heuristic comment removal and identifier normalization. Entries with under 40 windows are skipped. This initial threshold is uncalibrated. Python indentation, unusual literals, common solutions and library code can mislead. Review the two submission IDs privately alongside the starter and problem constraints before drawing conclusions. No matches does not prove originality.

Local synthetic tests cover scoring and SQL selection with SQLite. PostgreSQL integration remains unverified. This is an on-demand CLI, not a scheduled or browser check.
