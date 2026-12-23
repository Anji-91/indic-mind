# Pilot deployment

Use Node.js 24 or 26 and a Next.js host. Reading pages are prerendered. The POST endpoints at `/api/pilot/` and `/api/community/` need a running server. Old copies of `out/` cannot collect responses.

## Local rehearsal

Run `npm ci`, `npm run pilot:setup` and `npm run dev`. The setup script creates a private .env.local once and never overwrites it. It creates separate random keys for local owner access and data hashing. Copy only the value of PILOT_ADMIN_KEY into /owner/. Keep this file out of source control. The server opens .pilot.sqlite on the first accepted request. Local results stay separate from production.

## Public environment

1. Use an approved revision of the project. In the Vercel project settings choose the Next.js framework, npm run build, Node.js 24 and the default output directory. Remove any previous out override in project settings. Leave the pilot workbook in data/drafts out of deployments.
2. Attach a managed [PostgreSQL database on Vercel](https://vercel.com/docs/postgres). Use a dedicated database and a pooled DATABASE_URL with certificate verification. The database role needs permission to create the im_ tables and indexes on first access and to read and update those tables thereafter. Do not share production data or keys with previews. The function region is set to Singapore (sin1) to match the proposed database.
3. Generate two independent 32-byte random secrets in your password manager. Configure PILOT_ADMIN_KEY for dashboard access and PILOT_SECRET for hashing event identifiers. Set both as server-only environment variables. Leave PILOT_SQLITE_FILE unset on Vercel. The API responds with 503 if configuration or storage is missing. Changing PILOT_SECRET invalidates existing member keys and sessions. See [community operations](COMMUNITY.md).
4. Use HTTPS. Restrict /owner/ further at the hosting layer where available. Apply edge rate limits to POST /api/pilot/. Allow the same trailing slash in proxy rules and preserve the original host and origin. Do not record request bodies or authorization headers in proxies, error tools or analytics. The in-app abuse limiter assumes Vercel supplies the client address. Outside Vercel it shares a single bucket for local testing.
5. In staging, open /owner/ first to initialise the schema. Use separate test browser profiles to check that declining counting still allows community membership and feedback. Verify repeated page loads on the same day count once, the workbook flag updates, and an invalid owner key fails. Confirm production reporting on its own empty database before inviting people.
6. Review content, rights, public contact information, privacy wording, provider retention, backups and deletion procedures before opening a public pilot. The knowledge validator covers only the original pack. Review the additional editorial readings and exercises separately.

## Release checks

```sh
npm run typecheck
npm run test:readings
npm run test:pilot
npm run test:python
npm run validate:pack
npm run build
python scripts/check_static_output.py
python scripts/check_public_safety.py
node scripts/check-performance.mjs
```

The pilot tests normally use in-memory SQLite. PILOT_TEST_DATABASE_URL is for a fresh disposable PostgreSQL database only. The tests advance dates and expire data.

For local Chromium testing, install Python Playwright and its Chromium browser. After building, run a dedicated local server from a fresh PowerShell session with these test-only settings. Never use this dummy owner key for a deployed environment.

```powershell
$env:DATABASE_URL=""
$env:PILOT_SQLITE_FILE=":memory:"
$env:PILOT_ADMIN_KEY="local-test-only-000000000000000000000"
$env:PILOT_SECRET=[guid]::NewGuid().ToString()
node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3211
```

In another terminal run `python scripts/check_notebook_and_header.py` and `python scripts/check_social.py`. Stop the server and close the test shell when finished.

## Reading the dashboard

Open /owner/ using the private key. Use Refresh for current results and Lock dashboard when done. The last 30 dates are India calendar days, including today. A zero can also mean the site was offline, declined tracking or had no configured database.

- Readers count distinct consenting browser IDs on each date. Opening the owner page does not record a visit.
- Returning counts a browser seen on any earlier retained date. Also yesterday is the consecutive-day subset. To estimate one-day retention for a completed day, divide its consecutive count by the previous day’s readers, skipping zero denominators.
- Workbook visits count consenting browsers that opened the workbook that day.
- The former purchase interest endpoint now returns HTTP 410.
- Feedback shows the latest 100 retained messages. Deleting a message removes it from the live database. It does not erase copies in provider backups.

Use the reader interview protocol in LAUNCH.md to learn why someone returned. Actual paid demand requires a separate purchase test.
