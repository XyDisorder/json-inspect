import { GITHUB_URL, SITE_URL } from "@/lib/siteUrl";

const NAME = "JsonInspect";
const DESCRIPTION =
  "Free online JSON inspector and validator. Explore JSON structures, generate TypeScript types, compare JSON files, and extract paths instantly.";

// Only state what is true and visible on the site: no ratings without real reviews.
const schemas = [
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: NAME,
    description: DESCRIPTION,
    url: SITE_URL,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Web Browser",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    featureList: [
      "JSON Inspector",
      "JSON Validator",
      "TypeScript Generator",
      "JSON Comparison",
      "Path Extractor",
      "Schema Generator",
      "100% Client-Side",
    ],
    browserRequirements: "Requires JavaScript. Requires HTML5.",
    softwareVersion: "1.0.0",
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: NAME,
    description: DESCRIPTION,
    url: SITE_URL,
  },
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/icon.png`,
    sameAs: [GITHUB_URL],
  },
];

export default function StructuredData() {
  // A plain script tag, so crawlers find the data in the HTML itself.
  return schemas.map((schema) => (
    <script
      key={schema["@type"]}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  ));
}
