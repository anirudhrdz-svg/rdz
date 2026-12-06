# Structured data

Samples are taken from the built pages, so they match the visible content. They were validated as JSON by the acceptance script. Before launch, run each URL through Google's Rich Results Test and the Schema.org validator.

## Rules

* Mark up only facts a reader can see on the same page.
* One `Organization` (`@id` = `https://helensons.ae/#org`) on Home and About. Offices reference it with `parentOrganization`.
* Each physical office is a `ProfessionalService` (a `LocalBusiness` subtype) on `/contact/` now, and moves to its branch page if those are built. Add `geo` and `image` once coordinates and office photos are verified against each Google Business Profile.
* `BreadcrumbList` on every interior page, matching the visible breadcrumb.
* No `FAQPage` markup: Google limits FAQ rich results to government and health sites. Keep the FAQs as visible HTML.
* No `AggregateRating` on our own pages for our own business: self-serving review markup is not eligible.
* **Theme and plugin conflicts:** the live WordPress/Bricks site emits its own JSON-LD through the SEO plugin (`main-sitemap.xsl` points to a sitemap plugin). Disable plugin `Organization`, `LocalBusiness` and breadcrumb output on any page that uses these templates, so each page has one graph per type. Check with View Source plus the Rich Results Test after deploy.

## Organization (Home)

```json
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://helensons.ae/#org",
  "name": "Helen & Sons",
  "legalName": "Helen and Sons Consultancy FZE",
  "alternateName": "Helen and Sons Consultancy",
  "url": "https://helensons.ae/",
  "logo": "https://helensons.ae/assets/img/icon-512.png",
  "foundingDate": "2007",
  "founder": {
    "@type": "Person",
    "name": "Anna Magritha Duplessis"
  },
  "email": "info@helensonsuae.com",
  "telephone": "+97165223555",
  "sameAs": [
    "https://www.linkedin.com/company/helen-and-sons-consultancy-fzc/",
    "https://www.instagram.com/helen_sons_",
    "https://www.facebook.com/Helenandsonsdubai",
    "https://www.youtube.com/channel/UCu1E5chjlqVtuKqpk4ZmpMA"
  ],
  "subOrganization": [
    {
      "@id": "https://helensons.ae/contact/#saif-zone"
    },
    {
      "@id": "https://helensons.ae/contact/#dubai"
    },
    {
      "@id": "https://helensons.ae/contact/#al-qasimia"
    },
    {
      "@id": "https://helensons.ae/contact/#ajman"
    }
  ]
}
```

## Offices: ProfessionalService ×4 + BreadcrumbList (Contact)

```json
[
  {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": "https://helensons.ae/contact/#saif-zone",
    "name": "Helen & Sons, SAIF Zone head office",
    "legalName": "Helen and Sons Consultancy FZE",
    "parentOrganization": {
      "@id": "https://helensons.ae/#org"
    },
    "url": "https://helensons.ae/contact/#saif-zone",
    "telephone": "+97165223555",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "SAIF Suite, Office No. 30, Y Building, Sharjah Airport International Free Zone",
      "addressLocality": "Sharjah",
      "addressCountry": "AE"
    },
    "openingHoursSpecification": [
      {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday"
        ],
        "opens": "09:00",
        "closes": "18:00"
      }
    ],
    "hasMap": "https://www.google.com/maps/search/?api=1&query=Helen%20and%20Sons%20SAIF%20Suite%2C%20Office%20No.%2030%2C%20Y%20Building%2C%20Sharjah%20Airport%20International%20Free%20Zone"
  },
  {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": "https://helensons.ae/contact/#dubai",
    "name": "Helen & Sons, Business Bay, Dubai",
    "legalName": "Helen and Sons Business Consultancy",
    "parentOrganization": {
      "@id": "https://helensons.ae/#org"
    },
    "url": "https://helensons.ae/contact/#dubai",
    "telephone": "+971506335059",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Office 2101–2107, 21st Floor, The Citadel Tower, Marasi Drive Street, Business Bay",
      "addressLocality": "Dubai",
      "addressCountry": "AE"
    },
    "openingHoursSpecification": [
      {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday"
        ],
        "opens": "09:00",
        "closes": "18:00"
      }
    ],
    "hasMap": "https://www.google.com/maps/search/?api=1&query=Helen%20and%20Sons%20Office%202101%E2%80%932107%2C%2021st%20Floor%2C%20The%20Citadel%20Tower%2C%20Marasi%20Drive%2C%20Business%20Bay"
  },
  {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": "https://helensons.ae/contact/#al-qasimia",
    "name": "Helen & Sons, Al Qasimia, Sharjah",
    "legalName": "Helen and Sons Documents Clearing Service LLC",
    "parentOrganization": {
      "@id": "https://helensons.ae/#org"
    },
    "url": "https://helensons.ae/contact/#al-qasimia",
    "telephone": "+97165223555",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Office No. 204, 2nd Floor, C Block, Dubai Islamic Bank Building, Al Qasimia, Al Nad",
      "addressLocality": "Sharjah",
      "addressCountry": "AE"
    },
    "openingHoursSpecification": [
      {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday"
        ],
        "opens": "09:00",
        "closes": "18:00"
      }
    ],
    "hasMap": "https://www.google.com/maps/search/?api=1&query=Helen%20and%20Sons%20Office%20No.%20204%2C%202nd%20Floor%2C%20C%20Block%2C%20Dubai%20Islamic%20Bank%20Building%2C%20Al%20Qasimia%2C%20Al%20Nad"
  },
  {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": "https://helensons.ae/contact/#ajman",
    "name": "Helen & Sons, Amber Gem Tower, Ajman",
    "legalName": "Helen and Sons Group FZE LLC",
    "parentOrganization": {
      "@id": "https://helensons.ae/#org"
    },
    "url": "https://helensons.ae/contact/#ajman",
    "telephone": "+971506335059",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "26th Floor, Amber Gem Tower",
      "addressLocality": "Ajman",
      "addressCountry": "AE"
    },
    "openingHoursSpecification": [
      {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday"
        ],
        "opens": "09:00",
        "closes": "18:00"
      }
    ],
    "hasMap": "https://www.google.com/maps/search/?api=1&query=Helen%20and%20Sons%2026th%20Floor%2C%20Amber%20Gem%20Tower%2C%20Ajman"
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://helensons.ae/"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Contact",
        "item": "https://helensons.ae/contact/"
      }
    ]
  }
]
```

## BreadcrumbList (Pricing)

```json
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "position": 1,
      "name": "Home",
      "item": "https://helensons.ae/"
    },
    {
      "@type": "ListItem",
      "position": 2,
      "name": "Pricing",
      "item": "https://helensons.ae/pricing/"
    }
  ]
}
```
