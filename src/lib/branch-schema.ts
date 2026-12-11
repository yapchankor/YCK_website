import { BRANCH_SLUGS, SITE_URL, type BranchId } from "./site";

/** Stable JSON-LD @id of the parent organisation (root layout MedicalClinic). */
export const ORGANIZATION_ID = `${SITE_URL}/#organization`;

/** Stable, locale-independent JSON-LD @id for a branch. */
export function branchSchemaId(id: BranchId) {
  return `${SITE_URL}/en/locations/${BRANCH_SLUGS[id]}#clinic`;
}

type Hours = { days: string[]; opens: string; closes: string }[];

const MON_SAT = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MON_FRI = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

/**
 * Facts that are not in the translated `Branches` messages. Opening hours follow
 * the CRM's confirmed branch hours (migration 0049): OKR Mon–Fri 09–20 and
 * Sat 09–17; other branches Mon–Sat 09–17. Keep in step with `hoursLines`.
 */
export const BRANCH_FACTS: Record<
  BranchId,
  { image: string; telephone: string; postalCode: string; locality: string; region: string; geo: { lat: number; lng: number }; hours: Hours }
> = {
  ampang: {
    image: "/images/ampang_new.webp",
    telephone: "+60342801395",
    postalCode: "68000",
    locality: "Ampang",
    region: "Selangor",
    geo: { lat: 3.1467, lng: 101.766 },
    hours: [{ days: MON_SAT, opens: "09:00", closes: "17:00" }],
  },
  okr: {
    image: "/images/OKR YCK  Interior.webp",
    telephone: "+60379833276",
    postalCode: "58100",
    locality: "Kuala Lumpur",
    region: "Wilayah Persekutuan Kuala Lumpur",
    geo: { lat: 3.0983, lng: 101.6735 },
    hours: [
      { days: MON_FRI, opens: "09:00", closes: "20:00" },
      { days: ["Saturday"], opens: "09:00", closes: "17:00" },
    ],
  },
  shahAlam: {
    image: "/images/shah-alam_new.webp",
    telephone: "+60355101966",
    postalCode: "40100",
    locality: "Shah Alam",
    region: "Selangor",
    geo: { lat: 3.0816, lng: 101.5401 },
    hours: [{ days: MON_SAT, opens: "09:00", closes: "17:00" }],
  },
  subangJaya: {
    image: "/images/subang_new.webp",
    telephone: "+60356132229",
    postalCode: "47500",
    locality: "Subang Jaya",
    region: "Selangor",
    geo: { lat: 3.0778, lng: 101.5886 },
    hours: [{ days: MON_SAT, opens: "09:00", closes: "17:00" }],
  },
};

function absoluteImage(src: string) {
  return /^https?:\/\//.test(src) ? src : `${SITE_URL}${encodeURI(src)}`;
}

/** schema.org MedicalClinic for one branch. `name`/`address` come from the translated messages. */
export function branchSchema({
  id,
  locale,
  name,
  streetAddress,
  image,
}: {
  id: BranchId;
  locale: string;
  name: string;
  streetAddress: string;
  image?: string;
}) {
  const facts = BRANCH_FACTS[id];
  return {
    "@context": "https://schema.org",
    "@type": "MedicalClinic",
    "@id": branchSchemaId(id),
    name: `YAPCHANKOR ${name}`,
    url: `${SITE_URL}/${locale}/locations/${BRANCH_SLUGS[id]}`,
    image: absoluteImage(image || facts.image),
    telephone: facts.telephone,
    address: {
      "@type": "PostalAddress",
      streetAddress,
      addressLocality: facts.locality,
      addressRegion: facts.region,
      postalCode: facts.postalCode,
      addressCountry: "MY",
    },
    geo: { "@type": "GeoCoordinates", latitude: facts.geo.lat, longitude: facts.geo.lng },
    openingHoursSpecification: facts.hours.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: h.days,
      opens: h.opens,
      closes: h.closes,
    })),
    medicalSpecialty: ["Musculoskeletal", "PhysicalTherapy"],
    parentOrganization: { "@id": ORGANIZATION_ID },
  };
}
