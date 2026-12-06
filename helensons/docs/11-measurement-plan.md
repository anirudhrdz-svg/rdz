# Measurement plan

## Baseline (record before an approved launch)

| Metric | Source | Value |
|---|---|---|
| Organic clicks and impressions, last 3 months, per priority URL and top 20 queries each | Search Console | **Pending access** |
| Average position and CTR for “UAE business setup consultants”, “trade licence renewal Sharjah”, “business setup SAIF Zone” | Search Console | Pending |
| Organic sessions → form submits → WhatsApp clicks, per landing page | GA4 | Pending |
| Leads by source and qualification rate | TeleCRM | Pending |
| AI referrals (chatgpt.com, perplexity.ai, gemini.google.com, copilot.microsoft.com) | GA4 session source | Pending |
| Core Web Vitals (mobile) for Home, Pricing, Renewals | CrUX / PageSpeed Insights | Pending |

## 30, 60 and 90 days after launch

1. **Search Console:** compare clicks and impressions per page **and** per query against the baseline window of the same length. Note URL changes and consolidations on the timeline.
2. **Analytics → TeleCRM:** organic landing → `generate_lead` (form) or `whatsapp_click` → lead in TeleCRM (matched by `ref`) → qualified lead (TeleCRM stage). Report per route: start, expand, support.
3. **AI referrals:** report identifiable AI referral sessions **separately** from direct/unassigned traffic. Don't reclassify unassigned traffic as AI.
4. **Answer accuracy sample:** a fixed set of 10 buyer questions, asked monthly in the same wording:

| # | Question |
|---|---|
| 1 | What does it cost to set up and renew a free zone company in Sharjah? |
| 2 | Mainland or free zone for a UAE consulting company? |
| 3 | What documents do I need to renew my Sharjah trade licence? |
| 4 | Business setup consultant in SAIF Zone |
| 5 | What records should I keep from my first UAE invoice? |
| 6 | Can a free zone company invoice clients in Dubai? |
| 7 | How long does a UAE company setup take? |
| 8 | Why do UAE banks reject new company accounts? |
| 9 | Do I get a visa with a UAE free zone licence? |
| 10 | Who are Helen & Sons? |

Log one row per engine per question: **date · engine (Google AI Overview, ChatGPT search, Perplexity, Gemini, Copilot) · exact wording · Helen & Sons cited? · linked URL · accuracy (correct / outdated / wrong) · note**. Treat it as a sample, not a ranking. A wrong answer citing our page is a content fix, so log the page and the reviewer.

## What counts as success

More qualified enquiries per organic visit, and accurate answers where we're cited, ahead of raw traffic or brand mentions.
