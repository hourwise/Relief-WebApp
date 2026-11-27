# Play Data Safety Declaration Draft — Relief (REL-N5)

Derived from code in the app repo at `93fe6f1` (citations `path:line` relative to
`~/Projects/Relief-App-worker`; `web:` = relative to this website repo at `e40dd94`).
Anything the code cannot prove is marked **OWNER TO CONFIRM**. Do not submit this
to Play Console without resolving the OWNER TO CONFIRM items at the end.

Acceptance rule used by this doc: every `- Collected:` / `- Shared:` /
`- Optional or required:` / `- Purpose:` / `- Encrypted in transit:` /
`- Deletable:` line carries a code citation or OWNER TO CONFIRM.

---

## 0. Form-level answers

- Encrypt collected user data in transit? **Yes** — all app traffic is the Supabase
  JS client over its HTTPS project URL (`src/services/supabase.ts:13-18`,
  `src/utils/env.ts:8-9`); exact project URL is deployment config → OWNER TO CONFIRM
  that the live project has "Secure setup"/HTTPS-only enforced.
- Can users request deletion of collected data? **Yes** — in-app Profile → Delete
  account (`src/screens/ProfileScreen.tsx:198-199`) runs a server-side cleanup and
  deletes the auth user (`supabase/functions/delete-account/index.ts:188,200`).
  Hard caveat: accounts with any subscription/payment history are **blocked**
  (fail-closed guard, `supabase/migrations/20260814135046_account_deletion_cleanup_contract.sql:5-6,8-45`).
  Payments are off in production (`src/utils/env.ts:27`), so no such accounts should exist → OWNER TO CONFIRM.
- Declaration for all data types below: **not shared** unless stated. Supabase is
  Relief's own backend/service provider; under Play rules declaring data sent to
  your own infrastructure (or a processor under your instruction) is "collected,
  not shared". Supabase subprocessors/DPA → OWNER TO CONFIRM.

## 1. Email address

- Collected: **Yes** — email/password sign-up sends the address to Supabase Auth
  (`src/services/auth.ts:47-56`); email is only sign-in method (`src/utils/env.ts:63-65`)
  and is mirrored into the profile table
  (`supabase/migrations/20260806000000_live_schema_baseline.sql:705-707`).
- Shared: **No** — Supabase is the backend service provider
  (`src/services/supabase.ts:13-18`); no third-party email/analytics SDK exists
  (no Sentry/Firebase/analytics/ads dependency in `package.json` dependencies block).
- Optional or required: **Required to create an account; the app is fully usable
  without one** — guest search path (`src/utils/guestAccess.ts:47-51,92`).
- Purpose: Account creation, sign-in and account recovery
  (`src/services/auth.ts:47-56,63-65,71-72`).
- Encrypted in transit: **Yes** — HTTPS Supabase client (`src/services/supabase.ts:13-18`);
  Supabase email delivery chain (confirmation/reset mails) → OWNER TO CONFIRM.
- Deletable: **Yes** — account deletion removes the profile row
  (`supabase/migrations/20260814135046_account_deletion_cleanup_contract.sql:160`)
  and the auth user (`supabase/functions/delete-account/index.ts:200`);
  blocked while subscription history exists
  (`20260814135046_account_deletion_cleanup_contract.sql:8-45`).

## 2. User ID

- Collected: **Yes** — Supabase auth UUID used as `user_id` on every user-linked
  row, e.g. submissions (`src/services/community.ts:32-48`) and favourites
  (`src/services/favourites.ts:76-88`).
- Shared: **No** — internal foreign key only
  (`supabase/migrations/20260806000000_live_schema_baseline.sql:501`).
- Optional or required: **Required once signed in; guests have no user ID**
  (`src/utils/guestAccess.ts:47-51`).
- Purpose: Link account data, moderation attribution and rate limiting
  (`supabase/migrations/20260806000000_live_schema_baseline.sql:595-596`).
- Encrypted in transit: **Yes** — HTTPS Supabase client (`src/services/supabase.ts:13-18`).
- Deletable: **Yes** — all user-linked rows removed and the auth user deleted
  (`20260814135046_account_deletion_cleanup_contract.sql:127-160`,
  `supabase/functions/delete-account/index.ts:200`); attribution on kept canonical
  rows is nulled (`20260814135046_account_deletion_cleanup_contract.sql:102-120`).

## 3. Precise location

- Collected: **Yes** — foreground only, `Accuracy.Balanced`
  (`src/hooks/useLocation.ts:63,88-90`); Android permissions
  `ACCESS_FINE_LOCATION`/`ACCESS_COARSE_LOCATION` (`app.json:29-31`); no background
  location plugin or permission (`app.json:29-31,41-46`).
- Shared: **Partially, by design — confirm wording**: coordinates are sent to
  Relief's own backend as query parameters
  (`src/services/facilities.ts:235` via `src/hooks/useFindExperience.ts:418`), which
  is collection-not-sharing. The bundled Google Maps SDK
  (`app.config.js:31`, `src/components/FacilityMapBody.tsx:124`) renders the user
  dot via the on-device SDK (`src/components/FacilityMapBody.tsx:115`) and
  reverse-geocoding of the fix happens via the OS/SDK geocoder
  (`src/hooks/useLocation.ts:95-99`) — whether Play treats Maps SDK location access
  as "sharing with Google" → OWNER TO CONFIRM.
- Optional or required: **Optional** — town/postcode search works without location
  (`src/screens/FindScreen.tsx:213`, `src/services/facilities.ts:187-201`).
- Purpose: Find and rank nearby facilities
  (`src/hooks/useFindExperience.ts:418`, `src/services/facilities.ts:222-245`) and
  show the user position on the map (`src/components/FacilityMapBody.tsx:115`).
- Encrypted in transit: **Yes** for app→Supabase queries (`src/services/supabase.ts:13-18`);
  Maps SDK tile/geocoder traffic TLS → OWNER TO CONFIRM for Google's processing terms.
- Deletable: **Search coordinates are not stored**: the nearest-facility RPC is a
  read-only STABLE function with no INSERT/UPDATE
  (`supabase/migrations/20260806000100_repair_find_nearest_facilities.sql:34-121,56-57`).
  **But** an Add-a-facility submission persists the submitter's current coordinates
  as the proposed facility location
  (`src/screens/AddFacilityScreen.tsx:94-112`, `src/utils/facilityCoordinates.ts:20-28`)
  into `facility_submissions.latitude/longitude`
  (`supabase/migrations/20260806000000_live_schema_baseline.sql:506-507`); those rows
  are deleted on account deletion
  (`20260814135046_account_deletion_cleanup_contract.sql:136`). Supabase request
  logs/backup retention for query parameters → OWNER TO CONFIRM.

## 4. Approximate location

- Collected: **Yes (derived)** — the map viewport's bounding box is sent on every
  map move (`src/services/facilities.ts:99-109`), and coarse Android permission
  backs the fix (`app.json:30-31`).
- Shared: **No** beyond the Maps SDK note in §3 → OWNER TO CONFIRM.
- Optional or required: **Optional** (`src/screens/FindScreen.tsx:213`).
- Purpose: Load the facilities visible in the current map view
  (`src/services/facilities.ts:99-109`).
- Encrypted in transit: **Yes** — HTTPS Supabase queries (`src/services/supabase.ts:13-18`).
- Deletable: **Not stored by the query path** — read-only PostgREST selects
  (`src/services/facilities.ts:99-109`,
  `20260806000100_repair_find_nearest_facilities.sql:34-121`); server request logs →
  OWNER TO CONFIRM.

## 5. User content (submissions, corrections, reports, favourites, display name)

- Collected: **Yes, for signed-in users** — display name
  (`src/services/account.ts:25-27`); facility submissions incl. free-text notes
  (`src/services/community.ts:32-48`, `src/services/integrationContracts.ts:77-87`,
  `20260806000000_live_schema_baseline.sql:500-512`); temporary reports with free-text
  notes (`src/services/community.ts:241-281`, `src/services/integrationContracts.ts:38-52`);
  corrections with proposed values (`src/services/community.ts:349,373-374`,
  `src/services/integrationContracts.ts:54-72`); favourites (`src/services/favourites.ts:66-88`);
  access-code contributions (`src/services/community.ts:424`).
- Shared: **No to other users**; contributions are visible to Relief's moderation
  review before publication (`web:src/pages/Privacy.tsx:59`) — moderator access
  mechanism → OWNER TO CONFIRM. Approved submissions become public facility data,
  which is public content, not personal data (user attribution nulled on deletion,
  `20260814135046_account_deletion_cleanup_contract.sql:102-120`).
- Optional or required: **Optional** — all community features require an account and
  are never required for search (`src/utils/guestAccess.ts:47-51`).
- Purpose: Community maintenance of the facility dataset, moderated before anything
  changes (`web:src/pages/Privacy.tsx:59`).
- Encrypted in transit: **Yes** — HTTPS Supabase inserts (`src/services/community.ts:47-48`).
- Deletable: **Yes** — submissions, corrections, reports, favourites, access codes
  all deleted on account deletion
  (`20260814135046_account_deletion_cleanup_contract.sql:127-160`); canonical
  facilities survive with attribution removed (`…:102-120`). Note: temporary
  reports are only flagged expired after 1–24 h, the rows remain until account
  deletion (`20260806000000_live_schema_baseline.sql:63-71`,
  `supabase/functions/expire-reports/index.ts:33`, `src/utils/reportTypes.ts:22-27`).

## 6. App interactions

- Collected: **Yes** — (a) typed search text (town/postcode) is sent to the backend
  as a search filter (`src/services/facilities.ts:187-201`); (b) in-app action
  names with user ID and timestamp are stored for rate limiting
  (`src/services/community.ts:481-486,511-515`,
  `20260806000000_live_schema_baseline.sql:594-598`). Declare under "App
  interactions → in-app actions / search queries".
- Shared: **No** — own backend only (`src/services/supabase.ts:13-18`); no
  analytics SDK exists (absent from `package.json` dependencies block).
- Optional or required: **Incidental** — search needs a query; guests generate
  searches with no stored user link (`src/utils/guestAccess.ts:47-51,92`).
- Purpose: Search results and abuse prevention/rate limiting
  (`src/services/community.ts:481-486`).
- Encrypted in transit: **Yes** — HTTPS Supabase queries (`src/services/supabase.ts:13-18`).
- Deletable: rate-limit rows deleted on account deletion
  (`20260814135046_account_deletion_cleanup_contract.sql:145`); search text is not
  written to any app table (`src/services/facilities.ts:187-201` — `.or()` filter
  only); Supabase request-log retention → OWNER TO CONFIRM.

## 7. Data NOT collected (tick "does not collect")

- Crash logs / diagnostics / app performance: no crash, analytics or diagnostics SDK
  in the dependency tree (none of Sentry/Firebase/Crashlytics/Amplitude/Segment/
  MixPanel/PostHog/Bugsnag appear in `package.json` or `src/`).
- Photos and videos: photo-upload code exists (`src/services/community.ts:90`) but is
  only reachable from the Feature Lab, which is compiled only in test builds
  (`src/navigation/featureRoutes.ts:8`, `src/navigation/AppNavigator.tsx:324`) →
  OWNER TO CONFIRM that production builds ship with `RELIEF_TEST_MODE` off.
- Push tokens: `expo-notifications` is installed (`package.json:22`) but
  `registerForPushNotifications` (`src/services/notifications.ts:24`) is never
  called from any production screen (no call sites in `src/`) → OWNER TO CONFIRM
  (prefer removing the plugin from the release build).
- Financial info / purchase history: RevenueCat is bundled (`package.json:36`) but
  payments are disabled (`src/utils/env.ts:27`,
  `src/context/SubscriptionContext.tsx:178`) and RevenueCat is never configured
  without API keys (`src/services/revenuecat.ts:45-55`) → OWNER TO CONFIRM whether
  Google's SDK scanner flags the bundled purchases library.
- Device/advertising IDs, contacts, SMS, files, audio, video, browser history: no
  permissions or SDKs (`app.json:29-31`, `package.json` dependencies block).
- Background location: no background permission or plugin (`app.json:29-31,41-46`).

## 8. Third parties in the app's data path

| Party | Role | Evidence | Data safety effect |
|---|---|---|---|
| Supabase | Backend/service provider (auth, DB, edge functions) | `src/services/supabase.ts:13-18` | Not "sharing" — processor; hosting region claimed `eu-central-1`, not provable from code → **OWNER TO CONFIRM**; subprocessor list under DPA → **OWNER TO CONFIRM** |
| Google Maps SDK for Android | Bundled map renderer, receives camera + on-device user location | `app.config.js:31`, `src/components/FacilityMapBody.tsx:115,124` | Whether this must be declared as sharing with Google → **OWNER TO CONFIRM** |
| Android reverse geocoder | Turns a coordinate into the UI place label | `src/hooks/useLocation.ts:95-99` | Which geocoder provider (Google) and whether declared → **OWNER TO CONFIRM** |
| Cloudflare | Website hosting only — not in the app's data path | `web:src/pages/Privacy.tsx:44` | Not part of the app declaration |

## 9. OWNER TO CONFIRM — consolidated

1. Live Supabase project: hosting region (eu-central-1?), request logging, backup
   retention, secure/HTTPS-only setting, DPA + subprocessor list (§§0,3,4,6,8).
2. Supabase auth email delivery provider for confirmation/password-reset mails (§1).
3. Whether Google Maps SDK location access must be declared as "sharing" (§3, §8).
4. Production build must exclude Feature Lab, photo flow, RevenueCat init and
   expo-notifications token registration (§7) — confirm `RELIEF_TEST_MODE` off and
   no `EXPO_PUBLIC_REVENUECAT_API_KEY_ANDROID` in the release env.
5. Account-deletion guard: confirm no existing account has subscription history, or
   the "deletable" answers need the caveat wording Play dislikes (§0).
6. Moderator tooling/access for reviewing user content (§5).
