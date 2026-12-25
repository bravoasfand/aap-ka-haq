# آپ کا حق | Aap Ka Haq
Offline bilingual citizen-rights guide for people preparing to visit government departments and public offices.

## Run (Node 22+)
    npm install
    npm test
    npm run dev

## Android test build (needs Android Studio and SDK)
    npm run sync
    npx cap open android
Then run on a phone, or use Build > Build APK(s).

## Release
`npm run sync:release` rejects records marked `needs-legal-review`. `source-verified` means the cited official source was checked; it does not mean the simplified explanation or Urdu translation was lawyer-reviewed.

## Coverage
Current database: 26 records and 64 searchable department/public-institution categories. Search English, Urdu and Roman Urdu names. Searching a department also shows the general constitutional protections assigned to public-office interactions.

**Important:** department search coverage is not the same as complete legal coverage. A listed department may currently show only general constitutional protections and, where applicable, federal information-access rights. See `docs/LIMITATIONS.md` for verified additions and outstanding gaps.

## Content
Edit `content/*.json`, then run `npm run validate && npm run report`. Search is built locally from these JSON files at startup. No backend or online AI service is required.

The INTERNET permission was removed in V4. If the app shows a blank screen on a device, inspect the Android WebView/asset loading behaviour before changing permissions; do not assume INTERNET permission is the cause.
