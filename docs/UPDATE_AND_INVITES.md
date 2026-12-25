# Yene Verify — Android updates & invite flow (for future agents)

## 1) Stable APK updates (no uninstall/reinstall)

Release APKs are signed with a **stable release keystore** so a new build installs over the old one.

- Local keystore: `C:\Users\hp 840 g8\.android\yene-verify-release.jks`
- Local signing config: `mobile/android/key.properties` (gitignored)
- Gradle: `mobile/android/app/build.gradle.kts` reads `key.properties` and signs `release`.

The in-app update gate (`mobile/lib/core/update/*`) checks `GET /version/app` and shows an update prompt. `resolvedUpdateUrl()` picks the correct ABI APK and opens it for install. Because the signing key is stable, install = update.

### Release checklist
1. Bump `version:` in `mobile/pubspec.yaml` (e.g. `1.0.1+2` → `1.0.2+3`).
2. Build:
   ```powershell
   flutter build apk --release --split-per-abi `
     --dart-define=APP_ENV=production `
     --dart-define=API_BASE_URL=https://verify-api.togttrading.com/api/v1 `
     --dart-define=HEALTH_BASE_URL=https://verify-api.togttrading.com `
     --dart-define=BUILD_FLAVOR=prod `
     --dart-define=ENABLE_DEV_TOOLS=false
   ```
3. Copy the three APKs to `web/public/public/downloads/` (keep current filenames) and deploy web-public:
   ```bash
   docker compose -f docker-compose.prod.yml up -d --build web-public
   ```
4. Upload APKs to VPS `/root/yene-verify/web/public/public/downloads/` and `docker cp` into `yene-web-public:/usr/share/nginx/html/downloads/`.
5. Set backend version policy (admin bearer + `PATCH /admin/config/app-version`):
   ```json
   {
     "android": {
       "latestVersion": "1.0.1",
       "minSupportedVersion": "1.0.0",
       "latestBuildNumber": 2,
       "minSupportedBuildNumber": 1,
       "updateUrl": "https://yeneverify.kiyar.store",
       "releaseNotes": "Invite fixes and in-app updates.",
       "releaseNotesAm": "",
       "updateMode": "useful",
       "enabled": true
     },
     "ios": { ... same shape ... }
   }
   ```
   Public check: `curl https://verify-api.togttrading.com/version/app`.

## 2) Sub-merchant invites (no SMS/code)

- Sender invites by existing Yene Verify email.
- Receiver sees a full-screen invite card with **Accept / Decline** — no code input.
- Backend endpoints used by the app:
  - `POST /sub-merchants/invites/:id/accept`
  - `POST /sub-merchants/invites/:id/decline`
  - Both authenticated; possession of the account + invite id is enough.
- Invitation notification type `SUB_MERCHANT_INVITED` is **push + in-app**.
- Verification result notifications are **in-app only** (no push).

## 3) Retry/loading UX

- `AppErrorState` supports `onRetryAsync` and shows a loading state while retrying.
- Skeletons live in `mobile/lib/core/widgets/layout/app_loading_skeleton.dart`.

## 4) Verification summary (merchant)
- GET /api/v1/verifications/summary
- Returns today/7d/30d verified totals (amount minor units) + failed/pending counts, per-sub-merchant 30d breakdown, and recent verifications with verifiedBy.
- Merchants see all team members; sub-merchants see their own scope.

