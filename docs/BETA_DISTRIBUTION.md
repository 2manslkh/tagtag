# Beta distribution

## v0.4.1 (10) — 2026-12-19

App Store Connect showed [0.4.1 (10)](https://appstoreconnect.apple.com/apps/6816329625/testflight/ios/95e6d1a9-8036-409d-ad47-b8b9d8a09b29) as **Waiting for Review** in **tagtag Public Beta** on 19 December at 12:18 pm Singapore time. Automatic tester notifications were enabled. The [public invitation](https://testflight.apple.com/join/cUnAbdSY) is unchanged. External testers need Apple’s approval to install this update.

This iPhone update focuses on placing stickers on floors, walls and tables.

- The yellow guide stays steadier while the phone refines a surface. Taps near an updated edge can use the latest tracked boundary.
- The camera matches its position and angle to the video frame to reduce sliding during a tilt. Small errors in floor depth are less likely to cut through the artwork.
- On phones with depth data, STICK waits if an object blocks the center of the sticker. The camera reminds you to keep the sticker in view while scanning.

### What to test

Place a sticker across a floor seam, then slowly tilt the phone up and back down. Check whether the sticker stays whole and lined up with the seam. Repeat on a wall or table. If you see flickering, sliding or clipping, include your iPhone model and the surface in your feedback.

### Release checks

Xcode uploaded [release commit 18b2213](https://github.com/2manslkh/tagtag/tree/v0.4.1) on 19 December at 12:14 pm Singapore time. The archive is `Build/Beta/tagtag-0.4.1-10-release.xcarchive`. The only change to the Unity project in the isolated build copy was the [beta API override used by 0.4.0](#beta-configuration).

- Unity 6000.5.5f1 passed 253 Edit Mode and 50 graphics Play Mode tests. The backend passed 57 tests and the separate Firebase emulator check. The beta API returned 200 for health and 401 for a signed-out collection request.
- ARKit preparation, iOS export, Release archive and signature checks passed. The archive contains the expected bundle ID and version, sign-in settings, usage descriptions, 13 map presets, AR shaders and beta API URL.
- The encryption responses match 0.4.0. The app uses standard encryption in addition to Apple’s operating system. The France distribution answer was No for this TestFlight release. No App Store availability settings changed.
- Xcode reported that ARKit excludes Vision Pro and that UnityRuntime lacks a dSYM. Some runtime crash frames may lack symbol names. The [device log](DEVICE_VERIFICATION.md) covers the development build and remaining live checks.

## v0.4.0 (9) — 2026-12-17

App Store Connect showed [0.4.0 (9)](https://appstoreconnect.apple.com/apps/6816329625/testflight/ios/374b0e57-d8da-48b2-af95-49b2d6ea4d8b) as **Testing** in **tagtag Public Beta** on 19 December. The [public invitation](https://testflight.apple.com/join/cUnAbdSY) remains active.

The encryption questionnaire records standard encryption in addition to Apple’s OS because the binary includes Unity TLS. The French App Store distribution answer was No for this TestFlight release. The App Store version remains a draft with availability unset. Revisit [Apple’s documentation requirements](https://developer.apple.com/help/app-store-connect/reference/app-information/export-compliance-documentation-for-encryption/) before any French storefront launch.

- Signing out clears the previous map location and pins. Removed notes stay hidden even if the primary offline file becomes unreadable.
- Report or block another author from a map preview or collected note. Close a preview to return to nearby search.
- Edit a rejected sticker name, retry the upload with its artwork intact, or confirm discarding a draft.
- Dense areas return the closest visible stickers. Large books sync completely before replacing the local copy.
- Text and motion follow iOS settings. The camera explains when to tap STICK to capture the spot.
- Earlier souvenir holders can access their recovery words on the original iPhone after device authentication. Minting and in-app transfers have been retired.

### Verification

The signed archive came from [release commit b0ffbf3](https://github.com/2manslkh/tagtag/tree/v0.4.0) with the beta endpoint override below. Xcode uploaded it on 17 December at 18:09 Singapore time. The local archive is `Build/Beta/tagtag-0.4.0-9-release.xcarchive`.

- Unity 6000.5.5f1 passed 236 Edit Mode and 48 Play Mode tests.
- The backend passed 57 standard tests plus the separate Firebase emulator test. Cursor ordering also passed in a temporary PostgreSQL database. The tagged service passed health, anonymous collection rejection and a synthetic nearby read.
- The native test fixture passed on iOS 26.2 and 27.0. [Physical-device checks](DEVICE_VERIFICATION.md) remain pending.
- Separate ARKit preparation, iOS export, signed Release archive and code signature verification passed. The archive contains the beta URL and the expected app identifier, Apple sign-in entitlement, camera, location and device authentication usage descriptions.
- Xcode warned that ARKit excludes Vision Pro and that the prebuilt UnityRuntime framework lacks a dSYM. Runtime crash frames may lack symbol names.

### Beta configuration

The API at [the beta endpoint](https://beta-040---tagtag-api-msoycncunq-an.a.run.app/health) runs backend commit `691ac2a` as `tagtag-api-beta-040` with no default traffic. It shares Firebase, private storage and the Tokyo Postgres database with the existing service. Keep the `beta-040` tag available for this build. The live revision retains all default traffic.

To reproduce the build, use a clean copy of the release source and set only `apiBaseUrl` in `Assets/Resources/Tagtag/ServiceConfiguration.json` in that copy to `https://beta-040---tagtag-api-msoycncunq-an.a.run.app`. Follow the [iOS export workflow](../README.md) with separate ARKit preparation and archive for iOS Release. Check the endpoint in the packaged Unity resources before uploading. Regular builds on main retain the existing service URL.


## v0.2.0 (2) — 2026-09-27

Uploaded successfully to App Store Connect at 09:00 JST from release commit
`6522602`. Apple reported that the uploaded package was processing. Assignment
to the existing internal and external beta groups and any required external
review remain unverified: computer-use failed with `Sky Computer Use native
pipe startup failed`, including after reconnect and reset attempts.

Release changes include thirteen Taggi presets, map-confirmed publishing with
approximate GPS, updated AR recovery, a capture gate based on a validated spatial
map, and the Sepolia NFT souvenir integration. Backend support is recorded in
[deployment](DEPLOYMENT.md) and the [NFT rollout](NFT_TOKYO_ROLLOUT.md).

Verification: Unity Edit Mode **273/273 passed**; backend **86 passed, 1
emulator-only skipped**; separate ARKit preparation and Unity export succeeded;
Xcode Release archive and system-trust code-signature verification passed.
Fresh physical-device interaction testing was not performed for this release.

Archive: `Build/Beta/tagtag-0.2.0-2.xcarchive`. Logs:
`/tmp/tagtag-v020-{prepare,edit,export,archive,upload,backend-tests}.log`;
test results: `/tmp/tagtag-v020-edit.xml`. Upload retained the non-blocking
Vision Pro/ARKit compatibility and missing UnityRuntime dSYM warnings from the
previous release. Missing runtime symbols limit Unity runtime crash symbolication.

Before this upload, App Store Connect showed **0.1.0 (1) Approved** in the
`tagtag Public Beta` group, superseding its older Waiting for Review record below.
The public invitation remains https://testflight.apple.com/join/cUnAbdSY;
availability of v0.2.0 through that link is not yet confirmed.

## Build

- App: tagtag, bundle `com.kenk.tagtag`, Apple team `5Y6QUA9GA6`.
- [App Store Connect](https://appstoreconnect.apple.com/apps/6816329625/testflight).
- Uploaded on 2026-09-26: version **0.1.0 (1)**, source `01857d3ff3ac8e34a658f4fee21fb71b14abc399`.
- Archive: `Build/Beta/tagtag-0.1.0-1.xcarchive` (ignored local build artifact).
- Separate ARKit preparation, Unity export, signed Xcode Release archive, and App Store Connect upload succeeded.
- Unity Edit Mode: **198/198 passed**. Backend: **72 passed, 1 emulator-only skipped**.
- Physical-device interaction and two-phone shared AR recovery remain pending; compilation and upload do not establish those results.

Apple accepted the upload with non-blocking warnings about ARKit preventing Vision Pro compatibility and missing `UnityRuntime.framework` dSYM symbols. The latter limits symbolication of Unity runtime crash frames.

## Distribution status

The app record, internal `tagtag Team` group, and external `tagtag Public Beta` group exist. Build 0.1.0 (1) finished processing, its encryption declaration was completed, and it was submitted for external beta review on 2026-09-26. App Store Connect reports **Waiting for Review**. Reviewer instructions explain free Apple/Google sign-in and physical-device AR testing; no separate password login is claimed.

Public invitation link: **https://testflight.apple.com/join/cUnAbdSY**.

The link is created and open to anyone, but App Store Connect currently states: "Testers cannot join public link until this group has an approved build." Apple review is the remaining gate. The same link should be used after approval; the App Store Connect administration URL is not an installation link.

## Backend readiness

Revision `tagtag-api-00007-zix` was built from the same source snapshot, checked at zero traffic, then promoted to 100%. The `tagtag-cleanup` job uses the matching image. Existing runtime configuration and NFT-disabled settings were preserved.

The authored pagination index `CICAgJjF9oIK` is READY: `stickers` by `authorId` ascending, `status` ascending, `createdAt` descending, and `id` descending. A read-only query with a synthetic nonexistent author returned HTTP 200. No test account or sticker was created.

Both the candidate and public API returned HTTP 200 for `/health` and HTTP 401 for unauthenticated collection/authored requests. These checks establish service readiness and authentication enforcement, not full user acceptance.

## Local evidence

Logs: `/tmp/tagtag-beta-prepare.log`, `/tmp/tagtag-beta-export.log`, `/tmp/tagtag-beta-archive.log`, `/tmp/tagtag-beta-upload-retry.log`, `/tmp/tagtag-beta-backend-tests.log`, `/tmp/tagtag-beta-deploy.log`, `/tmp/tagtag-beta-promote.log`, and `/tmp/tagtag-beta-cleanup-update.log`. Unity test results: `/tmp/tagtag-beta-edit.xml`.

Later local edits from concurrent development are not included in this uploaded build. Export a fresh build with a higher build number to distribute them.
