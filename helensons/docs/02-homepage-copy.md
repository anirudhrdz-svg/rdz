# Homepage copy

The complete homepage copy, generated from the built page so it always matches the prototype, is in **[copy/home.md](copy/home.md)**. Copy decks for the other built pages are in the same folder: `services`, `company-formation-in-uae`, `trade-license-renewal-dubai`, `accounting-bookkeeping-services-dubai`, `pricing`, `about` and `contact`.

Regenerate after any copy change:

```bash
node build.mjs && python3 -I tools/copydeck.py site docs/copy
```

## Voice checklist used

* International English with UAE terms: *trade licence*, *free zone*, *Ejari*, *establishment card*, *Emirates ID*.
* “You” for the reader, and “we” for Helen & Sons only where the firm does the work.
* Specifics over claims: “Bring your activity list and the number of visas you expect to need,” not “expert guidance”.
* Removed from the live site's voice: “seamless”, “trusted partner”, “one-stop”, “#1”, “engineer seamless business journeys”, “turn regulatory complexities into competitive advantages”.
* No approval promises. Banks, authorities and free zones decide; the copy says so where it matters (bank file, licensing, visas).
* No invented testimonials. The only quote on the homepage is from the published Ertaqy case study, verbatim and attributed.
* The opening scene (“Can you send the proposal from your UAE company?”) is illustrative and unattributed. The two founders in section 3 are labelled **Illustrative**.
* Numbers appear only where sourced: prices from the pricing record; 2007 and the founder from /about/; 15 days and 31 August 2023 from the case study. The live site's “3,400+ companies”, “#1” and “4.9 from 100+ reviews” are left off the homepage. The review count appears once, on About, dated and linked, flagged for recheck at launch.
