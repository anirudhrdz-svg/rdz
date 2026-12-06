# Service page template and content plan

## Template: `servicePage()` in `build.mjs`

Order is fixed. Every service page answers five questions in this order:

| Block | Content rule | Example (renewals) |
|---|---|---|
| Kicker | Group · service | Corporate services · Renewals and amendments |
| H1 | The visitor's situation in their words, not the service name | Renew your trade licence before it expires, and change what needs changing at the same time. |
| Opening line | Who should keep reading, and what they'll get | If your licence expires in the next two months, or already has, start here… |
| **Answer block** | The page's most important question as an `h2`, then a standalone answer (who, what changes it, next step), then a table, list or checklist, then the reviewer meta line | When does your trade licence expire? + expiry checker |
| 1 · Who comes here? | Two or three concrete situations | Owners whose licence expires within about 60 days… |
| 2 · What decision are you facing? | The choice the visitor owns, with consequences | Renew as is, or amend in the same application |
| 3 · What will Helen & Sons do? | A numbered sequence, then the person or team who does it | 5 steps + Mohamed Abbas |
| 4 · What information should you bring? | A checklist; split “always” and “only if” | Licence copy, issuing authority, Ejari… |
| Extras (optional) | Real follow-up questions, related services **only where the connection makes sense** | Expired licence? Multi-year? |
| 5 · How can you start? | Enquiry form preset with `need` and `topic`; WhatsApp message written for this service | need=support, topic=renewal |

Opening questions written for each service (each is distinct):

| Service URL | Opening question (H2 of the answer block) | First thing we ask for | Preset |
|---|---|---|---|
| `/company-formation-in-uae/trade-license-renewal-dubai/` | When does your trade licence expire? | Issuing authority + expiry date | support / renewal |
| `/accounting-tax-services-dubai/accounting-bookkeeping-services-dubai/` | What records should I keep from my first UAE invoice? *(H1: Who’s keeping track of the invoices you’ve already sent?)* | Monthly transaction count, VAT status | support / accounting |
| `/company-formation-in-uae/` | Should I set up on the mainland or in a free zone? | Activity, customer location, visas | start / formation |
| `/company-formation-in-uae/mainland-company-formation-dubai/` | Will you sell directly to customers in the UAE? | Activity list, premises plan | start / mainland |
| `/company-formation-in-uae/free-zone-company-formation-dubai/` | Will most of your customers be outside the UAE? | Activity list, visa count | start / free-zone |
| `/company-formation-in-uae/offshore-business-setup-dubai/` | What will the company hold or trade, and where? | Purpose, shareholder structure | start / offshore |
| `/company-formation-in-uae/company-liquidation-deregistration-uae/` | Has the company stopped trading, or is it about to? | Licence, visas still active, open liabilities | support / liquidation |
| `/ready-made-companies-for-sale-uae/` | Do you need a licence with a history, or just a faster start? | Activity, timeline | start / ready-made |
| `/uae-residence-visa/investor-partner-employment-visa-uae/` | Who needs the visa: you, a partner or an employee? | Licence, visa quota, passport | support / visa |
| `/uae-residence-visa/uae-family-visa/` | Who are you sponsoring, and what's your salary or company status? | Your visa, tenancy, relationship documents | support / family-visa |
| `/uae-residence-visa/uae-golden-visa/` | Which Golden Visa category might you qualify under? | Category evidence (salary, property, company) | support / golden-visa |
| `/pro-services-uae/emirates-id-medical-processing/` | Is this a new Emirates ID, a renewal or a replacement? | Entry permit or visa page | support / eid |
| `/pro-services-uae/document-clearing-attestation-uae/` | Which country issued the document, and where will it be used? | Document type, issuing country | support / attestation |
| `/pro-services-uae/labour-immigration-approvals/` | How many people are you hiring, and in which roles? | Licence, quota, job titles | expand / hiring |
| `/pro-services-uae/ongoing-government-liaison/` | How many government transactions does the company run each month? | List of recurring tasks | support / pro |
| `/bank-account-opening-assistance-uae/corporate-bank-account-opening/` | Can you show where the company's money will come from? | Activity, expected turnover, source of funds | start / banking |
| `/bank-account-opening-assistance-uae/personal-bank-account-uae-investors/` | Are you resident yet, or still applying for your visa? | Visa status, salary or income proof | support / personal-banking |
| `/accounting-tax-services-dubai/vat-registration-return-filing-uae/` | Have your taxable supplies passed the registration threshold? | Last 12 months' sales | support / vat |
| `/accounting-tax-services-dubai/corporate-tax-registration-filing-uae/` | When does your company's first tax period end? | Licence date, financial year | support / corporate-tax |
| `/accounting-tax-services-dubai/payroll-audit-support-uae/` | Does your free zone or bank ask for audited accounts? | Year-end, books status | support / audit |
| `/corporate-compliance-uae/esr-ubo-filings-uae/` | Who are your company's ultimate beneficial owners? | Shareholder chain | support / ubo |
| `/corporate-compliance-uae/regulatory-compliance-licence-maintenance/` | Which of your approvals or leases expire before your licence does? | Approval list, Ejari | support / maintenance |
| `/area/*` (9 location pages) | What does a company in [zone/emirate] cost and allow? | Activity, visas | start / area |

Regulatory statements on each page link to the responsible authority (DET, SEDD, the free zone, MOHRE, ICP or GDRFA, FTA) and carry a reviewer and a date.

## Guide template (118 posts)

1. H1 = the question as people search it.
2. Answer block in the first screen (same rules as above), reviewer and date.
3. Body: the conditions and exceptions, with a table, list or checklist where it fits.
4. “What Helen & Sons can do” paragraph linking to **one** relevant service page (descriptive anchor).
5. Related guides: no more than three, in the same cluster.
6. `Article` markup with `author` (Person, real role) and `dateModified`.

## Content plan

| Wave | Pages | Work | Owner |
|---|---|---|---|
| 0 (pre-launch) | Home, Services, Formation, Renewals, Bookkeeping, Pricing, About, Contact | Approvals in `08-materials-needed.md`; reviewer sign-off | Marketing + reviewers |
| 1 (launch +30 days) | Mainland, Free zone, Offshore, Liquidation, Corporate tax, VAT, Banking (corporate), Employment visa | Move into template; write answer blocks; link authorities | Setup team, accountants, PRO |
| 2 (+60) | Remaining visa, PRO, compliance pages; 9 `/area/` pages; branch pages | Local content from arrival notes + photos | Ops |
| 3 (+90) | Guide clusters in `03-url-inventory-and-redirects.md` | Consolidate where GSC confirms overlap; add the answer block to the top 20 guides by impressions | SEO |
| Ongoing | Pricing, renewals, tax pages | Monthly review; date every change | Named reviewers |
