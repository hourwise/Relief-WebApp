# Legal changes for approval — REL-N7

Branch `task/REL-N7` (from `release/v1-web`). This document is for the owner: for each finding
F1–F12 from `LEGAL_REVIEW_NOTES.md` it shows the old text, the new text, and why. Nothing is
deployed until you approve and merge; the "LEGAL REVIEW REQUIRED" banners stay visible until you
flip one flag (see "How to approve" at the end).

Sentences are the ones now in the pages. Where the notes used a `<…>` fill-in, the pages show a
literal `[RETENTION PERIOD — OWNER TO SET]` placeholder rather than an invented period (F5); a list
of every placeholder is at the bottom.

Facts relied on for v1 (confirmed by the owner): free app; no ads, analytics or crash SDKs; Supabase
(EU, eu-central-1) as processor; Google Maps SDK renders the map on Android; search coordinates sent
but not stored; facility submissions keep their chosen location until account deletion; email
accounts optional; deletion in app and at /delete-account; export in app; payments, photos, push and
OAuth off; community photos/reviews a later release.

---

## F1 — Location retention (Privacy Policy → "Location and facility discovery")

**Old** (ended the section at):
> Location coordinates may be sent to Relief's Supabase-backed facility queries or nearest-facility
> service for that search. The current product does not describe this as continuous or background
> tracking.

**New** (two paragraphs added after it):
> Search and map-view coordinates are used for that request and are not written to Relief's facility
> database. If you submit a new facility, the coordinates captured at submission become part of the
> proposed facility record and are kept with your account until you delete it.

**Why:** the nearest-facility query stores nothing, but an Add-a-facility submission persists the
submitter's coordinates. The policy previously never said what happens to coordinates. Also echoed
on the account-deletion page: "account-linked community submissions and reports **(including the
location recorded with a facility submission)**" are removed on deletion.

## F2 — Embedded Google Maps SDK (Privacy Policy → "Maps and external navigation")

**Old** (described only the app handoff):
> The mobile app can hand map or directions requests to Google Maps on Android. Google's own
> services may process information under Google's terms and privacy notices when you use that
> handoff. Relief does not control those external services.

**New** (paragraph added before it, handoff sentence kept):
> The app embeds the Google Maps SDK for Android to display maps and your approximate position; the
> SDK's own processing is governed by Google's terms and privacy notice (policies.google.com/privacy
> — linked). The app may also convert your current coordinates into a place label using the device
> geocoder.

**Why:** the app embeds the Maps SDK and shows the user's position; that is in-app processing, not
just an external handoff. Google's privacy notice is linked as a processor disclosure.

## F3 — Supabase identified as processor, EU region (Privacy Policy → "Account information")

**Old:**
> When you use the Relief mobile app, it currently processes Supabase email/password authentication,
> the account email or auth identity, display name and profile information, and a locally persisted
> authenticated session. These details support sign-in, account settings, and user-linked features.

**New** (this section now has two paragraphs; see F11 for the session wording):
> An account is optional. You can search for and view facilities in the Relief mobile app without
> signing in; the app uses Supabase email/password authentication, and the account email or auth
> identity, display name and profile information are processed only for signed-in users, to support
> sign-in, account settings, and user-linked features. The sign-in session is stored on your device
> in the app's standard local storage.
>
> Relief's mobile-app backend (account information and user-linked records) is hosted by Supabase in
> the EU (region eu-central-1). Supabase acts as a data processor acting on Relief's instruction;
> its privacy notice is at supabase.com/privacy-policy (linked), and its subprocessor list and
> Relief's data-processing agreement with it are available on request. No UK-only hosting or
> transfer guarantee beyond the EU region is stated here.

**Why:** the policy named Cloudflare for the website but never said where the *app* backend hosts
personal data or under what mechanism. You confirmed eu-central-1, so the region is stated plainly.
Also records that accounts are optional (guests can search without signing in).

## F4 — Children's clause (Privacy Policy, new "Children" section; Terms, "Using the website")

**Old:** nothing anywhere on the site.

**New** (Privacy):
> The Service is not directed at children under 13 and we do not knowingly design features for them.
> If we learn a child under 13 has created an account, contact us at privacy@findrelief.co.uk and we
> will delete it.

**New** (Terms):
> The Relief website and mobile app are not directed at children under 13 and are not designed for
> them. If we learn that a child under 13 has created an account, we will delete it; see the Privacy
> Policy.

**Why:** Play requires a truthful target-audience declaration and the app has no age gate. This is
the "not directed at under-13s" position; if you instead want teens in the audience, this wording
must change with the Play declaration (owner decision flagged in the notes).

## F5 — App-data retention periods (Privacy Policy, new "How long app data is kept" section; email paragraph reworded; GDPR cross-link)

**Old:** Privacy had no app-data retention at all; the email paragraph ended:
> Specific retention periods and final provider/transfer arrangements remain subject to legal
> review; no arbitrary fixed period is stated here.

**New** (new section):
> Account-linked records (favourites, submissions, corrections, reports) are kept until you delete
> your account. Temporary reports stop being shown after their expiry period (one to twenty-four
> hours depending on type) but are retained, marked expired, until account deletion.
>
> Supabase request-log retention: **[RETENTION PERIOD — OWNER TO SET]**. Supabase backup retention:
> **[RETENTION PERIOD — OWNER TO SET]**.

**New** (email paragraph ending):
> Correspondence retention period: **[RETENTION PERIOD — OWNER TO SET]**.

**Also:** the GDPR page now links to the Privacy Policy for how long records are kept.

**Why:** code keeps user-linked rows until account deletion and keeps expired temporary reports
until deletion; log/backup/correspondence periods are genuinely undecided, so they carry explicit
placeholders rather than invented numbers.

## F6 — Search text and rate-limit logging (Privacy Policy → "Location and facility discovery")

**New paragraph** (after the F1 sentences):
> Search text you type is sent to our backend to produce results and is not stored in Relief's own
> tables. To limit abuse, the type of action, your account identifier and a timestamp are recorded
> for a rolling window.

**Why:** typed town/postcode searches hit the backend, and rate limiting stores action + user ID +
timestamps; previously undisclosed.

## F7 — Marketing opt-out that cannot exist (GDPR page + en.json)

**Old:** `en.json` held "Right to Opt-Out — Unsubscribe from marketing communications" (not shown on
the visible rights list, but stale).

**New:** the two unused strings are deleted from `en.json`, and the GDPR rights section now says:
> Relief sends no marketing communications, so there is nothing to unsubscribe from; any email tied
> to your account is transactional — sign-in help and replies to your requests.

**Why:** Relief sends no marketing; advertising an opt-out is a contradiction a reviewer can catch.

## F8 — "LEGAL REVIEW REQUIRED" banners and dates (all three legal pages + en.json + config)

**Old:** banners hardcoded on Privacy, Terms and GDPR; `en.json` also held an unused
"requires final legal review before launch" string; dates were 18 August 2026 (Privacy) and
11 August 2026 (Terms); GDPR and /delete-account had no date.

**New:** each banner is wrapped in `{FEATURES.legalReviewPending && …}` driven by one flag in
`src/lib/config.ts`; the unused `legal_notice` string is deleted; all four pages now show
**Last updated: 27 November 2026**.

**Why:** Play reviewers open the privacy-policy URL, so the banners must be removable quickly and
safely — one line, not a hunt across pages. The banners remain **on** until you approve (see
"How to approve").

## F9 — User-content clause in Terms (new "Your contributions" section)

**Old:** Terms had no clause on user content at all.

**New:**
> You may submit facility information, corrections and temporary reports through the app. You must
> not submit unlawful, abusive or personal information about individuals. Submissions are reviewed
> before publication, and approved facility facts may remain publicly listed with your attribution
> removed even if you delete your account. Your submissions do not silently overwrite canonical
> facility records.
>
> The app's payments, photo uploads, reviews, push notifications and sign-in with other accounts are
> switched off for the current release; photo and review features are planned for a later release
> and, if they arrive, these terms will be updated before they become available.

**Why:** the app does take submissions/corrections/reports in; Terms needs rules, a moderation
statement and an outcome-on-deletion statement. The second paragraph matches the v1 feature flags.

## F10 — Contact-address consistency (Privacy Policy → "Who is responsible…")

**Old:**
> For privacy and data-protection questions, email privacy@findrelief.co.uk.

**New:**
> For privacy and data-protection questions, email privacy@findrelief.co.uk. For questions from app
> stores or general support, use support@findrelief.co.uk.

**Why:** the Play listing contact is support@, so the policy should point at the same address.

## F11 — Session storage wording (Privacy Policy → "Account information")

**Old:** "…and a locally persisted authenticated session."

**New:** "The sign-in session is stored on your device in the app's standard local storage."

**Why:** the session lives in unencrypted AsyncStorage; "locally persisted" could read as
"encrypted on device".

## F12 — Push/photo wording (no change)

The "Features not currently public" section on the Privacy page is kept as-is (payments, OAuth,
photo storage, push, review submission not described as active; no mobile analytics/crash SDK).
Terms' new contributions section repeats the same off-state. Update only if those features ship.

---

## Placeholders needing an owner decision (3)

| # | Page / section | Placeholder |
|---|----------------|-------------|
| 1 | Privacy → "How long app data is kept" | Supabase request-log retention: [RETENTION PERIOD — OWNER TO SET] |
| 2 | Privacy → "How long app data is kept" | Supabase backup retention: [RETENTION PERIOD — OWNER TO SET] |
| 3 | Privacy → "Email correspondence and retention" | Correspondence retention period: [RETENTION PERIOD — OWNER TO SET] |

Grep for `RETENTION PERIOD` to find them all.

## How to approve

1. Read the diffs for `src/pages/Privacy.tsx`, `Terms.tsx`, `Gdpr.tsx`, `DeleteAccount.tsx`,
   `src/locales/en.json` and `src/lib/config.ts` on this branch.
2. Settle the three retention placeholders above.
3. In `src/lib/config.ts`, change `legalReviewPending: true` to `legalReviewPending: false` — that
   single line removes every banner from all three pages.
4. Only then merge/deploy.

## Approval (2026-11-28)
The owner approved F1–F12 on 2026-11-28. Placeholders were set as follows:
- Supabase request logs: up to 7 days. That's the Pro plan figure; Free keeps 1 day.
- Backups: up to 7 days. Pro keeps 7 days of daily backups; Free has none.
- Correspondence: deleted 12 months after the enquiry closes, unless a legal obligation or claim needs it kept longer.

Relief is on Supabase Free today and moves to Pro before launch. The "up to" wording is true on both plans.
`legalReviewPending` is now `false`. The Privacy policy's "Last updated" date is 28 November 2026.
