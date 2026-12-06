# Answer sections (AEO) and citable material (GEO)

## Rules every answer block follows

1. Sits immediately under the page's most important question, as an `h2` worded the way people ask it.
2. The first paragraph is complete on its own: **who it applies to**, **what changes the answer**, **the next useful step**.
3. A table for comparisons, a numbered list for sequences, a checklist for documents.
4. Plain HTML, visible at every breakpoint. No accordions, tabs or images for essential answers.
5. A meta line: applies to, reviewer name and role, last reviewed date, official source link.
6. Follow-up questions only when they add information from real consultations.

## Completed answer: Pricing (`/pricing/`)

**How much will I pay to set up and renew a UAE company?**

> The total depends on the licensing authority, business activity and number of visas you need. Compare the first-year setup total with the renewal total for the same package. Check whether the figure covers visa processing, workspace and any activity-specific approvals.

*Applies to: new companies using a Helen & Sons package. Prices are Helen & Sons pricing, not government fee schedules. Next step: request an itemised quote for your activity.*

Followed by the comparison, which is rendered from pricing record `HS-PRICE-2026-12` in `data/content.mjs`:

| Helen & Sons package pricing, AED | Zero Visa (free zone) | One Visa (free zone) | Mainland | Offshore |
|---|---|---|---|---|
| First-year total | 4,888 | 11,999 | 24,800 | On request |
| Renewal | 4,888 / year | 9,500 / year | 18,000 / year, varies by activity | 4,500 / year ⚑ |
| Visas in package | None | 1 investor visa | 1 investor visa ⚑ | None (can’t sponsor) |
| Visa processing | — | Medical and Emirates ID included | ⚑ conflicting wording on live site | — |
| Licence usually issued in | 3–5 working days | 5–7 working days | 7–10 working days | 3–5 working days |

*Source: published price list at helensons.ae/pricing/ and the homepage, read 6 December 2026. Validity date: **pending**. Approver: **pending**. ⚑ = to confirm.*

“Request an itemised quote” appears in the bar directly above the table, in the last row of every column, and in the enquiry form below.

### Pricing record: rules

* One record (`pricing` in `data/content.mjs`) feeds Home, Formation and Pricing. No amount is typed anywhere else.
* Before launch, every record needs `validUntil` and `approvedBy`. The build should then fail if either is empty (add the check when the record is approved).
* Estimates must carry a visible “Estimate” label; none are shown today.
* Conflicts found on the live site, to resolve before publishing:
  1. **Mainland visa:** the homepage lists “Investor Visa” and “Medical & Emirates ID”, but the pricing page lists “Investor visa quota eligibility”. Is visa processing included?
  2. **Offshore:** setup is “On request”, but the comparison table shows a renewal of AED 4,500.
  3. **Validity:** the pricing page says it shows “when each offer ends”, but no end date is displayed.
  4. **SAIF Zone page:** it quotes “from around AED 10,800”, which is not in the package list. Either add a SAIF Zone package to the record or remove the figure.
  5. **Cost calculator:** the homepage mentions “the cost calculator”, but no calculator URL was found. Link it or remove the mention.

## Completed answer: Formation (`/company-formation-in-uae/`)

**Should I set up my UAE company on the mainland or in a free zone?**

> Choose by where your customers are. A mainland licence suits businesses that sell directly to customers and companies inside the UAE. A free zone licence usually costs less to start and suits companies whose customers are abroad or online. Offshore suits holding and international trade, with no UAE visa. Your business activity, the premises the authority requires and the number of visas you need can change the answer, so confirm your activity with a consultant before you pay.

Followed by the four-question comparison table (customers, activity, premises, visas × mainland, free zone, offshore), with links to the three jurisdiction guides. Reviewer: named setup consultant (**pending**).

## Completed answer: Renewals

**When does your trade licence expire?** The answer block, the expiry-date and authority checker, and a checklist split into “Every renewal” and “Only if it applies”. Reviewer: Mohamed Abbas, Head of Renewals & Client Retention (**sign-off pending**). Fine amounts and grace periods are deliberately **not** stated: they differ by authority and change. The live page's “around AED 250 per month” is unsourced. Restore it only with a DET citation and a date.

## Completed answer: Bookkeeping

**What records should I keep from my first UAE invoice?** Checklist of six record types. Retention periods and tax-invoice fields are **not** stated until the senior accountant confirms the current Federal Tax Authority wording and the exact FTA page links. (The FTA homepage is linked meanwhile.)

## GEO: original material worth citing

Each priority guide gets one contribution Helen & Sons can verify, with the activity, the emirate or authority, the date and the source placed next to the claim.

| Page | Contribution | Who verifies | Status |
|---|---|---|---|
| `/pricing/` | **Annotated sample quotation**: one anonymised real quote, each line labelled *government fee / free zone fee / Helen & Sons fee / optional*, with activity, authority and quote date | Consultant who prepared it + finance | Placeholder in preview |
| Renewals | **Renewal checklist per authority**, reviewed and dated by the Head of Renewals; “last used on a renewal in [month]” | Mohamed Abbas | Structure built; content pending |
| Formation | **Two setup routes compared for one documented client** (e.g. why a consultancy chose a free zone over the mainland), with the client's permission | Setup consultant + client consent | Pending source |
| Bookkeeping | **First-90-days bookkeeping calendar** for a new free zone company, with FTA links for each tax date | Senior accountant | Pending |
| Banking | **Why applications stall**: the five document mismatches the team sees most often, counted from the last N files (anonymised), and a clear statement that banks decide independently | Banking team | Pending data |

### Attribution pattern (for every citable passage)

```
<p class="answer__meta">
  Applies to: Sharjah mainland licences (SEDD). Reviewed by: [Name], [actual role], Helen & Sons ·
  Last reviewed: [date] · Official source: <a href="[authority page]">[Authority]</a>
</p>
```

* Brand: **Helen & Sons**. Legal entity where it matters (footer, office markup): *Helen and Sons Consultancy FZE* (head office) and the branch entities listed in `data/content.mjs`.
* Company fees are always labelled **Helen & Sons pricing**. Government fees are attributed to the authority.
* Assign a reviewer to each time-sensitive page, with a review date at least quarterly (renewals, tax, pricing monthly).
* Being cited by a model or search engine is an observed result, not something we control. Measure it with the sample log in `11-measurement-plan.md`.
