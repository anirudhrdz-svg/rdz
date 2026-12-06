// Helen & Sons — concept redesign. Single source for copy, facts and prices.
// Every fact carries a `src` (where it was read) and, where needed, a `status`:
//   "published"  = read from the live site on CAPTURED; still needs sign-off before launch
//   "confirm"    = conflicting or incomplete on the live site; must be confirmed by Helen & Sons
//   "pending"    = not available; placeholder shown in the preview
export const CAPTURED = "2026-12-06";

export const site = {
  brand: "Helen & Sons",
  // Legal entities as published in the live footer. Use per office; the brand stays "Helen & Sons".
  legalHeadOffice: "Helen and Sons Consultancy FZE",
  descriptor: "UAE business setup and corporate services consultancy · since 2007",
  origin: "https://helensons.ae", // canonical host for the future launch
  staging: true, // preview: forms are demos, WhatsApp opens a preview dialog, no tracking fires
  phone: { display: "+971 6 522 3555", tel: "+97165223555" },
  whatsapp: { display: "+971 50 633 5059", number: "971506335059" },
  email: "info@helensonsuae.com",
  hours: "Mon–Sat 9:00–18:00 · closed Sunday",
  social: {
    linkedin: "https://www.linkedin.com/company/helen-and-sons-consultancy-fzc/",
    instagram: "https://www.instagram.com/helen_sons_",
    facebook: "https://www.facebook.com/Helenandsonsdubai",
    youtube: "https://www.youtube.com/channel/UCu1E5chjlqVtuKqpk4ZmpMA",
  },
  reviews: { google: { rating: "4.9", count: 108, url: "https://share.google/9ksR1yiMJ609VQEN9", status: "published" } },
};

// ---------------------------------------------------------------------------
// Pricing record — the ONLY place an amount may come from. Rendered on Home, Formation, Pricing.
export const pricing = {
  id: "HS-PRICE-2026-12",
  currency: "AED",
  capturedFrom: "https://helensons.ae/pricing/",
  capturedOn: CAPTURED,
  validUntil: null, // pending: the live page says offers end but shows no date
  approvedBy: null, // pending: finance / management sign-off
  label: "Helen & Sons package pricing",
  packages: [
    {
      key: "zero-visa",
      name: "Zero Visa",
      jurisdiction: "Free zone",
      firstYear: 4888,
      renewal: 4888,
      renewalNote: "per year",
      visas: 0,
      visaProcessing: "No visa in package",
      issued: "3–5 working days",
      bestFor: "Consultants and online sellers who don’t need UAE residence yet",
      covers: ["Free zone trade licence", "Lease agreement", "100% foreign ownership", "Up to 10 business activities"],
      extra: ["Residence visa", "Bank account support", "Physical office"],
      status: "published",
    },
    {
      key: "one-visa",
      name: "One Visa",
      jurisdiction: "Free zone",
      firstYear: 11999,
      renewal: 9500,
      renewalNote: "per year",
      visas: 1,
      visaProcessing: "Investor visa, medical and Emirates ID processing included",
      issued: "5–7 working days",
      bestFor: "Founders who will live in the UAE and run the company from here",
      covers: [
        "Free zone trade licence and lease agreement",
        "Memorandum of Association and establishment card",
        "1 investor visa with medical and Emirates ID",
        "Digital business bank account assistance",
        "Up to 10 business activities",
      ],
      extra: ["Dependent and employee visas", "Office upgrade"],
      status: "published",
    },
    {
      key: "mainland",
      name: "Mainland",
      jurisdiction: "Mainland (Department of Economy)",
      firstYear: 24800,
      renewal: 18000,
      renewalNote: "per year, varies by activity",
      visas: 1,
      visaProcessing: "Quota eligibility. Your consultant confirms which visa steps are included.",
      visaConflict: "Homepage lists an investor visa with medical and Emirates ID; the pricing page lists “investor visa quota eligibility”.",
      visaStatus: "confirm",
      issued: "7–10 working days",
      bestFor: "Businesses selling to customers and companies inside the UAE",
      covers: ["Mainland trade licence", "Memorandum of Association", "Virtual office / Ejari-compliant setup", "Investor visa quota eligibility"],
      extra: ["Physical commercial office rent", "Employee visas", "Activity-specific approvals"],
      status: "published",
    },
    {
      key: "offshore",
      name: "Offshore",
      jurisdiction: "Offshore",
      firstYear: null,
      renewal: 4500,
      renewalStatus: "confirm", // live comparison table shows AED 4,500 renewal while setup is "on request"
      renewalNote: "per year (as shown in the live comparison table)",
      visas: 0,
      visaProcessing: "Offshore companies can’t sponsor UAE residence visas",
      issued: "3–5 working days",
      bestFor: "Holding assets and trading internationally, outside the UAE market",
      covers: ["International business company registration", "Registered agent and address"],
      extra: ["UAE residence visas (not available)", "Trading inside the UAE (not permitted)"],
      status: "published",
    },
  ],
  // Costs outside every package, as listed on the live pricing page
  outside: [
    ["Additional residence visa", "per visa, including medical and Emirates ID"],
    ["Office upgrade", "depends on the space you choose"],
    ["Document attestation", "per document"],
    ["Bookkeeping and tax filing", "monthly, depends on transaction volume"],
    ["Activity approvals", "only for activities an authority must approve first"],
  ],
};

// ---------------------------------------------------------------------------
// Offices — published on helensons.ae (home, /contact/, footer). Match each to its Google Business Profile before launch.
const mapQ = (q) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);
export const offices = [
  {
    key: "saif-zone",
    name: "SAIF Zone head office",
    short: "SAIF Zone, Sharjah",
    entity: "Helen and Sons Consultancy FZE",
    lines: ["SAIF Suite, Office No. 30, Y Building", "Sharjah Airport International Free Zone", "Sharjah, UAE"],
    city: "Sharjah",
    phone: site.phone,
    hours: site.hours,
    map: mapQ("Helen and Sons SAIF Suite, Office No. 30, Y Building, Sharjah Airport International Free Zone"),
    gbp: "https://share.google/pb7raTBvs2lUwcpQv",
    gbpStatus: "published (5.0 ★, 9 reviews on /contact/)",
    handles: ["SAIF Zone company formation", "Free zone renewals and amendments", "Consultations for all emirates"],
    arrival: "Pending: gate and parking instructions for visitors without a SAIF Zone access card.",
    geo: null,
  },
  {
    key: "dubai",
    name: "Business Bay, Dubai",
    short: "Business Bay, Dubai",
    entity: "Helen and Sons Business Consultancy",
    lines: ["Office 2101–2107, 21st Floor, The Citadel Tower", "Marasi Drive Street, Business Bay", "Dubai, UAE · P.O. Box 514029"],
    city: "Dubai",
    phone: { display: "+971 50 633 5059", tel: "+971506335059" },
    phoneStatus: "confirm", // homepage lists +971 6 522 3555 for this branch; /contact/ lists +971 50 633 5059
    hours: site.hours,
    map: mapQ("Helen and Sons Office 2101–2107, 21st Floor, The Citadel Tower, Marasi Drive, Business Bay"),
    gbp: null,
    handles: ["Dubai mainland formation", "Market-entry consultations", "Bank account preparation"],
    arrival: "Pending: tower entrance, visitor parking and lift lobby for the 21st floor.",
  },
  {
    key: "al-qasimia",
    name: "Al Qasimia, Sharjah",
    short: "Al Qasimia, Sharjah",
    entity: "Helen and Sons Documents Clearing Service LLC",
    lines: ["Office No. 204, 2nd Floor, C Block", "Dubai Islamic Bank Building, Al Qasimia, Al Nad", "Sharjah, UAE"],
    city: "Sharjah",
    phone: site.phone,
    hours: site.hours,
    map: mapQ("Helen and Sons Office No. 204, 2nd Floor, C Block, Dubai Islamic Bank Building, Al Qasimia, Al Nad"),
    gbp: "https://share.google/VgjjOa81Cvj5tMi35",
    gbpStatus: "published (4.9 ★, 108 reviews)",
    handles: ["Document clearing and attestation", "Visa, medical and Emirates ID", "Sharjah mainland licences"],
    arrival: "Pending: which entrance of the Dubai Islamic Bank Building leads to C Block.",
  },
  {
    key: "ajman",
    name: "Amber Gem Tower, Ajman",
    short: "Ajman",
    entity: "Helen and Sons Group FZE LLC",
    lines: ["26th Floor, Amber Gem Tower", "Ajman, UAE"],
    city: "Ajman",
    phone: { display: "+971 50 633 5059", tel: "+971506335059" },
    phoneStatus: "confirm",
    hours: site.hours,
    map: mapQ("Helen and Sons 26th Floor, Amber Gem Tower, Ajman"),
    gbp: null,
    handles: ["Ajman free zone and mainland formation", "Renewals"],
    arrival: "Pending: parking and reception details.",
  },
];

// ---------------------------------------------------------------------------
// People. Names and titles are published on /about/. The service each person fronts is a proposal to confirm.
export const people = {
  ayesha: { name: "Ayesha Sana", role: "Business Setup Consultant", img: "p-ayesha-sana", fronts: "setup", status: "confirm" },
  ishfak: { name: "Ishfak Faizer", role: "Business Setup Consultant", img: "p-ishfak-faizer", fronts: "setup", status: "confirm" },
  renju: { name: "Renju Mohan Raj", role: "Senior Accountant", img: "p-renju-mohan-raj", fronts: "accounting", status: "confirm" },
  rizwan: { name: "Mohamed Rizwan", role: "Accountant", img: "p-mohamed-rizwan", fronts: "accounting", status: "confirm" },
  abbas: { name: "Mohamed Abbas", role: "Head of Renewals & Client Retention", img: "p-mohamed-abbas", fronts: "renewals", status: "published" },
  kumaran: { name: "Kumaran Kamaraj", role: "Senior Operations Executive", img: "p-kumaran-kamaraj", fronts: "visas-pro", status: "confirm" },
  leroy: { name: "Leroy Theo Pereira", role: "Head of Sales", img: "p-leroy-theo-pereira", fronts: "market-entry", status: "confirm" },
  najath: { name: "Mohamed Najath", role: "Client Engagement Executive", img: "p-mohamed-najath", fronts: "banking", status: "confirm" },
};

// ---------------------------------------------------------------------------
// Live URL inventory used by navigation (all preserved one-for-one).
export const nav = {
  setup: {
    label: "Business Setup",
    href: "/company-formation-in-uae/",
    items: [
      ["Compare mainland, free zone and offshore", "/company-formation-in-uae/"],
      ["Mainland company formation", "/company-formation-in-uae/mainland-company-formation-dubai/"],
      ["Free zone company formation", "/company-formation-in-uae/free-zone-company-formation-dubai/"],
      ["Offshore company setup", "/company-formation-in-uae/offshore-business-setup-dubai/"],
      ["Ready-made companies", "/ready-made-companies-for-sale-uae/"],
      ["Setup by emirate and free zone", "/area/"],
    ],
  },
  corporate: {
    label: "Corporate Services",
    href: "/services/",
    items: [
      ["Licence renewals and amendments", "/company-formation-in-uae/trade-license-renewal-dubai/"],
      ["Accounting and bookkeeping", "/accounting-tax-services-dubai/accounting-bookkeeping-services-dubai/"],
      ["Corporate tax and VAT", "/accounting-tax-services-dubai/"],
      ["Visas and residency", "/uae-residence-visa/"],
      ["PRO and government services", "/pro-services-uae/"],
      ["Bank account opening", "/bank-account-opening-assistance-uae/"],
      ["Corporate compliance (ESR, UBO)", "/corporate-compliance-uae/"],
      ["Liquidation and deregistration", "/company-formation-in-uae/company-liquidation-deregistration-uae/"],
    ],
  },
};

// Every service with its live URL, grouped by visitor route. `built` = has a page in this preview.
export const services = [
  // route: start
  { r: "start", t: "Compare mainland, free zone and offshore", u: "/company-formation-in-uae/", built: true, d: "Which setup fits your activity, customers, premises and visas." },
  { r: "start", t: "Mainland company formation", u: "/company-formation-in-uae/mainland-company-formation-dubai/", d: "Sell to customers and companies anywhere in the UAE." },
  { r: "start", t: "Free zone company formation", u: "/company-formation-in-uae/free-zone-company-formation-dubai/", d: "Full foreign ownership and a lower starting cost for international work." },
  { r: "start", t: "Offshore company setup", u: "/company-formation-in-uae/offshore-business-setup-dubai/", d: "Hold assets or trade internationally, with no UAE visa." },
  { r: "start", t: "Packages and costs", u: "/pricing/", built: true, d: "First-year and renewal amounts for each package, side by side." },
  { r: "start", t: "Ready-made companies", u: "/ready-made-companies-for-sale-uae/", d: "Take over an existing licence instead of starting from zero." },
  { r: "start", t: "Investor and partner visas", u: "/uae-residence-visa/investor-partner-employment-visa-uae/", d: "Residence for the owner once the licence is issued." },
  { r: "start", t: "Corporate bank account opening", u: "/bank-account-opening-assistance-uae/corporate-bank-account-opening/", d: "A complete application file for the bank to review." },
  // route: expand
  { r: "expand", t: "Market-entry consultation", u: "/contact/?need=expand&topic=market-entry", d: "Branch, subsidiary or new company: talk it through with the facts of your current business." },
  { r: "expand", t: "Mainland company formation", u: "/company-formation-in-uae/mainland-company-formation-dubai/", d: "For selling directly to UAE customers and bidding for local contracts." },
  { r: "expand", t: "Setup by emirate and free zone", u: "/area/", d: "Dubai, Sharjah, SAIF Zone, Ajman, Abu Dhabi, RAK, Fujairah, Umm Al Quwain." },
  { r: "expand", t: "Employment visas for your team", u: "/uae-residence-visa/investor-partner-employment-visa-uae/", d: "Work permits, entry permits, medicals and Emirates IDs for staff." },
  { r: "expand", t: "Labour and immigration approvals", u: "/pro-services-uae/labour-immigration-approvals/", d: "MOHRE and immigration files for hiring locally." },
  { r: "expand", t: "Payroll and audit support", u: "/accounting-tax-services-dubai/payroll-audit-support-uae/", d: "WPS payroll and audit preparation once staff are on board." },
  { r: "expand", t: "Corporate bank account opening", u: "/bank-account-opening-assistance-uae/corporate-bank-account-opening/", d: "Including source-of-funds documents from your parent company." },
  { r: "expand", t: "Document clearing and attestation", u: "/pro-services-uae/document-clearing-attestation-uae/", d: "Attested parent-company documents for corporate shareholders." },
  // route: run
  { r: "run", t: "Licence renewals and amendments", u: "/company-formation-in-uae/trade-license-renewal-dubai/", built: true, d: "Renew on time, add an activity, change a partner or trade name." },
  { r: "run", t: "Accounting and bookkeeping", u: "/accounting-tax-services-dubai/accounting-bookkeeping-services-dubai/", built: true, d: "Books kept from your first invoice, on Zoho Books." },
  { r: "run", t: "Corporate tax registration and filing", u: "/accounting-tax-services-dubai/corporate-tax-registration-filing-uae/", d: "Registration, returns and the deadlines that apply to you." },
  { r: "run", t: "VAT registration and returns", u: "/accounting-tax-services-dubai/vat-registration-return-filing-uae/", d: "Registration once you cross the threshold, then quarterly returns." },
  { r: "run", t: "Visa renewals and family visas", u: "/uae-residence-visa/uae-family-visa/", d: "Sponsor your family and keep staff visas current." },
  { r: "run", t: "Golden Visa", u: "/uae-residence-visa/uae-golden-visa/", d: "Check whether you qualify for ten-year residence." },
  { r: "run", t: "PRO and government liaison", u: "/pro-services-uae/ongoing-government-liaison/", d: "Someone who queues, files and follows up for you." },
  { r: "run", t: "Emirates ID and medical processing", u: "/pro-services-uae/emirates-id-medical-processing/", d: "Appointments, typing and follow-up." },
  { r: "run", t: "ESR and UBO filings", u: "/corporate-compliance-uae/esr-ubo-filings-uae/", d: "Ownership registers and economic-substance filings." },
  { r: "run", t: "Regulatory compliance and licence maintenance", u: "/corporate-compliance-uae/regulatory-compliance-licence-maintenance/", d: "Approvals, Ejari and records kept valid between renewals." },
  { r: "run", t: "Liquidation and deregistration", u: "/company-formation-in-uae/company-liquidation-deregistration-uae/", d: "Close the company properly and cancel visas in order." },
];

// ---------------------------------------------------------------------------
// Documented client story (published on /case-studies/ertaqy-fz-llc/ with "Client name shown with permission").
export const story = {
  src: "https://helensons.ae/case-studies/ertaqy-fz-llc/",
  status: "published",
  client: "Ertaqy FZ-LLC",
  founder: "Mhmd Esayd",
  founderRole: "Founder, Ertaqy FZ-LLC",
  where: "RAKEZ free zone, Ras Al Khaimah",
  when: "June–August 2023",
  question:
    "He wanted to register a software-as-a-service company in the UAE and open a corporate bank account, while living outside the country and running the process mostly over WhatsApp.",
  decision:
    "Before he committed, he asked about the total cost, hidden fees, free zone versus mainland trading rights, renewal terms and how long the visa would be valid.",
  problem:
    "The licence, investor visa approval and medical went through. Then his new Emirates ID arrived linked to someone else’s passport number and signature, a data-entry error in the immigration record. Until it was corrected, the bank account could not proceed.",
  did: [
    "Checked his entry permit and visa documents and confirmed his own records were correct.",
    "Filed a written request with RAKEZ government services and called RAK Immigration, which acknowledged the error and logged a ticket.",
    "Coordinated his visits to the Emirates ID centre and Dubai immigration, then to the EID office in Ras Al Khaimah for biometrics.",
    "Confirmed in writing that he would not be charged for the correction.",
  ],
  outcome:
    "A corrected Emirates ID was issued on 31 August 2023, 15 days after he reported the error, without repeating the licence, visa or medical steps. He has renewed his RAKEZ licence with Helen & Sons since.",
  quote:
    "I know it is a business, and what you did is your work, but I really appreciate your efforts, your cooperation, and your patience … I can recommend you to my friends.",
  logo: null, // pending: authorised Ertaqy logo or photograph
};

// Reviews quoted only on /about/#reviews, verbatim excerpts with reviewer as displayed on Google.
export const reviews = [
  {
    who: "jahangir basha shaik",
    src: "Google review (via site widget)",
    text: "I would like to sincerely appreciate Helen and Sons, and especially Mr. Ishfaq, for the excellent support they have provided throughout my company setup and now during the renewal process.",
  },
  {
    who: "Mel Marquez Beauty",
    src: "Google review (via site widget)",
    text: "Jheric gave us excellent assistance and service. He was very patient with our inquiries, and his guidance until our business licence was approved was exceptional.",
  },
  {
    who: "Krishna Mylvaganam",
    src: "Google review (via site widget)",
    text: "A highly professional and a friendly team. Delivered the work as promised.",
  },
];

// Milestones published on the live homepage. Moved to /about/.
export const milestones = [
  ["2007", "Helen and Sons Consultancy opens, founded by Anna Magritha Duplessis.", "published"],
  ["2022", "Named in Asia Business Outlook’s Top 10 Business Consultants in UAE.", "published"],
  ["2024", "Rising Star Channel Partner, Sharjah Media City (Shams).", "published"],
  ["2025", "RAKEZ Rising Star Partner, Ras Al Khaimah Economic Zone.", "published"],
  ["Today", "Zoho Authorised Partner for bookkeeping, VAT and corporate tax on Zoho Books.", "confirm"],
];
