/**
 * Canonical public origin of the site. `www` is the primary host; the apex
 * domain should 308-redirect here (Vercel → Domains).
 *
 * Deliberately not read from an env var: a stale NEXT_PUBLIC_SITE_URL pointing
 * at the apex would silently re-break every canonical, hreflang and sitemap URL.
 */
export const SITE_URL = "https://www.yapchankor.com";

export const SITE_NAME = "YAPCHANKOR";

export const LOCALES = ["en", "ms", "zh"] as const;
export type SiteLocale = (typeof LOCALES)[number];

export const OG_LOCALES: Record<SiteLocale, string> = {
  en: "en_MY",
  ms: "ms_MY",
  zh: "zh_MY",
};

export const DEFAULT_OG_IMAGE = {
  url: "/images/yck_home_hero.webp",
  width: 1920,
  height: 1080,
  alt: "YAPCHANKOR pain treatment and physiotherapy",
};

/** Branch id (as used in the `Branches` messages) → canonical URL slug. */
export const BRANCH_SLUGS = {
  ampang: "ampang",
  okr: "old-klang-road",
  shahAlam: "shah-alam",
  subangJaya: "subang-jaya",
} as const;
export type BranchId = keyof typeof BRANCH_SLUGS;

/** Canonical URL slug → branch id. */
export const BRANCH_ID_BY_SLUG: Record<string, BranchId> = Object.fromEntries(
  Object.entries(BRANCH_SLUGS).map(([id, slug]) => [slug, id as BranchId])
);

/** Absolute URL for a site path (path must start with "/"). */
export function absoluteUrl(path: string) {
  return `${SITE_URL}${path}`;
}
