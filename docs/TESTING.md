# Testing report — 23 December 2026

## Checks completed in this editing session
- `node scripts/validate.mjs`: passed (`Legal content structure OK`).
- `node scripts/report.mjs`: passed; source register and review-status report regenerated.
- JSON integrity: 26 records, 64 searchable department/public-institution categories, no duplicate record IDs.
- `npm run build` / `npm test`: not independently run in this session because `npm ci` did not complete in the environment (dependency download timed out; offline install reported a missing cached package).
- TypeScript check: not completed; global `tsc` could not resolve `vite/client` because project dependencies were unavailable.
- `npm run sync:release`: expected to remain blocked by the two records still marked `needs-legal-review` (`crpc-22a` and `medical-sd`).

## Still requires a developer/device environment
- Install dependencies with `npm ci`, then run `npm test` and `npm run build`.
- Build/sync Android with Android Studio and the Android SDK.
- Test APK on a real Android phone, including cold start in airplane mode, Urdu RTL, search, saved rights and hardware back.
- No claim is made here that an APK/AAB or a phone test passed.
- Search logic (`src/search.ts`) was independently transpiled with the available global TypeScript compiler and exercised with Node: 19 department aliases (including English, Urdu, Roman Urdu and multiword department searches) resolved, and all 64 department pages returned the shared Article 4 and Article 25 constitutional protections.
