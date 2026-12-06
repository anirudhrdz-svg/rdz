# Forms, WhatsApp and CRM: current flow mapped to the proposed flow

**Isolation in the preview:** no request leaves the browser. Submissions are stored in `localStorage["hs-demo-leads"]` (last 20) and shown in a “Staging: payload that would go to TeleCRM” panel. WhatsApp buttons open a dialog showing the message instead of wa.me. `dataLayer` receives `generate_lead_preview` (no tags are loaded). Switch both `STAGING` flags only at launch.

## Current (live site, read 6 Dec 2026)

| Element | Live behaviour |
|---|---|
| Homepage form | Full name, Phone/WhatsApp, “I want to…” (6 options), “When do you plan to start?”, optional email, “Reply to me on WhatsApp” checkbox, honeypot |
| Popup form | First/last name, email, phone, nationality, business activity, description |
| Contact form | Name, phone with country code, email, “I want to…”, message, WhatsApp checkbox |
| Renewal page form | Name, phone, email, “What do you need?” (renewal / amendment / both / expired / cancellation) |
| Callback form | Phone only |
| WhatsApp | `wa.me/971506335059` with fixed texts per package or page; no reference code |
| Thank-you | Inline “Thank you, we've got it.” with a WhatsApp link; no separate URL seen |
| CRM | TeleCRM (per brief); endpoint not visible from the front end |

## Proposed

One form component everywhere (`enquiry()` in `build.mjs`):

| Field | Name | Notes |
|---|---|---|
| I want to | `need` | `start` · `expand` · `support`, preset from the page or `?need=` |
| (hidden) | `topic` | e.g. `renewal`, `accounting`, `formation`, `quote`, `market-entry`, from the page or `?topic=` |
| (hidden) | `package` | from `?package=` (pricing cards) |
| (hidden) | `authority`, `expiry` | from the renewal checker |
| Your name | `name` | required |
| Reply to me by | `method` | `whatsapp` · `phone` · `email`; one contact field whose label and keyboard follow the choice |
| Contact | `contact` | validated per method |
| What do you need? | `message` | placeholder changes with `need` |
| (hidden) | `source_page`, `utm` (utm_*, gclid, fbclid, ref), `referrer` hostname | attribution |
| (generated) | `ref` | `HS-WEB-XXXXXX`, also appended to the WhatsApp message |

**Success state:** “Thank you, [name]. Here's what happens next.” Three steps (reply channel and hours; a route-specific next step; a written itemised quote before payment), the reference, and an **editable** WhatsApp message built from the enquiry, for example:

> Hi Helen & Sons, my trade licence is coming up for renewal. What details do you need from me?
> Issuing authority: SAIF Zone (Sharjah Airport International Free Zone)
> Expiry: 2027-01-15
> Ref: HS-WEB-8K2Q1Z

No-JS fallback: the form `GET`s `/contact/thank-you/` (noindex). At launch it must `POST` to a server handler, not expose fields in the URL.

## Field mapping to TeleCRM (to confirm against TeleCRM's field list)

| Proposed field | TeleCRM field (assumed) | Live equivalent |
|---|---|---|
| `name` | Lead name | Full name / First + last |
| `contact` + `method` | Phone / WhatsApp / Email; preferred channel | Phone, email, WhatsApp checkbox |
| `need` + `topic` | Service interest (picklist) | “I want to…” |
| `message` | Notes | Message / Describe your business |
| `package` | Package interest | WhatsApp text only |
| `authority`, `expiry` | Custom: licence authority, expiry | Renewal form “What do you need?” |
| `source_page`, `utm`, `referrer` | Source, campaign, medium | not captured visibly |
| `ref` | External reference (also in the WhatsApp message, so a chat can be matched to the web lead) | none |
| — | Nationality, start timeline | Ask in the first conversation instead of the form |

## Tests to run when connected (staging CRM workspace only)

1. One lead per route (start, expand, support/renewal) lands with the correct service picklist value.
2. UTM and gclid survive from the landing page to the lead.
3. A WhatsApp chat that includes `Ref: HS-WEB-…` can be matched to the web lead.
4. Duplicate submissions (double-click) create one lead.
5. GA4 `generate_lead` fires once, with `lead_need` and `lead_topic`; the Google Ads conversion fires on the success state.
6. The honeypot / rate limit blocks a scripted submission.
