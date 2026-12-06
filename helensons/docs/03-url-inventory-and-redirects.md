# URL inventory and redirect plan

Read-only inventory of helensons.ae taken on 6 December 2026 from `/sitemap_index.xml` (11 child sitemaps, 170 URLs). The full list is in `data/live-urls.txt`.

## Principle

**Every live URL keeps its address in the redesign.** None of the pages built in the preview changes URL, so no redirect is required to launch the concept. The only redirects proposed are consolidations of overlapping guides. Each one is a hypothesis: apply it only after Search Console shows two URLs splitting impressions for the same queries, and after the owner of the content agrees.

## Counts

| Type | URLs |
|---|---|
| Guide (blog post) | 118 |
| Location / jurisdiction | 10 |
| Core page | 7 |
| Blog category | 6 |
| Service: company formation | 6 |
| Service: accounting & tax | 5 |
| Service: PRO | 5 |
| Service: visas | 4 |
| Service: banking | 3 |
| Service: compliance | 3 |
| Case study | 2 |
| Home | 1 |

## New URLs proposed

| Proposed URL | Purpose | Status |
|---|---|---|
| `/contact/saif-zone/`, `/contact/business-bay-dubai/`, `/contact/al-qasimia-sharjah/`, `/contact/ajman/` | Branch pages with local content (arrival, photos, services handled there) for local search | Proposed. Build only once arrival notes and photographs exist; until then `/contact/#saif-zone` etc. carry the content |
| `/market-entry-uae/` | Destination for the “expanding into the UAE” route | Proposed. In the preview the route goes to `/services/#expand` and then to `/contact/?need=expand&topic=market-entry` |
| `/contact/thank-you/` | Form fallback and conversion page | Check whether the live form already uses a thank-you URL; keep the same one if so |

## Proposed consolidations (hypotheses, not applied)

All 301. Keep the target, merge any unique content into it first, update internal links, then redirect.

| Cluster | Keep | Redirect to it (after GSC review) |
|---|---|---|
| Mainland vs free zone | `/company-formation-in-uae/` (decision page) and `/free-zone-vs-mainland-cost-comparison-in-dubai/` (cost angle) | `/mainland-vs-free-zone-vs-offshore-which-dubai-structure-fits-your-business/`, `/free-zone-vs-mainland-companies/`, `/freezone-and-mainland-companies/` → `/mainland-vs-free-zone-vs-offshore-in-the-uae-which-structure-actually-fits-your-business/` |
| Licence renewal | `/company-formation-in-uae/trade-license-renewal-dubai/` | `/renewing-your-dubai-trade-license-in-2026/` → `/trade-license-renewal-in-dubai-deadlines-fees-how-to-avoid-penalties/` (keep one guide that links to the service) |
| PRO services | `/pro-services-uae/` | `/pro-services-in-uae/`, `/corporate-pro-services-dubai/`, `/corporate-pro-services-in-dubai/` → `/pro-services-in-dubai/`; keep `/what-are-pro-services-in-uae/` as the definitional guide |
| Starting a business in Dubai | `/start-a-business-in-dubai/` | `/how-to-setup-a-business-in-dubai/`, `/setting-up-business-in-dubai/`, `/business-in-dubai/`, `/dubai-business-setup-guide/`, `/your-ultimate-guide-to-starting-a-business-in-dubai-all-you-need-to-get-started/` |
| Best consultancy | `/top-10-business-setup-consultants-in-dubai/` | `/best-consultancy-in-uae/`, `/best-consultancy-in-dubai/` (review: self-ranking lists are weak evidence; consider rewriting as “how to choose a consultant”) |
| VAT | `/accounting-tax-services-dubai/vat-registration-return-filing-uae/` | `/uae-vat-registration/` → `/vat-registration-in-the-uae/` |
| Corporate tax | `/accounting-tax-services-dubai/corporate-tax-registration-filing-uae/` | `/uae-corporate-tax-services/` → service page; keep `/corporate-tax-in-uae/` as the guide |
| Golden Visa | `/uae-residence-visa/uae-golden-visa/` | `/golden-visa-for-investors/`, `/how-to-get-a-golden-visa-in-uae/` → `/uae-golden-visa-eligibility/` |
| Liquidation | `/company-formation-in-uae/company-liquidation-deregistration-uae/` | `/company-liquidation-services-in-dubai/` → service page; keep `/how-to-close-a-company-in-dubai/` and `/company-liquidation-cost-in-uae/` |
| Cheapest free zone | `/cheapest-free-zone-in-dubai/` | `/top-10-cheapest-freezones-in-the-uae/` (or keep both if one targets the UAE and the other Dubai, and GSC confirms they don’t compete) |

Example Netlify / Cloudflare `_redirects` lines, for when a consolidation is approved:

```
/freezone-and-mainland-companies/  /mainland-vs-free-zone-vs-offshore-in-the-uae-which-structure-actually-fits-your-business/  301
/uae-vat-registration/             /vat-registration-in-the-uae/  301
```

Keep query strings (`utm_*`, `gclid`, `fbclid`) on redirect. Campaign landing URLs must be listed from Google Ads and Meta before any redirect is applied, and excluded if they still run.

## Full inventory

| URL | Type | Treatment in the redesign |
|---|---|---|
| `/accounting-tax-services-dubai/` | Service: accounting & tax | Service template (five questions) |
| `/accounting-tax-services-dubai/payroll-audit-support-uae/` | Service: accounting & tax | Service template (five questions) |
| `/accounting-tax-services-dubai/vat-registration-return-filing-uae/` | Service: accounting & tax | Service template (five questions) |
| `/accounting-tax-services-dubai/corporate-tax-registration-filing-uae/` | Service: accounting & tax | Service template (five questions) |
| `/accounting-tax-services-dubai/accounting-bookkeeping-services-dubai/` | Service: accounting & tax | Built in preview |
| `/area/` | Location / jurisdiction | Location template |
| `/area/saif-zone-business-setup-in-uae/` | Location / jurisdiction | Location template |
| `/area/abu-dhabi-free-zone-company-formation/` | Location / jurisdiction | Location template |
| `/area/dubai-free-zone-company-formation/` | Location / jurisdiction | Location template |
| `/area/business-setup-services-in-fujairah/` | Location / jurisdiction | Location template |
| `/area/business-setup-services-in-ras-al-khaimah/` | Location / jurisdiction | Location template |
| `/area/business-setup-services-in-umm-al-quwain/` | Location / jurisdiction | Location template |
| `/area/business-setup-in-sharjah/` | Location / jurisdiction | Location template |
| `/area/business-setup-services-in-ajman/` | Location / jurisdiction | Location template |
| `/area/business-setup-services-in-abu-dhabi/` | Location / jurisdiction | Location template |
| `/bank-account-opening-assistance-uae/` | Service: banking | Service template (five questions) |
| `/bank-account-opening-assistance-uae/corporate-bank-account-opening/` | Service: banking | Service template (five questions) |
| `/bank-account-opening-assistance-uae/personal-bank-account-uae-investors/` | Service: banking | Service template (five questions) |
| `/case-studies/ertaqy-fz-llc/` | Case study | Client story template |
| `/category/company-formation/` | Blog category | Category listing (noindex candidate, decide after GSC) |
| `/category/visa-residency/` | Blog category | Category listing (noindex candidate, decide after GSC) |
| `/category/pro-services/` | Blog category | Category listing (noindex candidate, decide after GSC) |
| `/category/accounting-tax/` | Blog category | Category listing (noindex candidate, decide after GSC) |
| `/category/banking/` | Blog category | Category listing (noindex candidate, decide after GSC) |
| `/category/compliance/` | Blog category | Category listing (noindex candidate, decide after GSC) |
| `/company-formation-in-uae/` | Service: company formation | Built in preview |
| `/company-formation-in-uae/trade-license-renewal-dubai/` | Service: company formation | Built in preview |
| `/company-formation-in-uae/company-liquidation-deregistration-uae/` | Service: company formation | Service template (five questions) |
| `/company-formation-in-uae/offshore-business-setup-dubai/` | Service: company formation | Service template (five questions) |
| `/company-formation-in-uae/free-zone-company-formation-dubai/` | Service: company formation | Service template (five questions) |
| `/company-formation-in-uae/mainland-company-formation-dubai/` | Service: company formation | Service template (five questions) |
| `/corporate-compliance-uae/` | Service: compliance | Service template (five questions) |
| `/corporate-compliance-uae/esr-ubo-filings-uae/` | Service: compliance | Service template (five questions) |
| `/corporate-compliance-uae/regulatory-compliance-licence-maintenance/` | Service: compliance | Service template (five questions) |
| `/` | Home | Built in preview |
| `/ready-made-companies-for-sale-uae/` | Core page | Core template |
| `/about/` | Core page | Built in preview |
| `/blog/` | Core page | Core template |
| `/contact/` | Core page | Built in preview |
| `/services/` | Core page | Built in preview |
| `/privacy-policy/` | Core page | Core template |
| `/case-studies/` | Case study | Client story template |
| `/pricing/` | Core page | Built in preview |
| `/vara-license-in-dubai/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/dubai-islamic-bank-open-account-online/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/power-of-attorney-in-the-uae/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/mohre-enquiry-services/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/gdrfa-fine-check-in-dubai/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/partner-visa-in-dubai-cost-requirements/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/local-sponsor-in-dubai/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/import-export-license-in-dubai-cost/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/golden-visa-for-investors/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/crypto-license-in-ifza/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/icv-certificate-uae/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/trademark-registration-dubai/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/auditing-services-in-the-uae/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/dnfbp-registration-uae/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/aml-compliance-for-real-estate-agents-in-dubai/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/uae-tax-residency-certificate-cost/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/tax-residency-certificate-uae-90-day-rule/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/offshore-company-formation/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/rak-offshore-vs-jafza-offshore/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/free-zone-vs-mainland-cost-comparison-in-dubai/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/dmcc-vs-jafza-vs-ifza-which-dubai-free-zone/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/cheapest-free-zone-in-dubai/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/uae-visit-visa-to-business-visa/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/us-llc-vs-uae-free-zone-company/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/llc-vs-fzco-vs-branch/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/employee-vs-family-vs-investor-sponsorship-visa/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/how-to-open-an-offshore-bank-account-as-non-resident/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/uae-golden-visa-eligibility/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/uae-visa-types-explained/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/uae-sponsorship-visa-rejected/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/uae-sponsorship-visa-parents-family/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/pro-services-in-dubai-in-house-vs-outsourced/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/renewing-your-dubai-trade-license-in-2026/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/pro-services-in-dubai/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/company-liquidation-services-in-dubai/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/company-liquidation-cost-in-uae/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/uae-banks-reject-corporate-accounts/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/how-to-close-a-company-in-dubai/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/freelance-visa-vs-business-license-in-dubai/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/opening-a-corporate-bank-account-in-dubai/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/start-a-trading-business-in-dubai/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/uae-corporate-tax-services/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/corporate-pro-services-in-dubai/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/start-a-business-in-dubai/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/trading-license-in-uae-complete-guide/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/what-is-the-difference-between-fze-and-fzco/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/dubai-mainland-company-formation-cost-guide/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/how-to-open-a-travel-agency-in-dubai-uae/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/how-to-set-up-company-in-saif-zone/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/top-10-cheapest-freezones-in-the-uae/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/start-business-in-dubai-as-foreigner/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/business-setup-activities-in-saif-zone/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/common-mistakes-businesses-make-without-pro-services-in-the-uae/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/business-ideas-in-dubai/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/how-to-setup-a-business-in-dubai/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/pro-service-saif-zone/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/ecommerce-license-dubai/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/why-uae-banks-ask-for-source-of-funds/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/small-business-ideas-in-dubai-with-low-investment/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/vat-registration-in-the-uae/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/difc-wills-vs-uae-wills/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/do-you-need-a-cfo-or-a-bookkeeper/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/write-a-resignation-letter-in-uae/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/mainland-vs-free-zone-vs-offshore-in-the-uae-which-structure-actually-fits-your-business/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/mainland-vs-free-zone-vs-offshore-which-dubai-structure-fits-your-business/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/what-is-the-cost-of-trade-license-in-dubai/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/no-objection-certificate-noc-in-uae/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/advantages-of-setting-up-a-business-in-saif-zone/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/salary-certificate-in-uae/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/real-estate-business-in-dubai/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/top-10-business-setup-consultants-in-dubai/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/trade-license-renewal-in-dubai-deadlines-fees-how-to-avoid-penalties/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/12-profitable-business-ideas-in-dubai/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/sole-proprietorship-dubai-foreigner-guide/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/how-to-start-a-business-in-the-uae-as-an-expat/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/how-to-get-a-golden-visa-in-uae/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/uae-company-registration-process-step-by-step-guide/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/role-of-foundation-in-asset-protection-planning/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/how-much-does-it-cost-to-set-up-a-freezone-company-in-the-uae/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/wills-in-uae-complete-guide-for-expats-to-protect-assets-and-family/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/family-visa-uae-costs-requirements/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/minimum-investment-to-start-business-in-dubai-guide/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/how-to-open-a-company-in-sharjah-freezone/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/uid-number-in-uae/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/icp-smart-services-in-uae/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/forex-trading-company-dubai/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/how-to-setup-company-in-adgm/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/llc-company-formation-in-dubai/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/interior-design-company-in-dubai/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/how-to-start-a-car-wash-business-in-dubai/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/government-approvals-for-business-in-uae/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/pro-services-in-sharjah-and-saif-zone-uae/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/freezone-and-mainland-companies/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/pro-services-in-uae/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/how-to-setup-business-in-dubai-for-uk-entrepreneurs/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/10-reasons-why-entrepreneurs-are-moving-to-dubai/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/benefits-of-setting-up-company-masdar-city-free-zone/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/dubai-business-setup-guide/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/what-are-pro-services-in-uae/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/best-consultancy-in-uae/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/business-consultancy-in-sharjah/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/dubai-multi-commodities-centre-dmcc/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/free-zone-vs-mainland-companies/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/corporate-pro-services-dubai/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/top-reasons-to-start-a-business-in-2025/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/pro-visa-services-in-dubai/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/best-consultancy-in-dubai/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/why-business-in-dubai/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/start-car-rental-business-uae/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/benefits-of-doing-business-in-dubai/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/audit-periods-uae-mainland-vs-freezone/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/setting-up-business-in-dubai/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/saif-zone-employment-contract/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/business-in-dubai/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/uae-vat-registration/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/corporate-tax-in-uae/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/your-ultimate-guide-to-starting-a-business-in-dubai-all-you-need-to-get-started/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/best-place-start-business-uae/` | Guide (blog post) | Guide template (answer block + reviewer) |
| `/pro-services-uae/` | Service: PRO | Service template (five questions) |
| `/pro-services-uae/ongoing-government-liaison/` | Service: PRO | Service template (five questions) |
| `/pro-services-uae/labour-immigration-approvals/` | Service: PRO | Service template (five questions) |
| `/pro-services-uae/emirates-id-medical-processing/` | Service: PRO | Service template (five questions) |
| `/pro-services-uae/document-clearing-attestation-uae/` | Service: PRO | Service template (five questions) |
| `/uae-residence-visa/` | Service: visas | Service template (five questions) |
| `/uae-residence-visa/investor-partner-employment-visa-uae/` | Service: visas | Service template (five questions) |
| `/uae-residence-visa/uae-family-visa/` | Service: visas | Service template (five questions) |
| `/uae-residence-visa/uae-golden-visa/` | Service: visas | Service template (five questions) |
