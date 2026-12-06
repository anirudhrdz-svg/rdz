# Test results

Run: 2026-12-06 17:07 UTC, against the local build (`node build.mjs`, served from `site/`), Chromium via Playwright. Script: `tools/acceptance.mjs`. Mobile tests emulate iPhone 13 and iPhone SE with reduced motion.

**63 of 63 checks passed.**

An earlier run failed two checks, and both were fixed before this run: the owner shortcut sat 53 px below the first screen on iPhone 13 (the mobile hero type is now smaller), and the brand link and some 12 px labels missed the tap-target and text-size thresholds.

| Group | Check | Result | Detail |
|---|---|---|---|
| T1 founder costs | Home shows first-year and renewal side by side for the same package | Pass |  |
| T1 founder costs | Card states visa allocation and processing | Pass |  |
| T1 founder costs | Pricing table has First-year total and Renewal rows | Pass |  |
| T1 founder costs | Itemised quote action sits beside the comparison | Pass |  |
| T1 founder costs | Answer to the priority question is visible HTML | Pass |  |
| T2 market entry | Form arrives with ‘Expand into the UAE’ selected | Pass |  |
| T2 market entry | Payload carries need=expand and topic=market-entry | Pass | {"need":"expand","topic":"market-entry"} |
| T2 market entry | WhatsApp text reflects market entry and is editable | Pass |  |
| T2 market entry | Success state explains the next step | Pass |  |
| T3 renewal | Owner shortcut is in the first screen on mobile | Pass | bottom at 619px of 664px |
| T3 renewal | Owner shortcut is first item in the mobile menu | Pass |  |
| T3 renewal | Renewal page opens on ‘When does your trade licence expire?’ | Pass |  |
| T3 renewal | Expiry check shows the renewal window and a checklist | Pass |  |
| T3 renewal | Payload carries need=support, topic=renewal and the authority | Pass |  |
| T3 renewal | WhatsApp opens with the renewal message | Pass |  |
| Mobile / | No horizontal overflow | Pass | 0px |
| Mobile / | Tap targets ≥ 44px (block-level controls) | Pass |  |
| Mobile / | No body text under 13px | Pass | 0 elements |
| Mobile / | Reduced motion: no reveal animation applied | Pass |  |
| Mobile / | WhatsApp dock is hidden while the form is on screen | Pass |  |
| Mobile / | Keyboard focus visible on first 8 tab stops | Pass | Skip to content › Show annotations › Preview index › Helen & Sons › Menu › Talk to a consultant › I already have a UAE com › I’m starting my first co |
| Mobile /pricing/ | No horizontal overflow | Pass | 0px |
| Mobile /pricing/ | Tap targets ≥ 44px (block-level controls) | Pass |  |
| Mobile /pricing/ | No body text under 13px | Pass | 0 elements |
| Mobile /pricing/ | Reduced motion: no reveal animation applied | Pass |  |
| Mobile /pricing/ | WhatsApp dock is hidden while the form is on screen | Pass |  |
| Mobile /pricing/ | Keyboard focus visible on first 8 tab stops | Pass | Skip to content › Show annotations › Preview index › Helen & Sons › Menu › Home › request an itemised quot › Helen & Sons package pri |
| Mobile /company-formation-in-uae/ | No horizontal overflow | Pass | 0px |
| Mobile /company-formation-in-uae/ | Tap targets ≥ 44px (block-level controls) | Pass |  |
| Mobile /company-formation-in-uae/ | No body text under 13px | Pass | 0 elements |
| Mobile /company-formation-in-uae/ | Reduced motion: no reveal animation applied | Pass |  |
| Mobile /company-formation-in-uae/ | WhatsApp dock is hidden while the form is on screen | Pass |  |
| Mobile /company-formation-in-uae/ | Keyboard focus visible on first 8 tab stops | Pass | Skip to content › Show annotations › Preview index › Helen & Sons › Menu › Home › Who comes here › The decision |
| Mobile /company-formation-in-uae/trade-license-renewal-dubai/ | No horizontal overflow | Pass | 0px |
| Mobile /company-formation-in-uae/trade-license-renewal-dubai/ | Tap targets ≥ 44px (block-level controls) | Pass |  |
| Mobile /company-formation-in-uae/trade-license-renewal-dubai/ | No body text under 13px | Pass | 0 elements |
| Mobile /company-formation-in-uae/trade-license-renewal-dubai/ | Reduced motion: no reveal animation applied | Pass |  |
| Mobile /company-formation-in-uae/trade-license-renewal-dubai/ | WhatsApp dock is hidden while the form is on screen | Pass |  |
| Mobile /company-formation-in-uae/trade-license-renewal-dubai/ | Keyboard focus visible on first 8 tab stops | Pass | Skip to content › Show annotations › Preview index › Helen & Sons › Menu › Home › Corporate Services › Who comes here |
| Mobile /contact/ | No horizontal overflow | Pass | 0px |
| Mobile /contact/ | Tap targets ≥ 44px (block-level controls) | Pass |  |
| Mobile /contact/ | No body text under 13px | Pass | 0 elements |
| Mobile /contact/ | Reduced motion: no reveal animation applied | Pass |  |
| Mobile /contact/ | WhatsApp dock is hidden while the form is on screen | Pass |  |
| Mobile /contact/ | Keyboard focus visible on first 8 tab stops | Pass | Skip to content › Show annotations › Preview index › Helen & Sons › Menu › Home › +971 6 522 3555 › +971 6 522 3555 |
| Mobile /about/ | No horizontal overflow | Pass | 0px |
| Mobile /about/ | Tap targets ≥ 44px (block-level controls) | Pass |  |
| Mobile /about/ | No body text under 13px | Pass | 0 elements |
| Mobile /about/ | Reduced motion: no reveal animation applied | Pass |  |
| Mobile /about/ | WhatsApp dock is hidden while the form is on screen | Pass |  |
| Mobile /about/ | Keyboard focus visible on first 8 tab stops | Pass | Skip to content › Show annotations › Preview index › Helen & Sons › Menu › Home › Read them on Google › +971 6 522 3555 |
| Markup / | One h1, noindex in preview, production canonical | Pass | https://helensons.ae/ |
| Markup / | JSON-LD parses | Pass | Organization |
| Markup / | Every image has reserved dimensions | Pass |  |
| Markup /contact/ | One h1, noindex in preview, production canonical | Pass | https://helensons.ae/contact/ |
| Markup /contact/ | JSON-LD parses | Pass | ProfessionalService, ProfessionalService, ProfessionalService, ProfessionalService, BreadcrumbList |
| Markup /contact/ | Every image has reserved dimensions | Pass |  |
| Markup /pricing/ | One h1, noindex in preview, production canonical | Pass | https://helensons.ae/pricing/ |
| Markup /pricing/ | JSON-LD parses | Pass | BreadcrumbList |
| Markup /pricing/ | Every image has reserved dimensions | Pass |  |
| Markup /company-formation-in-uae/trade-license-renewal-dubai/ | One h1, noindex in preview, production canonical | Pass | https://helensons.ae/company-formation-in-uae/trade-license-renewal-dubai/ |
| Markup /company-formation-in-uae/trade-license-renewal-dubai/ | JSON-LD parses | Pass | BreadcrumbList |
| Markup /company-formation-in-uae/trade-license-renewal-dubai/ | Every image has reserved dimensions | Pass |  |

## Not covered by automation

* Screen reader pass (VoiceOver, NVDA): to do before launch.
* Real devices (iOS Safari keyboard, Android Chrome): to do.
* Core Web Vitals in the field: needs the deployed site; lab checks only so far.
* CRM and WhatsApp end to end: disabled in the preview by design; see `10-forms-whatsapp-crm-mapping.md`.
