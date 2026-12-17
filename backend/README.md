# tagtag API

Production stores application records in the private `tagtag.documents` table in Tokyo Supabase Postgres. The API and daily cleanup job both read `TAGTAG_DATABASE_URL` from Google Secret Manager. The database login has access only to the application schema. Firebase Authentication still verifies Apple and Google sessions, and the original Firebase UID identifies owners and collectors. AR maps and artwork stay in private Google Cloud Storage. Firestore is retained as the pre-cutover snapshot and for emulator tests.

Initialize the Postgres schema with `src/database.sql`. Use the Tokyo transaction pooler with the published Supabase CA bundled in `src/supabase-root.crt`. Never route production back to the Firestore snapshot without reconciling writes made in Postgres.


Node 22+ service for the shared sticker map. Cloud Run can build the included Node 24 Dockerfile. The service starts only when `GOOGLE_CLOUD_PROJECT`, `TAGTAG_MAP_BUCKET`, and `FIREBASE_API_KEY` are set. Firebase Authentication, Firestore, and private Cloud Storage use application default credentials. `FIREBASE_API_KEY` is the public Firebase web API key used by the operator sign-in page and the requesting user's own `accounts:delete` call. `FIREBASE_AUTH_DOMAIN` is optional and defaults to `<PROJECT_ID>.firebaseapp.com`. Do not put service account keys or user tokens in the repository.

## Local verification

```sh
cd backend
npm ci
npm test
cd ..
npx --yes firebase-tools@14.21.0 emulators:exec --only auth,firestore,storage --project demo-tagtag 'cd backend && npm run test:emulator'
```

`npm test` uses an injected adapter and real HTTP listener. The emulator command uses Firebase Auth tokens and Firestore transactions with the production adapter. The emulator substitutes only the signed Storage transport, which the Storage emulator does not implement as Google Cloud Storage V4 URLs. The API tests cover authorization, note isolation, input bounds, retries, races, quotas, blocks, moderation, deletion, map URL gates, and custom design storage and visibility.

The Storage emulator verifies design object writes, thumbnail reads, and account cleanup. It does not enforce Cloud Storage's `ifGenerationMatch: 0` conditional write in an overwrite probe, so it cannot verify that production-only storage guarantee. The HTTP tests exercise concurrent finalize requests with changed upload bytes and assert that the saved artwork stays immutable. Verify the conditional write against a private Cloud Storage test bucket before live deployment.


## Deploy

Deploy `firebase.json`, `firestore.rules`, `storage.rules`, and `firestore.indexes.json` from the repository root to the dedicated Firebase project. The direct client rules deny all reads and writes; the API uses IAM. The map bucket must have uniform bucket-level access and no public principal grant.

```sh
firebase deploy --only firestore:rules,firestore:indexes,storage --project <PROJECT_ID>
gcloud run deploy tagtag-api --source backend --project <PROJECT_ID> --region asia-northeast1 \
  --service-account <RUNTIME_SERVICE_ACCOUNT> --min-instances 0 --max-instances 1 \
  --allow-unauthenticated \
  --set-env-vars GOOGLE_CLOUD_PROJECT=<PROJECT_ID>,TAGTAG_MAP_BUCKET=<PRIVATE_MAP_BUCKET>,FIREBASE_API_KEY=<PUBLIC_FIREBASE_API_KEY>
```

Nearby search scans all matching cell pages before returning the closest 100 visible stickers. For a complete book, start with `GET /v1/collection?limit=100` and send each `nextCursor` as `cursor` until it is null. Pages use collection document ID order. Sort the completed book by collection time and retain the old cache if any page fails. Legacy requests without parameters receive all entries in chronological order.

Explore accepts fresh location fixes up to 5,000 metres accuracy for `/v1/nearby`, with its 2 km search radius unchanged. AR recovery and collection accept accuracy up to 5,000 metres and permit distance to the sticker up to measured accuracy plus 100 metres. Collection still requires a valid five-minute discovery and tracked AR sticker tap in the client. Automatic publication retains 100-metre accuracy. All fixes retain the 30-second freshness limit. The collection response includes `isNew` so the client can show a first-collection celebration without a separate collection-list request. Deploy the backend before distributing the updated client.

The Cloud Run service accepts anonymous `/v1/nearby` and `/health`; every other `/v1` route verifies a Firebase ID token, including revocation. Grant the runtime service account `roles/datastore.user` on the project, `roles/storage.objectAdmin` on the private map bucket, `firebaseauth.users.get` through a custom project role, and `iam.serviceAccounts.signBlob` on itself for V4 signed URLs. A broader self-scoped `roles/iam.serviceAccountTokenCreator` also provides signing. It does not need Firebase Auth admin or user deletion permission. Enable the Identity Toolkit and IAM Service Account Credentials APIs.

Run cleanup as a Cloud Run job using the same image, service account, and environment variables. Set command to `node` and arguments to `src/cleanup.js`; schedule it at least hourly with Cloud Scheduler and a service account permitted to run that job. The worker removes pending publications older than one hour, abandons unfinished design uploads after one hour, sweeps unreferenced design assets, removes expired discovery sessions, and processes account tombstones whose Firebase Auth user no longer exists. The asset sweep also recovers from a finalize process that stops during account or design deletion. If the user has just deleted Auth but cleanup is unavailable, `DELETE /v1/account` returns `{ok:true,cleanupPending:true}` and the tombstone hides their stickers and notes immediately. An Auth token requiring recent login returns `401 recent_login_required` before any content is removed.

### Design deployment verification — 2026-09-26

In `tagtag-tokyo-2026` (`asia-northeast1`), API revision `tagtag-api-00003-75l` is deployed, both `designs(status, createdAt)` and `designs(ownerId, status)` indexes are `READY`, and the `tagtag-cleanup` job uses the exact API image. NFT minting remains disabled. The fresh backend suite passed 68 tests with one emulator test skipped.

Unauthenticated `GET /v1/designs` returned `401`, confirming the authentication boundary. The dedicated synthetic-user smoke could not reach authenticated listing or upload: IAM `signJwt` returned `403` before Firebase sign-in, so no test account or content was created. Authenticated listing, design prepare/upload/finalize, and unpublished publication prepare remain unverified in production. Re-run that smoke with an authorized test-signing identity or another dedicated test credential; do not treat the unauthenticated `401` as proof of the design route or change IAM solely to bypass this check.

## Upload and data

`prepare` returns a five-minute signed PUT URL for `pending/<id>` and exactly two required headers: `Content-Type: application/octet-stream` and `x-goog-content-length-range: 1,16777216`. Send the raw binary map with both headers. Cloud Storage enforces the header's 16 MiB bound. `finalize` checks the exact declared byte length and content type, then copies the specific uploaded generation into private `maps/<id>` before publishing. Recovery issues a five-minute signed GET URL only after token, publication, block, and 100 m checks. The AR tap remains a client gameplay gate, not proof of physical presence.

Firestore collections:

| Collection | Contents |
| --- | --- |
| `stickers` | Pending/published/withdrawn/removed sticker, private note and placement fields |
| `collections` | User and sticker IDs with collection time; note resolved on each sync |
| `discoveries` | User-bound, sticker-bound, five-minute sessions |
| `blocks` | User/author pairs |
| `reports` | One report per reporter/sticker with moderation state |
| `quotas` | Per-user UTC-day publication counts (100 new publications per day) |
| `accounts` | Deletion tombstones and cleanup state |
| `designs` | Private owner, immutable operation, decoded dimensions, lifecycle and publication references |
| `designQuotas` | Per-user UTC-day design creation counts |
| `designCounts` | Per-user active design count |

Each user may prepare up to 100 new publications per UTC day (including unfinished attempts); retries of the same operation do not consume another slot. The nearby response maps only public summary fields. Publication operation IDs and collection IDs are deterministic per user, so retries do not duplicate them. A retry can use a fresh location within 100 m of its first placement; the original coordinate stays fixed. Text bounds are in the shared API contract. The built-in filter rejects configured spam or abuse phrases; add comma-separated phrases with `TAGTAG_BLOCKED_PHRASES` at deployment.

### Custom designs

`POST /v1/designs/prepare` accepts `{operationId,name,kind,imageBytes,width,height}` with `kind` `image`, `ai`, or `polaroid`. It returns `{id,uploadUrl,uploadHeaders}`. Upload the final PNG as a raw PUT with exactly the returned headers, then call `POST /v1/designs/:id/finalize` to receive `{design}`. `GET /v1/designs` returns the signed-in owner's ready designs as `{items}`; `DELETE /v1/designs/:id` archives the library entry. Prepare and finalize retries preserve the operation's identity and final artwork. An abandoned upload's operation ID stays reserved.

If prepare retries an archived or abandoned design with the same payload, the API returns `409 design_expired`. A changed payload with the same operation ID remains `409 conflict`. Clients may use `design_expired` to retry retained pixels under a fresh operation ID.

The PNG must be at most 5 MiB with a longest edge of 1024 pixels. Finalize checks the stored byte count and MIME type, decodes the image with a one-megapixel limit, checks the declared dimensions, strips metadata by re-encoding, and stores a separate thumbnail at most 256 pixels on its longest edge. The server uses decoded dimensions for publication. Each user can prepare 20 designs per UTC day and hold 100 active designs. The API stores final artwork and thumbnails in private `designs/<id>/` objects and returns five-minute signed read URLs only with a permitted design or visible publication/collection response. A previously issued URL stays valid until its five-minute expiry. Withdrawal keeps collected access; moderation removal suppresses collection artwork URLs. Archived assets remain while any publication references them. Account deletion removes all owned designs and assets.

Publication prepare accepts exactly one `presetId` or `designId`; the latter must name a ready design owned by the publishing account. Design summaries add `designId`, `artworkWidth`, `artworkHeight`, `artworkUrl`, and `thumbnailUrl`; preset summaries retain their existing fields. Deploy Firestore composite indexes for `designs(status, createdAt)` and `designs(ownerId, status)` with the backend before enabling client uploads.

One instance limits all `/v1` calls to 120/min per observed IP, nearby to 30/min per IP, recover to 20/min per user, reports to 10/hour per user, and collection/authored reads to 60/min per user. Responses use `429 rate_limited`. These in-memory limits reset on restart and are not a global cost cap. Keep max instances low, set budget alerts, and monitor Firestore reads and Storage egress.

### Map-confirmed publishing

Clients can send `locationConfirmed: true` and a separate `confirmedLocation`
pin on publication prepare and finalize. The API accepts a fresh measured fix
up to 5 km accuracy only when the confirmed pin lies inside its uncertainty
radius plus 100 m. It stores the pin and private measurement provenance
separately, preserves that pin across retries, and keeps discovery/collection
gates unchanged. Deploy this backward-compatible API before distributing the
map-confirmation client. See the [contract](../docs/plans/tagtag-api-contract.md).
