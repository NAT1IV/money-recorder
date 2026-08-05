# Money Recorder Runbook

## Scope

This is a personal, local-first PWA. SRE checks stay lightweight and security-focused.

## Health Checks

- `npm run build` verifies the production bundle.
- `npm run test:e2e` verifies startup, manual transaction entry, and mock invoice import.
- `npm run check:security` verifies project security guardrails.
- `npm run check:audit` fails on high or critical dependency vulnerabilities.

## Recovery

1. If the app fails to load, rebuild with `npm ci && npm run build`.
2. If IndexedDB data looks wrong, export JSON before clearing browser site data.
3. Restore by importing a previously exported `money-recorder-backup.json`.
4. If a dependency update breaks tests, revert the dependency PR and keep the lockfile from the last passing commit.

## Security Notes

- Do not store official invoice API secrets in the PWA.
- Keep `.npmrc` with `ignore-scripts=true`.
- Treat dependency freshness warnings as review items, not automatic upgrade approval.
- Add a backend adapter only if official invoice API access requires secrets, scheduled sync, or server-side credentials.
