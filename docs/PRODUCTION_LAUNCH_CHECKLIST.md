# tagtag production launch checklist

**Recommended status on 17 December 2026 — HOLD.** The first public iPhone release needs a confirmed app and backend pairing, a successful two-phone field test and App Store approval. This assessment uses repository evidence. Live infrastructure and App Store Connect status still need verification.

Copy this checklist into the release record. Name an owner for each role. Add dated evidence to each completed check and explain any item marked N/A. If the binary, backend or configuration changes, repeat the affected checks.

| Release record | Fill in before launch |
| --- | --- |
| Release lead | Name, launch window with time zone, storefronts, launch area |
| iOS and QA | Names, app commit, version (build), archive and TestFlight links |
| Backend on call | Name, API commit, image digest, revision, database, job versions, rollback revision |
| Privacy, safety and support | Names, public contact, escalation channel, coverage hours |
| Decision | HOLD / GO, approver, time, evidence links and open issues |

## 1. Resolve the release blockers

| Open question | Evidence and required decision |
| --- | --- |
| Where are live writes going? | `main` at `d25a3b5` uses [Firestore](../backend/README.md). Local `codex/remove-web3` at `55a243f` sets 0.3.0 (8) and documents Tokyo Supabase Postgres with Firebase identity. Confirm the database used by the **API and cleanup job** before deploying either. The latter branch falls back to Firestore if `TAGTAG_DATABASE_URL` is absent. |
| Which features ship? | The [committed client configuration](../Assets/Resources/Tagtag/ServiceConfiguration.json) disables NFTs on main. The [Tokyo rollout](NFT_TOKYO_ROLLOUT.md) records server-side minting. Confirm the actual archive, API flags, tagged URLs and scheduled workers together. |
| Which build reached testers? | The [beta record](BETA_DISTRIBUTION.md) records upload of 0.2.0 (2) from `6522602`, without confirmed tester distribution. The [device log](DEVICE_VERIFICATION.md) records installation and launch. Identify the exact candidate in App Store Connect and obtain fresh interactive results. |
| What could block review? | [Store screenshots](app-store/README.md) contain fixtures. The [identity bridge](../Assets/Plugins/iOS/TagtagIdentity.mm) returns an Apple ID token and nonce. The [backend](../backend/src/firebase-adapter.js) deletes Firebase accounts. Apple token revocation still needs evidence. |

## 2. Freeze the candidate

- [ ] **Release lead** records a clean, reproducible source revision for each component, release notes, a semantic version and an unused iOS build number. Confirm the target in [App Store Connect](https://appstoreconnect.apple.com/apps/6816329625/testflight) and who can release it.
- [ ] **Backend** records the actual Cloud Run project, region, traffic split, tagged URLs, job images, schedules and secret version references. Compare with [deployment history](DEPLOYMENT.md). Preserve a known-good configuration that works with the current database and installed clients.
- [ ] **Backend** verifies a backup and isolated restore. Compare record counts, Firebase UID ownership, representative collections and private object references. For Postgres, check schema access, TLS and the database secret binding on both services. For Firestore, verify deny-all client rules and ready nearby, authored and design indexes. Never switch back to a stale snapshot over newer writes.
- [ ] **Release lead** records whether NFT souvenirs ship. If disabled, prove a new collection creates no mint job, resolve pending work and preserve access to existing wallets and metadata.
- [ ] **If enabled**, complete [Sepolia acceptance](NFT_SETUP.md), including second-phone recovery, one mint across retries, transfer, outage and deletion. Verify signer isolation and check developer enrollment and feature eligibility against [Apple’s wallet and NFT rules](https://developer.apple.com/app-store/review/guidelines/).

## 3. Verify the backend before distribution

- [ ] Run `cd backend && npm ci && npm test` and the separate [emulator suite](../backend/README.md#local-verification). Record failures and skips. Test transactions, concurrent retries, pagination and cleanup against an isolated instance of the **shipping database**. Exercise conditional object writes in a private test bucket.
- [ ] Verify private bucket access, short-lived signed URLs, least-privilege service identities and admin claims. Check that logs, crash reports and release evidence exclude credentials, signed URLs, notes, exact coordinates, photos and wallet phrases.
- [ ] Test the candidate at zero public traffic with approved test data. Verify compatibility with installed clients before moving traffic. Keep load, quota exhaustion and failure injection tests in an isolated environment.

| Probe | Pass condition |
| --- | --- |
| `GET /health` and unauthenticated `GET /v1/collection` | 200 and 401 respectively. Revoked tokens fail and ordinary users cannot read admin reports. |
| Anonymous `POST /v1/nearby` | Fresh valid fix returns 200. A fix older than 30 seconds or worse than 5 km returns 400. No private note, map URL or spot photo appears. |
| Signed-in create, publish, recover and collect | Custom designs and all 13 presets work. Retries produce one placement and one book entry. A first collection fails if the discovery belongs to another account or its five-minute window expired. |
| Cleanup and limits | Abandoned uploads, expired sessions and pending deletions clear on schedule. Quotas return 429 and retries recover. Confirm the intended cleanup interval given the daily deployment record and hourly backend guidance. |

- [ ] Set load and cost limits for the launch area. Check peak traffic against Cloud Run capacity, rate limits, database connections, storage and egress. Confirm alert delivery to the on-call owner. The recorded S$1 monthly budget only alerts.
- [ ] Record the promoted revision and updated job images. Verify the next scheduled execution. Repeat health, access and authenticated journey checks on the production URL and any tagged URL used by installed builds. Remove test content afterward.

## 4. Ship a testable iPhone build

- [ ] Follow [Unity verification](../README.md#development) with 6000.5.5f1. Run iOS Edit Mode, graphics-enabled Play Mode and standalone player tests. Retain XML and check startup text, login, navigation and sticker rendering in the player.
- [ ] Follow the [iPhone build steps](../README.md#iphone-build). Run `BuildIos.PrepareArKit` and `BuildIos.Build` in separate Unity invocations. Check the [current SDK requirements](https://developer.apple.com/app-store/submitting/), then archive the Xcode **Release** configuration for distribution.
- [ ] Validate the signed archive for `com.kenk.tagtag`, team, version, ARKit, Apple entitlement, Google callback, camera/location purpose strings, production API, icons and native map artwork. Inspect the archive for test settings or secrets. Retain symbols and verify crash symbolication, including the prior UnityRuntime dSYM warning.
- [ ] Confirm processing, encryption answers, tester group access and any required beta approval. Install the exact build through TestFlight on both phones. Test a fresh install and an upgrade with existing drafts and collections.

## 5. Prove the shared journey

Use two physical iPhones with independent accounts. Record build, models, iOS versions, attempt counts, time to recover, failures and redacted captures in [device verification](DEVICE_VERIFICATION.md). Use a permitted, safe spot and disposable test content.

- [ ] Sign in with Apple on **phone A** and Google on **phone B**. Verify cancellation, relaunch, token refresh, sign-out, account switching and denied camera/location access followed by Settings recovery.
- [ ] **Phone A** imports a design, saves and reuses it. Check Polaroid capture, cutout and Image Playground where supported, plus unavailable and cancel paths. Repeat placement with a Taggi preset.
- [ ] **Phone A** places, drags, rotates and scales. A low-detail scene or tracking loss keeps capture disabled until a usable map is ready. Capture an upright camera-only Original spot photo, enter a public title and a distinct private note, then publish. Interrupt upload and retry without losing the draft or duplicating the pin.
- [ ] **Phone A** tests automatic publication with a fresh fix within 100 m accuracy and **Confirm this spot** with approximate location. Cancel preserves the draft. Stale or unusable location cannot publish.
- [ ] **Phone B** finds the pin in Explore, selects it from an overlapping group and sees the public title and teaser. Open the spot photo, close and restart. Before collecting, try a wrong room, tracking loss, a missed tap, distance over 3 m and an expired discovery. None should reveal the note.
- [ ] **Phone B** starts a fresh discovery, recovers the anchor at the original surface, taps within 3 m and reads the note. Retry and verify one saved copy. The original remains discoverable. Check offline reading, reconnect and account isolation. Repeat recovery after a lighting change.
- [ ] Check a compact screen, oldest supported iOS and current iOS, keyboard, VoiceOver, larger text, Reduce Motion and haptics. Record failures and retest fixes.

## 6. Protect users and prepare review

- [ ] **Privacy** reviews the anonymous nearby fields, including author ID, display name, coordinates and artwork. Approve or narrow this exposure. The server accepts approximate recovery and collection within measured accuracy plus 100 m. The 3 m tap is a client check. Explain who can see the spot photo and avoid promising verified physical presence.
- [ ] Match the [in-app policy and terms](../Assets/Tagtag/UI/TagtagAppView.Login.cs), public privacy URL and [App Privacy answers](https://developer.apple.com/app-store/app-privacy-details/) to actual providers, identity, location, maps, photos, artwork, notes, diagnostics, retention, caches and deletion. Inspect [SDK manifests and signatures](https://developer.apple.com/support/third-party-SDK-requirements/) and required API reasons in the archive.
- [ ] Use in-app deletion on two disposable tagtag accounts, one per sign-in provider. Verify recent-login recovery, [Apple token revocation](https://firebase.google.com/docs/auth/ios/apple#token_revocation), invalidated sessions, immediate content hiding, cleanup of records and files, and loss of cached note access on next sync. Compare with [Apple’s deletion guidance](https://developer.apple.com/help/app-review/guideline-reference/5-1-1-account-deletion).
- [ ] **Safety** tests filtering of text and images, reporting, author blocking and a moderator removing content via `/admin`. Verify removal on refresh. Separately confirm author withdrawal prevents new finds while existing collectors retain access. Publish a working contact and rehearse response deadlines and escalation for unsafe locations and abuse.
- [ ] **Release lead** confirms listing copy, category, age rating, price, territories, rights, support URL and agreements. Replace [draft screenshots](app-store/README.md) with accurate shipping screens and real, permissioned AR captures. Check each required size and locale.
- [ ] Give [App Review](https://developer.apple.com/app-store/review/guidelines/) working demo access or an approved demo mode, contact details and steps to publish and recover locally without visiting the launch city. Test the instructions from an empty account. Keep services available and credentials out of Git.
- [ ] Seed starter stickers at safe sites with permission. Observe a first-time tester find one without coaching. Confirm support can escalate an unsafe placement for removal and answer a report.

## 7. Release and monitor

- [ ] **Before submission** close all applicable checks above and resolve crashes, data loss, unauthorized disclosure, unsafe content handling and broken core flows. Record remaining minor issues and owners. Submit the tested build with [manual release](https://developer.apple.com/help/app-store-connect/manage-your-apps-availability/select-an-app-store-version-release-option/).
- [ ] **Before release** confirm approval for this build, on-call coverage, a tested rollback target and alert thresholds for errors, latency, failed collections, job age and spend. Repeat production probes. The release lead records **GO** with time and evidence. Otherwise keep the release on hold.
- [ ] **At launch** release to the selected storefronts. Confirm the public listing and install from the App Store. Repeat sign-in and the two-phone publish → recover → collect journey before announcing availability. Record the released SHA, tag `vX.Y.Z` and release notes.
- [ ] **First hour and next day** record crash reports, sign-in failures, API 5xx/429 rates, publish and recovery success, job runs, database load, spend and open reports. Assign each regression an owner and next check time.

### If a gate fails

1. **Hold release or stop promotion.** Page the named owner for a privacy leak, data loss, unsafe exposure, repeatable core-flow failure or breached alert threshold. Record the first failure time and affected builds. Contain unsafe access immediately.
2. **Backend** returns traffic and affected tags to the compatible known-good revision, checks job versions and preserves new writes. If data compatibility is uncertain, isolate affected writes and reconcile before resuming. Preserve signed mint work if applicable.
3. **iOS** can [limit availability](https://developer.apple.com/help/app-store-connect/manage-your-apps-availability/manage-availability-for-your-app-on-the-app-store/) for a severe issue. Existing installs still need a safe API. Apple requires a [new version](https://developer.apple.com/help/app-store-connect/update-your-app/create-a-new-version/) to replace a released binary.
4. **Release lead** records impact, mitigation and support updates. Repeat the failing case, production probes and shared journey, then record a fresh decision before resuming.
