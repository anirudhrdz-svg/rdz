# Sitemap and visitor routes

Concept for helensons.ae, 6 December 2026. All URLs are the live URLs unless marked **new**.

## Main navigation (every page)

`Business Setup ▾` · `Corporate Services ▾` · `Pricing` · `About` · `Contact` · **Talk to a consultant** (button)

On mobile, the menu opens with **I already have a UAE company →** as its first item, followed by both service groups, then Pricing, About and Contact. A bottom dock holds *Talk to a consultant* and *WhatsApp*. The dock hides while a form, the hero buttons or the footer are on screen, and while the keyboard is open.

## Three routes from the first screen

```
Home  /
│  Hero: “Talk to a consultant” (→ #talk, need=start)   ·   “I already have a UAE company” (→ /services/#run)
│  “Where are you starting from?”
│
├── I’m starting my first company ─────────► /services/#start
│      ├─ /company-formation-in-uae/                 compare mainland · free zone · offshore   [built]
│      │     ├─ /company-formation-in-uae/mainland-company-formation-dubai/
│      │     ├─ /company-formation-in-uae/free-zone-company-formation-dubai/
│      │     └─ /company-formation-in-uae/offshore-business-setup-dubai/
│      ├─ /pricing/                                   first year vs renewal                    [built]
│      ├─ /ready-made-companies-for-sale-uae/
│      ├─ /uae-residence-visa/investor-partner-employment-visa-uae/
│      └─ /bank-account-opening-assistance-uae/corporate-bank-account-opening/
│      → enquiry: need=start (topic=formation | quote, package=…)
│
├── I’m expanding into the UAE ────────────► /services/#expand
│      ├─ Market-entry consultation → /contact/?need=expand&topic=market-entry   (new page /market-entry-uae/ proposed)
│      ├─ /company-formation-in-uae/mainland-company-formation-dubai/
│      ├─ /area/ (+ 9 emirate / free zone pages)
│      ├─ /uae-residence-visa/investor-partner-employment-visa-uae/   (staff)
│      ├─ /pro-services-uae/labour-immigration-approvals/
│      ├─ /accounting-tax-services-dubai/payroll-audit-support-uae/
│      └─ /pro-services-uae/document-clearing-attestation-uae/
│      → enquiry: need=expand (topic=market-entry)
│
└── I already run a UAE business ──────────► /services/#run
       ├─ /company-formation-in-uae/trade-license-renewal-dubai/    renewals & amendments     [built]
       ├─ /accounting-tax-services-dubai/accounting-bookkeeping-services-dubai/                [built]
       ├─ /accounting-tax-services-dubai/corporate-tax-registration-filing-uae/
       ├─ /accounting-tax-services-dubai/vat-registration-return-filing-uae/
       ├─ /uae-residence-visa/uae-family-visa/ · /uae-residence-visa/uae-golden-visa/
       ├─ /pro-services-uae/ongoing-government-liaison/ · /pro-services-uae/emirates-id-medical-processing/
       ├─ /corporate-compliance-uae/esr-ubo-filings-uae/ · /corporate-compliance-uae/regulatory-compliance-licence-maintenance/
       └─ /company-formation-in-uae/company-liquidation-deregistration-uae/
       → enquiry: need=support (topic=renewal | accounting | …)
```

Each group ends with a link back to **All services** (`/services/`).

## Homepage story sequence

| # | Section | Visitor decision | Helen & Sons contribution | Take-away | Links to |
|---|---|---|---|---|---|
| 1 | Hero: *Your first UAE client is waiting.* | Is this for me? | A plain offer: setup options, first-year cost, renewal | Two actions: talk, or skip to owner support | `#talk`, `/services/#run` |
| 2 | *Where are you starting from?* | Which situation is mine? | Three routes | The relevant group of services | `/services/#start|#expand|#run` |
| 3 | *Where will your customers be?* | Mainland, free zone or offshore | The four questions a consultant asks; two illustrative founders | Answers to bring to the first meeting | `/company-formation-in-uae/` + 3 guides |
| 4 | *What will it cost to open, and what will it cost to renew?* | Which package fits the budget | First-year and renewal side by side, visa allocation, inclusions | An itemised-quote request | `/pricing/`, quote form |
| 5 | *The licence is issued. Now a customer wants an invoice.* | Bank, books, first hire, renewal | The person or team at each moment | A file, books, a hiring timeline, a renewal quote | Banking, accounting, visas, PRO, renewals |
| 6 | Client story (Ertaqy FZ-LLC) | Can I trust them when something goes wrong? | Documented actions | Evidence | Case study, `/about/#reviews` |
| 7 | *Since 2007…* + four offices | Where can I meet someone? | Address, hours, map link per office | The right door | `/contact/#office`, `/about/` |
| 8 | *What are you trying to get done?* | Start, expand, or support | A short form + WhatsApp with the message prefilled | Reference number and next step | — |

## Page templates

| Template | Used by | Built example |
|---|---|---|
| Home (story) | `/` | yes |
| Route hub | `/services/` | yes |
| Service page: five questions (who comes here, the decision, what we do, what to bring, how to start) + answer block | every service URL | formation, renewals, bookkeeping |
| Pricing | `/pricing/` | yes |
| About | `/about/` | yes |
| Contact + offices | `/contact/`, proposed branch pages | yes |
| Guide (blog post) with answer block, reviewer and date | 118 posts | specified in `09-service-template-and-content-plan.md` |
| Location (emirate / free zone) | `/area/*` | specified |
| Client story | `/case-studies/*` | home section 6 shows the pattern |
