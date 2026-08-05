# Money Recorder

Personal, mobile-first money recording PWA.

## Current Scope

Phase 1 creates the lightweight application foundation:

- Vite + React + TypeScript
- Mobile-first PWA shell
- Local-first architecture placeholder
- Mock invoice sync boundary
- Unit and smoke test setup
- GitHub Actions foundation

## Architecture

- **Client:** React PWA optimized for mobile browsers.
- **Storage:** IndexedDB in later phases; Phase 1 keeps typed boundaries only.
- **Invoice sync:** Adapter-based provider. Phase 1 uses a mock provider so official Taiwan e-invoice API approval does not block development.
- **Backend:** Not required for Phase 1. A server/API layer will be added only if official invoice API credentials, secrets, scheduled jobs, or fixed network requirements demand it.
- **Testing environment:** Project-local dependencies and CI runners, avoiding global machine state.

## Commands

```bash
npm install
npm run dev
npm run build
npm run test
npm run test:e2e
```

On Windows PowerShell with script execution restrictions, use `npm.cmd` instead of `npm`.
