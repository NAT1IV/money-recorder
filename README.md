# Money Recorder

Personal, mobile-first money recording PWA.

## Current Scope

Phases 1-5 implement the lightweight personal app baseline:

- Vite + React + TypeScript
- Mobile-first PWA shell with service worker
- Local-first transaction storage with IndexedDB
- Manual income and expense records
- Mock invoice sync boundary and import flow
- JSON export/import backup
- Unit and mobile critical-flow smoke tests
- Security-focused GitHub Actions workflow

## Architecture

- **Client:** React PWA optimized for mobile browsers.
- **Storage:** IndexedDB for local-first personal records.
- **Invoice sync:** Adapter-based provider. Current implementation uses a mock provider so official Taiwan e-invoice API approval does not block development.
- **Backend:** Not required yet. A server/API layer will be added only if official invoice API credentials, secrets, scheduled jobs, or fixed network requirements demand it.
- **Testing environment:** Project-local dependencies and CI runners, avoiding global machine state.
- **Security posture:** npm install scripts disabled, dependency audit, dependency freshness report, CodeQL, secret scan, and PWA guardrail checks.

## Commands

```bash
npm install
npm run dev
npm run build
npm run test
npm run test:e2e
npm run check:security
npm run check:secrets
```

On Windows PowerShell with script execution restrictions, use `npm.cmd` instead of `npm`.
