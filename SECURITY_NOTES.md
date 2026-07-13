# Security notes — DecisionLab

## Local files (not committed)

- `.env.local` may be created by the Vercel CLI and can contain a short-lived `VERCEL_OIDC_TOKEN`.
- `.vercel/` stores project linkage metadata.

Both are covered by `.gitignore` (`.env*`, `.vercel`). **Do not commit them.**

## Verified during this pass

- No `.env`, credentials, or PEM files are tracked in git (`git ls-files` scan clean).
- Demo dataset is synthetic (`ops_decision_cases`) — no real personal data.

## Product boundary

DecisionLab is an offline simulation lab. It must not be presented as an automated production decision engine for individuals.
