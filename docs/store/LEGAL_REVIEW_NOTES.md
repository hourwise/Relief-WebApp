# Legal Review Notes — website legal pages vs. actual data handling (REL-N5)

Review of `src/pages/Privacy.tsx`, `src/pages/Terms.tsx`, `src/pages/Gdpr.tsx`,
`src/pages/DeleteAccount.tsx` and `src/locales/en.json` (this repo @ `e40dd94`)
against the code-derived findings in DATA_SAFETY_DRAFT.md (app repo citations are
`path:line` relative to the app repo @ `93fe6f1`). **No page was edited**; each
finding is a suggested replacement sentence for the owner's legal reviewer.

Overall: the pages are unusually honest and already match the code on deletion
fail-closed behaviour (`Privacy.tsx:70-71`, `Gdpr.tsx:178-179` vs
app `supabase/migrations/20260814135046_account_deletion_cleanup_contract.sql:5-6`),
export scope (`Privacy.tsx:76` vs app `src/services/dataExport.ts:23-60`) and
"features not currently public" (`Privacy.tsx:81` vs app `src/utils/env.ts:27,31-37,63-65`).
Gaps below are omissions and one contradiction, not false claims.

---

## F1 — Location: retention question not answered (HIGH)

`Privacy.tsx:54` says coordinates "may be sent to Relief's Supabase-backed facility
queries" but never says what happens to them. Code: the nearest-facility RPC is
read-only and stores nothing
(app `supabase/migrations/20260806000100_repair_find_nearest_facilities.sql:34-121`),
but an Add-a-facility submission persists the submitter's current coordinates as
the proposed facility location (app `src/screens/AddFacilityScreen.tsx:94-112`;
app `supabase/migrations/20260806000000_live_schema_baseline.sql:506-507`).

Suggested sentence (append to `Privacy.tsx:54`): "Search and map-view coordinates
are used for that request and are not written to Relief's facility database. If
you submit a new facility, the coordinates captured at submission become part of
the proposed facility record and are kept with your account until you delete it."

## F2 — Maps: describes handoff only, misses the embedded Google Maps SDK (HIGH)

`Privacy.tsx:64-66` only describes handing off to the Google Maps app. The app
embeds the Google Maps SDK for Android and shows the user's position on the map
(app `src/components/FacilityMapBody.tsx:115,124`; app `app.config.js:31`), and
reverse-geocodes the current fix for the UI label (app `src/hooks/useLocation.ts:95-99`).

Suggested replacement for the `Privacy.tsx:65` sentence: "The app embeds the Google
Maps SDK for Android to display maps and your approximate position; the SDK's own
processing is governed by Google's terms and privacy notice. The app may also
convert your current coordinates into a place label using the device geocoder."

## F3 — Supabase not identified as a processor with a hosting region (HIGH)

`Privacy.tsx:44` covers Cloudflare for the website and admits "no UK-only hosting
or transfer guarantee", but nothing states where the **app** backend (Supabase)
hosts personal data or under what transfer mechanism. Packet claims `eu-central-1`
— not provable from code (app `src/utils/env.ts:8-9` only reads an env var).
Region/log/backup facts are in DATA_SAFETY_DRAFT.md §9 (OWNER TO CONFIRM).

Suggested sentence (after `Privacy.tsx:49`): "Relief's mobile-app backend (account
information and user-linked records) is hosted by Supabase at <REGION — owner to
confirm>; Supabase acts as a data processor under our instruction, and its
subprocessor list and our data-processing agreement with it are available on
request."

## F4 — No children's clause anywhere (HIGH for Play)

Privacy, Terms and GDPR pages are silent on children. Play's target-audience
declaration + data-safety rules require honesty about under-13s; the app has no
age gate (no code enforces age in `src/screens/RegisterScreen.tsx`).

Suggested sentence (Privacy, new paragraph): "The Service is not directed at
children under 13 and we do not knowingly design features for them. If we learn a
child under 13 has created an account, contact us at privacy@findrelief.co.uk and
we will delete it." (Alternatively: change product + Play audience to include
teens — owner decision.)

## F5 — App-data retention periods missing (MEDIUM)

`Privacy.tsx:85-87` gives email retention wording, but no app-data retention.
Code: user-linked rows are kept until account deletion
(app `…cleanup_contract.sql:127-160`); temporary reports expire from view after
1–24 hours (app `src/utils/reportTypes.ts:22-27`) but the rows stay flagged
expired until deletion (app `20260806000000_live_schema_baseline.sql:63-71`).

Suggested sentence: "Account-linked records (favourites, submissions, corrections,
reports) are kept until you delete your account. Temporary reports stop being
shown after their expiry period (one to twenty-four hours depending on type) but
are retained, marked expired, until account deletion. Supabase request-log and
backup retention: <OWNER TO CONFIRM>."

## F6 — Search text and rate-limit logging not mentioned (MEDIUM)

Typed town/postcode searches are sent to the backend (app
`src/services/facilities.ts:187-201`) and action names + user ID + timestamps are
stored for rate limiting (app `src/services/community.ts:481-486,511-515`; app
`20260806000000_live_schema_baseline.sql:594-598`).

Suggested sentence (append to `Privacy.tsx:53-55` section): "Search text you type
is sent to our backend to produce results and is not stored in Relief's own
tables. To limit abuse, the type of action, your account identifier and a
timestamp are recorded for a rolling window."

## F7 — GDPR page advertises marketing opt-out that cannot exist (LOW/contradiction)

`en.json:123-124` ("Right to Opt-Out — Unsubscribe from marketing communications")
implies marketing communications; Relief sends none (no marketing SDK or email
campaign tooling in the app; website forms disabled `Privacy.tsx:42`). The visible
Gdpr page rights list (`Gdpr.tsx:133-141`) already omits it; the stale strings
should be removed or reworded ("Object to marketing" → "Relief sends no marketing
communications; transactional emails relate to your account").

## F8 — "LEGAL REVIEW REQUIRED" banners will be visible to Play reviewers (BLOCKER)

`Privacy.tsx:20-28` and `Gdpr.tsx:149-152` show review banners, and
`en.json:101` holds an unused copy ("requires final legal review before launch").
Play reviewers open the privacy-policy URL. Remove the banners once this notes
document's items F1–F6 are resolved, and bump `Privacy.tsx:30` / `Terms.tsx:28`
"Last updated" dates (currently 18 and 11 August 2026).

## F9 — Terms lacks a user-content clause (MEDIUM)

The app does take community content in (submissions/corrections/reports — app
`src/services/community.ts:32,241,349`), but Terms (`Terms.tsx`, whole page) has
no clause on what users may submit, moderation, or licensing of submitted
information; it only disclaims accuracy of facility data.

Suggested clause: "You may submit facility information, corrections and temporary
reports through the app. You must not submit unlawful, abusive or personal
information about individuals. Submissions are reviewed before publication, and
approved facility facts may remain publicly listed with your attribution removed
even if you delete your account."

## F10 — Contact-address consistency (LOW)

Privacy uses privacy@ (`Privacy.tsx:36`), Terms uses hello@/support@
(`Terms.tsx:42,97`), and the Play listing contact will be support@ (per
PLAY_LISTING_DRAFT.md). Fine, but the Privacy page should point Play users at the
same address shown in the store listing — suggested addition to `Privacy.tsx:36`:
"For questions from app stores or general support, use support@findrelief.co.uk."

## F11 — Session storage on device not described precisely (LOW)

`Privacy.tsx:49` says "locally persisted authenticated session" — accurate; code
stores it in unencrypted AsyncStorage (app `src/services/supabase.ts:13-18`).
Suggested wording so it isn't read as "encrypted on device": "the sign-in session
is stored on your device in the app's standard local storage".

## F12 — Push/photo wording already correct, keep as-is (INFO)

`Privacy.tsx:81`'s "not described as active public capabilities" matches the code
(test-mode-only gating: app `src/navigation/AppNavigator.tsx:324`; no push token
call sites, app `src/services/notifications.ts:24`). Keep this section and update
it only if those features ship.

---

Priority order for the owner's lawyer: F4 and F8 are release blockers for Play;
F1–F3 must land in the policy text before the data-safety form is submitted;
F5–F7, F9–F11 are same-pass fixes; F12 informational.
