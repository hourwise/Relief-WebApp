# Website form setup (Cloudflare Pages)

The Contact, Report-a-bug and GDPR/data-rights forms submit to Cloudflare Pages
Functions in `functions/`. They are **off by default**: nothing changes for
visitors until the owner adds the settings below and redeploys.

| Endpoint | Page | Server file |
| --- | --- | --- |
| `POST /api/contact` | `/contact` | `functions/api/contact.ts` → `functions/_lib/forms.ts` |
| `POST /api/report-bug` | `/report-bug` | `functions/api/report-bug.ts` |
| `POST /api/gdpr-request` | `/gdpr-request` | `functions/api/gdpr-request.ts` |

Every request is validated again on the server (`src/lib/validation.ts` schemas,
strict field allowlist), checked against Cloudflare Turnstile, rate-limited
through Workers KV, and then mailed with Resend. A GDPR request returns a
non-sensitive reference such as `RL-20250612-3F1A9C4B7E` for the acknowledgement.

## 1. Cloudflare Pages environment variables

Pages project → **Settings → Environment variables** (set them for Production and
for Preview unless you only want them in production).

### Secrets — add with "Encrypt" (never plain text, never `VITE_`)

| Name | Purpose |
| --- | --- |
| `RESEND_API_KEY` | Resend API key used by `functions/_lib/forms.ts` to mail the team and send acknowledgements. Missing → every submit fails closed with `503`. |
| `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile secret key used by the server-side `siteverify` call. Missing → every submit fails closed with `400`. |

### Plain (non-secret) variables

| Name | Value | Purpose |
| --- | --- | --- |
| `VITE_FORMS_ENABLED` | `true` | The only switch the site reads. It turns the Contact, Report-bug and GDPR forms on at build time; unset or `false` keeps today's email-address behaviour. Add Facility stays off regardless. |
| `VITE_TURNSTILE_SITE_KEY` | your Turnstile **site** key | Public value rendered into the Turnstile widget. Without it the pages show "the spam check is not configured on this site" and the submit button stays disabled. |
| `RESEND_FROM_EMAIL` | e.g. `Relief Website <website@findrelief.co.uk>` | From-address for both the team notification and the visitor acknowledgement. Must use a sender/domain verified in Resend. Falls back to `Relief Website <hello@findrelief.co.uk>`. |
| `REQUIRE_TURNSTILE` | leave unset | Optional escape hatch read by `verifyTurnstile`. Only set it to `false` for a throwaway preview deployment; never in production, because it disables the spam check. |

## 2. KV binding for rate limiting

1. **Workers & Pages → KV → Create namespace**, name it something like
   `relief-form-rate-limits`.
2. Pages project → **Settings → Functions → KV namespace bindings**: add the
   binding with the variable name **`FORM_RATE_LIMIT_KV`** (exact spelling).

Without that binding the functions answer `503 Form service is not configured`
rather than sending mail — the forms fail closed, they never run unthrottled.

Counters are keyed by form kind + IP hash + time window:

| Form | Limit |
| --- | --- |
| contact | 5 submissions / 60 minutes |
| report-bug | 10 submissions / 60 minutes |
| gdpr-request | 1 submission / 24 hours |

Bodies are capped at 32 KB, non-`application/json` requests are rejected, and a
filled honeypot field returns a fake `202` with no mail sent.

## 3. Team inbox addresses

The packet refers to "team inbox variables", but `functions/_lib/forms.ts` has
**no environment variables for the recipients** — they are the hard-coded
`internalRecipientByKind` map near the top of the file:

| Form | Recipient (hard-coded) |
| --- | --- |
| contact | `hello@findrelief.co.uk` |
| report-bug | `support@findrelief.co.uk` |
| gdpr-request | `privacy@findrelief.co.uk` |

Only the **from** address is configurable (`RESEND_FROM_EMAIL`). To change a
recipient, edit that map in `functions/_lib/forms.ts` and redeploy. Visitor
replies reach the team through `reply_to` set to the submitted email address.

## 4. Turnstile

Cloudflare dashboard → **Turnstile → Widgets**: create a widget for the site,
allow-list the hostnames (`findrelief.co.uk`, `www.findrelief.co.uk`, the
`*.pages.dev` preview host), and copy the two keys: the **site key** goes into
`VITE_TURNSTILE_SITE_KEY`, the **secret key** goes into `TURNSTILE_SECRET_KEY`.
The widget script (`https://challenges.cloudflare.com/turnstile/v0/api.js`) is
only requested by the Contact, Report-bug and GDPR pages, and only when a site
key is configured and the flag is on.

## 5. Switching the forms on

1. Add the two secrets, `RESEND_FROM_EMAIL`, `VITE_TURNSTILE_SITE_KEY` and the
   `FORM_RATE_LIMIT_KV` binding.
2. Set `VITE_FORMS_ENABLED=true`.
3. Deploy. `VITE_` values are baked in at build time, so the deployment must
   rebuild (a redeploy of the same commit is enough if the variables changed).
4. To switch back off: unset `VITE_FORMS_ENABLED` (or set `false`) and redeploy.
   The endpoints stay mounted but fail closed if their secrets or the KV binding
   are missing.

No new npm dependencies were added, and no secret is ever exposed to the
browser: the only `VITE_` form variables are the feature flag and the public
Turnstile site key.

## 6. Test checklist

Run `npm test` (unit tests for the functions: schema rejection, oversized body,
`GET` → `405`, honeypot → `202` without mail, missing Turnstile config → `400`,
provider failure → `503` without leaking the secret) and `npm run build` before
deploying. Pages Functions need a Cloudflare runtime, so the end-to-end steps
below run against a **preview deployment**, not `npm run dev`.

- [ ] With no variables set at all: `/contact`, `/report-bug` and `/gdpr` show
      today's behaviour (email addresses / disabled preview form, no submit).
- [ ] After setting only `VITE_FORMS_ENABLED=true`: the forms render, and each
      says the spam check is not configured and keeps its submit button disabled.
- [ ] With all variables set: each form loads the Turnstile widget, and the
      submit button unlocks only after the challenge passes.
- [ ] Contact: an invalid email or missing consent shows an inline error and
      nothing is sent; a valid submission mails the team inbox and sends the
      visitor an acknowledgement.
- [ ] Report bug: valid submission reaches `support@findrelief.co.uk`; optional
      fields may be left empty.
- [ ] GDPR: valid submission returns an `RL-YYYYMMDD-XXXXXXXXXX` reference,
      shows it on screen and arrives in the acknowledgement email.
- [ ] `curl -X POST https://<deployment>/api/contact -H 'content-type: application/json' -d '{"name":"x"}'` → `400`.
- [ ] The same URL with a GET → `405`.
- [ ] Submit the contact form 6 times in an hour → the 6th returns
      "Please try again later" (`429`).
- [ ] Mail a filled-in honeypot field (devtools) → `202` and **no** email.
- [ ] Remove `RESEND_API_KEY` → submissions return `503` and no secret appears
      in the response or in Pages logs.
- [ ] `git grep -n "RESEND_API_KEY\|TURNSTILE_SECRET_KEY"` shows them only in
      `functions/` and this document — never in a `VITE_` variable.
