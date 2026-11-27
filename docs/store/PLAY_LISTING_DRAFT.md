# Play Store Listing Draft — Relief (REL-N5)

Draft only. All facts below are derived from the app source at Relief-App `93fe6f1`
and this website repo at `e40dd94`. Owner must review before pasting into Play Console.

Citation convention: `path:line` is relative to the **app repo** (`~/Projects/Relief-App-worker`)
unless prefixed with `web:` (relative to this website repo).

---

## App name (≤ 30 chars)

**`Relief: UK Toilet Finder`** — 24 characters.

Alternates (all ≤ 30):
- `Relief — Toilet Finder UK` (25)
- `Relief: Find Toilets Nearby` (27)

Package name: `com.relief.app` (`app.json:27`).

## Short description (≤ 80 chars)

**`Find free, accessible UK toilets by current opening status. No account needed.`** — 78 characters.

Alternate: `Open now? Unknown is unknown. Find UK toilets near you — no login.` (66)

## Full description (≤ 4000 chars; drafted length ≈ 1,700)

Relief helps you find clean, free and accessible public toilets near you — and tells
you honestly whether a place is actually open right now.

NEED ONE NOW
Tap "Need One Now" and Relief shows the nearest suitable toilet, ranked first by
whether it is open right now, then by how far away it is. If nobody has confirmed
opening hours, the place is shown as "Opening time unknown" — Relief never guesses
and never shows a place as open when it does not know.

WHAT YOU GET
• Nearest-first results on a map or in a list, with distance from where you are
• Clear status for every place: Open now, Opening time unknown, or Closed
• Real detail: wheelchair access, baby change, gender neutrality, whether it is
  free, and access notes
• Filter for the facilities you actually need
• Search by town, city or postcode — location is optional, and there is no account
  wall to search
• Sign in free (optional) to save favourite places and help the community

HONEST COMMUNITY DATA
Other users can submit new toilets, request corrections and report temporary
issues (closed, cleaning, busy). Nothing you submit silently changes the official
record: every contribution is reviewed before it is published, and temporary
reports expire automatically.

RESPECTFUL BY DESIGN
• No adverts. No in-app purchases. No premium tier in this version.
• No account required to search.
• You can download a copy of your account data or delete your account from inside
  the app at any time.
• Location is only used while you are using the app, to find toilets near you.

UK FIRST
Relief focuses on public facilities across the United Kingdom. Data comes from
public sources and reviewed community submissions. Facilities can change at short
notice — for a critical journey, check ahead where you can.

Relief is made by PCGsoft (Phil Geran), a UK sole trader. Feedback, support and
data requests: support@findrelief.co.uk. More at https://findrelief.co.uk

Honesty guard-rails (do NOT add): no "AI" claims (AI feature flag off — `src/utils/env.ts:31-37`); no "offline maps" or offline search (all queries are server-backed — `src/services/facilities.ts:99-120`); no "live/verified in real time" claims (status is derived from confirmed opening hours plus expiring community reports — `src/utils/reportTypes.ts:22-27`); no premium/subscription claims (payments off by default — `src/utils/env.ts:27`).

## Category

Primary: **Maps/Navigation** (Travel & Places). Alternate: Health & Fitness.

## Contact details

- Email: `support@findrelief.co.uk` (also published at `web:src/pages/Terms.tsx:97`)
- Website: `https://findrelief.co.uk` (`web:src/lib/config.ts:10`)
- Privacy policy: `https://findrelief.co.uk/privacy` (`web:src/App.tsx` privacy route)

## Screenshot shot list (6)

Take all screenshots from a **production build** (`RELIEF_TEST_MODE` off hides the
Feature Lab, which contains unreleased screens — `src/navigation/AppNavigator.tsx:324`).
Use a device or emulator at a recognisable UK location; phone frame optional.

1. **Home — "Need One Now"** — hero card with the urgent search entry point.
   Caption: "One tap to the nearest toilet that's open right now."
2. **Map results** — pins/clusters around the user with the blue position dot
   (rendered by the bundled Google Maps SDK — `src/components/FacilityMapBody.tsx:115,124`).
   Caption: "Every nearby facility on one map."
3. **List results** — rows with status chips (Open now / Opening time unknown / Closed)
   and distance, in Need-One-Now ranking order.
   Caption: "Ranked by open status first, then distance."
4. **Facility detail** — name, address, status, amenities (wheelchair, baby change,
   free), access notes. Caption: "The details that actually matter."
5. **Filters** — accessible / baby change / free filters only (advanced filters are
   off in production — `src/utils/env.ts:31-37`). Caption: "Filter for what you need."
6. **Profile & data** — "Download my data" and "Delete account" cards
   (`src/screens/ProfileScreen.tsx:198-199,218-224`), account optional note.
   Caption: "Search without an account. Take your data with you."

## Other listing fields

- Default language: English (UK). Tagline (optional): "Find Comfort, Feel Relief" (`web:src/lib/config.ts:8`).
- Ads: **none** — no ad SDK in `package.json`.
- In-app purchases: **none offered** — RevenueCat SDK is bundled but disabled (`src/utils/env.ts:27`); see RELEASE_CHECKLIST_OWNER.md step 11.
- Data safety form: use DATA_SAFETY_DRAFT.md.
