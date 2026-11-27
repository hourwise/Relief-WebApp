# Play Console Release Checklist — Relief (owner-only, ordered)

Package `com.relief.app` (app `app.json:27`), versionCode 1 (app `app.json:28`).
Every step is in the Play Console (`play.google.com/console`) unless stated. Steps
12–13 must be done before any public visibility; do not click "Promote to
production" until every ☐ below is ticked.

1. ☐ **Create app.** Product name "Relief: UK Toilet Finder" (PLAY_LISTING_DRAFT.md),
   default language English (UK), kind: App, free.
2. ☐ **Play App Signing.** Opt in to Google-managed signing; generate/download an
   upload keystore for EAS builds (owner procedure in app repo docs); store the
   upload keystore securely and off-repo. Record Google's app-signing key SHA-1 —
   it must match the SHA-1 allow-listed on the Google Maps API key
   (app `app.config.js:31`; key restrictions guidance app
   `docs/ACCOUNTS_AND_ENVIRONMENT.md:73`).
3. ☐ **Create internal testing track** and add owner testers' Google accounts.
4. ☐ **Build for internal testing** via EAS (owner action, outside repos):
   production config, `RELIEF_TEST_MODE` off (test-mode-only screens: app
   `src/navigation/AppNavigator.tsx:324`); `EXPO_PUBLIC_PAYMENTS_ENABLED` unset
   (app `src/utils/env.ts:27`); no RevenueCat keys in the release env (app
   `src/services/revenuecat.ts:45-55`); `EXPO_PUBLIC_*` values are public by
   design and must contain no secrets (app `docs/ACCOUNTS_AND_ENVIRONMENT.md:36,55`).
   Upload the AAB to internal testing.
5. ☐ **Store listing.** Paste PLAY_LISTING_DRAFT.md name/short/full description;
   upload the 6 screenshots (shot list there; take from the step-4 build); icon +
   feature graphic. Category: Maps/Navigation.
6. ☐ **App access.** Declare the app **does not require a login** — guests search
   without an account (app `src/utils/guestAccess.ts:47-51,92`; anon grant on the
   search RPC app `supabase/migrations/20260806000100_repair_find_nearest_facilities.sql:122-124`).
   Leave "Testing credentials" empty; Play reviewers can use Need One Now directly.
7. ☐ **Content rating** questionnaire. Honest answers for v1: no violence, sexual
   content, gambling, user-generated *media* (photos are not in production builds —
   app `src/navigation/featureRoutes.ts:8`), but **yes** to "users can interact"
   via moderated submissions (`src/services/community.ts:32-48`). Expect Everyone;
   the UGC question may push it to Teen — owner reviews result.
8. ☐ **Target audience and content.** Do **not** include children/teens: the
   website legal pages have no children's clause (LEGAL_REVIEW_NOTES.md F4) and the
   app has no age gate. Set 18+ (or 13+ without child directed features), "Made for
   Kids" = No.
9. ☐ **Privacy policy URL.** `https://findrelief.co.uk/privacy` — only after the
   "LEGAL REVIEW REQUIRED" banner is removed from that page
   (LEGAL_REVIEW_NOTES.md F8; current banner `src/pages/Privacy.tsx:20-28`).
10. ☐ **Account deletion URL.** `https://findrelief.co.uk/delete-account`
    (page exists, `web:src/App.tsx:37`; fail-closed subscription caveat
    `web:src/pages/DeleteAccount.tsx:48`). In-app deletion also exists (app
    `src/screens/ProfileScreen.tsx:198-199`) — Play accepts either; the URL is
    simpler.
11. ☐ **Ads.** Declare **no ads** — no ad SDK is present (app `package.json`
    dependencies block).
12. ☐ **Data safety.** Fill the form from DATA_SAFETY_DRAFT.md — but first close
    every OWNER TO CONFIRM item in its §9 (Supabase region/logs, Maps SDK sharing
    question, RevenueCat SDK scanner behaviour, test-mode build flags). Mismatches
    between this form and the app binary or privacy policy are the usual
    rejection/ suspension cause.
13. ☐ **Production readiness review.** Regression on internal build: guest search,
    Need One Now ranking, Add-a-facility (stored coordinates — app
    `src/screens/AddFacilityScreen.tsx:94-112`), data export, delete-account happy
    path. Confirm deletion of an internal-test account succeeds end to end (app
    `supabase/functions/delete-account/index.ts:188,200`).
14. ☐ **Production rollout — staged** (e.g. 10% → 50% → 100%), only after 1–13 are
    ticked and the legal pages updated (LEGAL_REVIEW_NOTES.md priorities). Keep
    internal testing on the same signing key for future updates.
15. ☐ **Post-launch:** monitor Play Console policy alerts; the "Last updated"
    dates on Privacy/Terms pages (F8) must predate the data-safety declaration;
    add store listing note if any OWNER TO CONFIRM answer turns out different.

Blocked items to resolve before step 12: see DATA_SAFETY_DRAFT.md §9 and
LEGAL_REVIEW_NOTES.md F1–F4, F8.
