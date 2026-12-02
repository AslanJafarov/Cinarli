# Çınarlı Park

Next.js 16.3.5 / React 19 marketing site with AZ, RU and EN content and a password-protected admin panel at `/admin`.

## Local development and checks

Use Node **24** (the version the cPanel app runs; CI uses the same major) and the committed lockfile.

```sh
npm ci
# Copy .env.example to .env.local and set local credentials if admin access is needed.
npm run dev
```

Verification uses Node's built-in test runner, with no added test dependencies:

```sh
npm run lint
npm run build
npm test
```

Build before `npm test`: the HTTP regression starts the production build with temporary runtime credentials. Tests create and remove only their own temporary data directories. They cover phone/CSV/calculator logic, content validation, save conflicts, corrupt files, lead deduplication, body limits, throttling and runtime admin authentication. Browser interaction evidence is recorded with the audit fixes.

## Configuration

See [.env.example](.env.example). Never commit real credentials or server data.

- `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`: runtime admin credentials. Generate a long random session secret. Rotating it invalidates existing sessions; changing the password alone does not. Missing credentials disable login.
- `DATA_DIR`: absolute writable persistent path, outside application releases; contains `site.json`, `leads.json` and `uploads/`. Local default is `./storage`. Missing public content retains the existing sample fallback. Invalid stored JSON blocks writes and must be recovered before editing.
- `NEXT_PUBLIC_SITE_URL`: canonical HTTPS origin, currently defaulting to `https://chinarlipark.az`. Confirm the host's preferred hostname and set it **before building**.
- Sales phone and WhatsApp links are edited in the admin panel (Əlaqə → Satış ofisi and Footer). The sample placeholder number from `src/data/mock.js` is never shown publicly, so call/WhatsApp buttons stay hidden until a real number is saved.
- **Under construction ("Tikinti rejimi")**: a switch at the top of the admin panel. While on, `src/proxy.js` answers every public request with the construction page (`src/app/maintenance`, texts editable under Sayt mətnləri → Ümumi) and status 503, so search engines treat it as temporary. A browser with an admin session keeps seeing the real site, which is how changes are checked before reopening; those pages show a red "Sayt bağlıdır" note (`SiteClosedBanner.jsx`, driven by the `cinarli_site_closed` cookie the proxy sets) with a "view as visitor" link (`?view=visitor` shows one page as visitors see it). The flag is `maintenance.json` in `DATA_DIR`, separate from content, and takes effect on the next request. The callback form stays available to visitors.
- `TRUSTED_CLIENT_IP_HEADER`: only set after confirming the reverse proxy overwrites or appends the client address and direct access to Node is blocked. The last address is used. When absent/invalid, lead intake uses one shared bucket rather than trusting user-supplied forwarding headers. Defaults: five attempts/minute, 16 KiB body, 60-second duplicate window for the same phone/source/apartment.
- `LEADS_SHEET_URL`, `LEADS_SHEET_SECRET`: optional. Every lead is also appended to a Google Sheet through an Apps Script web app; [docs/google-sheets.md](docs/google-sheets.md) has the sheet setup and the script. `leads.json` stays the source of truth: a lead the sheet did not confirm keeps no `sheetSyncedAt`, and the admin panel's "Google Sheets" button sends such leads again (the script skips ids it already has).

**Serving constraint:** JSON writes and lead limiting coordinate within one Node process. Confirm Passenger runs exactly one serving process, without overlapping writers during restarts, before production activation. Rate counters reset on restart. Retaining multiple processes requires revisiting storage coordination and limiting.

## Location map

The location section uses the saved project entrance and the saved destination pins from Admin → Sayt mətnləri → Yerləşmə. The displayed walking times are the project's manually entered estimates, identified as such in AZ/RU/EN. Place names, pins and estimates are never replaced by an automatic nearest-place search.

The custom map uses the actual Google Maps JavaScript API with its normal roadmap appearance, standard controls and visible attribution. Selecting a place requests a Google walking path for the exact saved endpoints, draws the familiar blue walking dots and places the saved project estimate in a badge on the path. Google's calculated duration is not edited or presented as the project estimate. Google route warnings are displayed when supplied.

Set `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` in `.env.local` before building the local preview. A Google Maps Demo Key can be obtained with an eligible personal Google account without billing information: <https://developers.google.com/maps/documentation/javascript/demo-key>. It is for prototyping only. Production needs a standard billing-enabled key with Maps JavaScript API and Routes API enabled, website-referrer restrictions and API restrictions. `NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID` is optional for the preview; it defaults to Google's `DEMO_MAP_ID`. Public variables are embedded during the build, so changing them requires rebuilding, including in CI.

The map loads only when the location section approaches the viewport. Only a selected walking path is requested, with a short-lived cache in that browser map instance. Moving either saved pin produces a new request; stale responses from a previously selected place are ignored. A route failure leaves the actual map and destination pin visible, with a notice and external directions link rather than a fabricated path.

Without a key, or if the browser cannot initialize the map, the section falls back to a real Google location embed with the selected pin. That fallback cannot show a custom badge on a route. The external Google Maps walking-directions link uses the same saved endpoints and shows Google's own calculation.

For production, save the standard billing-enabled key in the GitHub repository secret `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`; the deployment build requires it and embeds it in the public browser bundle. Restrict the key to the required Maps APIs and the site's allowed referrers (`https://chinarlipark.az/*` and `https://www.chinarlipark.az/*` if that hostname is used). An optional repository variable `NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID` selects your map ID. Changing either value requires a new deployment. Neither `.env.local` nor any private server credentials belong in Git.

## cPanel / Passenger deployment

The site is a cPanel Node.js app (Setup Node.js App): application root `repositories/Cinarli`, startup file `server.js`, Node 24, production mode. `DATA_DIR` points at `/home/chinrlfh/cinarli-data`, outside the app folder, so deployments never touch saved content, leads or uploads. The admin credentials are environment variables on that screen.

**Deploying (automatic):** push to `main`. GitHub Actions (`.github/workflows/ci.yml`) runs lint, build and tests, then builds the site on GitHub's Linux runner and copies the finished `.next` folder to the server over SSH, checks the server out at the same commit, updates `node_modules`, swaps the build in and restarts Passenger. In addition to the Maps configuration above, this needs the repository secret `DEPLOY_SSH_KEY`: the private half of an SSH key generated and authorized in cPanel → SSH Access → Manage SSH Keys. Without the SSH key the deploy job reports "skipped"; without the Maps key it fails before changing the live server. The build cannot run on the host itself: the account's 2 GB cap kills `next build`.

**Deploying (cPanel button, not recommended):** Git Version Control → Manage → Pull or Deploy → *Deploy HEAD Commit*. `.cpanel.yml` uses the app's own Node environment to update `node_modules` in place, build into `.next-build`, and only after a successful build move it to `.next` (the last good build is kept as `.next-previous`). It then touches `tmp/restart.txt`, which makes Passenger restart the app on the next request. A failed install or build stops before the swap, so the site keeps serving the previous build and all data stays untouched. To roll back the build only, swap `.next` and `.next-previous` back and touch `tmp/restart.txt`.

If the deploy task reports that `npm` or the activate script is not found, the Node environment path differs from `/home/chinrlfh/nodevenv/repositories/Cinarli/24/bin/activate`; copy the exact path shown at the top of the Setup Node.js App edit screen into `.cpanel.yml`.

**Manual alternative** (cPanel → Terminal), the same steps `.cpanel.yml` automates:

```sh
cd ~/repositories/Cinarli && git pull && source ~/nodevenv/repositories/Cinarli/24/bin/activate \
  && npm install --no-audit --no-fund \
  && rm -rf .next-build && NEXT_DIST_DIR=.next-build NEXT_BUILD_CPUS=1 npm run build \
  && rm -rf .next-previous && (test ! -d .next || mv .next .next-previous) && mv .next-build .next \
  && mkdir -p tmp && touch tmp/restart.txt && echo DEPLOYED
```

Two host constraints shaped these steps: the account is capped at 2 GB, so the build must run with one worker (`NEXT_BUILD_CPUS=1`) or it is killed at "Collecting page data"; and the host's glibc is too old for Next's native SWC binary, so the build falls back to the slower WASM one (the warnings about `GLIBC_2.29` are expected).

After each deployment check `/`, `/admin/login` (the password form must render), a login, and that saved content, photos and leads are still there. For code rollback, deploy the previous commit the same way; keep the same `DATA_DIR`. Never restore an old `leads.json` merely to roll back code.

The approved November 27 spreadsheet corrections also update admin-saved content on the first production startup. Before accepting requests, `server.js` applies migration `2026-11-27-excel-copy-v1`: it checks the expected old wording, validates the proposed content, and saves an exact copy of the original `site.json` under `DATA_DIR/backups/site-before-2026-11-27-excel-copy-v1-<id>.json`. The migration preserves apartment identifiers and numbers, areas, prices, construction percentages, contacts, media, leads and maintenance settings. Privacy-policy links and the cookie notice remain deferred.

The update increments the content revision and records its ID in `site.json` under `appliedMigrations`. Later restarts leave subsequent admin edits alone. Unexpected source wording or a failed backup leaves the saved content unchanged and logs `[content] Excel copy update skipped` for review; the site still starts. A code rollback does not roll back saved content. If a content rollback is needed, stop content writes and restore the corresponding `site.json` backup only, keeping current leads and uploads.

TLS is a host task: renew the certificate/full chain for both hostnames, verify HTTPS, then redirect HTTP and the alternate hostname to the canonical HTTPS origin. Test admin paths and query preservation. Configure renewal and add HSTS only after HTTPS is verified.

## Backup and recovery

With writes stopped, take a timestamped copy of the entire `DATA_DIR` (including uploads). Store backups outside release directories with restricted access. Rehearse restoration to a separate temporary directory and test it with the candidate before relying on a backup.

If a JSON file is corrupt, preserve its bytes and recover from a known-good copy with writes stopped; do not replace it with `[]` or `{}`. Reconcile any leads received since the backup. A stale admin save keeps the draft: export its JSON, reload the latest content, and merge the affected sections before saving again.

[AUDIT.md](AUDIT.md) records the original findings and implementation evidence; [FIX_PLAN.md](FIX_PLAN.md) defines the agreed scope. Production TLS, contact verification, process/proxy settings and a host deployment rehearsal remain external checks.
