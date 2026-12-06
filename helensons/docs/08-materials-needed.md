# Materials needed from Helen & Sons before launch

## Decisions and approvals

| # | Item | Why | Where it's used |
|---|---|---|---|
| 1 | Approval of pricing record `HS-PRICE-2026-12`, with validity date and approver | Every amount comes from it | Home, Formation, Pricing |
| 2 | Mainland package: is investor visa **processing** included, or only quota eligibility? | Live pages disagree | Package cards, pricing table |
| 3 | Offshore: setup price policy and the AED 4,500 renewal | Live table shows a renewal without a setup price | Pricing |
| 4 | Correct phone number for Business Bay and Ajman (+971 6 522 3555 or +971 50 633 5059) | Homepage and Contact disagree | Offices, LocalBusiness markup |
| 5 | Confirm which person fronts each moment: setup, banking, bookkeeping, hiring, renewals | The concept introduces named people (`status: "confirm"` in `data/content.mjs`) | Home section 5, service pages |
| 6 | Reply-time promise (live site: “within 5 minutes”) | Kept out of the concept until it is measured | Forms |
| 7 | Policy on AI crawlers (OAI-SearchBot allowed? GPTBot opt-out?) | Launch robots.txt | `07-launch-qa.md` |
| 8 | Remove the “Jaffna” office mention in the case-study footer, or confirm it | Conflicts with the four UAE offices | Case study |
| 9 | Written consent to reuse the Ertaqy story, quote and an authorised logo or photograph | Home client story | Home section 6 |

## Content

* Reviewed checklists per issuing authority (DET, SEDD, Ajman DED, SAIF Zone, RAKEZ, Shams, IFZA), from the Head of Renewals.
* The senior accountant's confirmation of current FTA record-keeping wording, with exact FTA page URLs.
* An anonymised real quotation to annotate (pricing GEO piece).
* Arrival notes for each office: entrance, parking, floor, landmark.
* A founder interview (two paragraphs) for About.
* Award certificates and partner-tier confirmation.
* Search Console access (or an export), the analytics property, and a TeleCRM field list + test endpoint.
* The current form's thank-you URL and conversion tags (GA4 event names, Google Ads conversion label).

## Photography: shot brief

The concept uses the firm's own published photos as **interim** images: `helen-sons-dtec-session.webp` (hero) and `helen-sons-team-office.webp` (team), both from helensons.ae. Confirm they're approved for the redesign. The three shots below make the sequence continuous.

**Common rules:** real staff in their real offices; natural window light plus soft fill; navy, white and warm wood tones; no skyline, no handshake, no glass-and-graphs; nothing private in frame (no screens, passports, Emirates IDs, client names, documents with legible text); signed model releases for every recognisable person. Deliver RAW + 3 crops (16:10 landscape, 4:5 portrait, 1:1), minimum 3000 px on the long edge.

| Shot | Scene | Framing | Use |
|---|---|---|---|
| **A: Listening** | A setup consultant across a desk from a founder (actor or consenting client), mid-conversation, the consultant listening with a notepad. The founder seen from over the shoulder, face not required | Close crop at desk height, 50–85 mm, shallow depth; negative space on the left for the headline on desktop | Home hero |
| **B: Two options** | Hands, two printed one-page summaries side by side on the desk (“Free zone” / “Mainland”), a pen pointing at a line. Text must be illegible or dummy | Overhead or 45°, tight | Home section 3, Formation hero |
| **C: The team in place** | Team at the SAIF Zone head office with the SAIF Zone context identifiable (building signage or zone gate visible), natural poses, not a line-up | Wide, eye level | Home section 7, About, Contact |
| **D: Each office** | Entrance and reception of each of the four offices, daytime, no people needed | Eye level from the door | Contact office cards / branch pages |
| **E: Headshots** | Refresh as needed for anyone introduced on service pages, same light and background as the existing set | Chest-up | Person cards |

Optional motion: a 6–8 second silent loop of shot A, with a static poster frame, `preload="none"`, and no autoplay under reduced motion.
