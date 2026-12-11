import type { Metadata } from "next";
import { DEFAULT_OG_IMAGE, LOCALES, OG_LOCALES, SITE_NAME, type SiteLocale } from "./site";

type PageSeoOptions = {
  locale: string;
  /** Locale-less path, e.g. "" for the homepage or "/conditions/knee-pain". */
  path: string;
  title: string;
  description?: string;
  /**
   * Page content exists only in English (Sanity insights / testimonial stories).
   * The /ms and /zh copies stay reachable but canonicalise to /en.
   */
  englishOnly?: boolean;
  /** Paid-ad landing pages etc. */
  noindex?: boolean;
  /** Use `title` as-is instead of appending the site name via the root template. */
  absoluteTitle?: boolean;
};

function asLocale(locale: string): SiteLocale {
  return (LOCALES as readonly string[]).includes(locale) ? (locale as SiteLocale) : "en";
}

/** Canonical + hreflang (incl. x-default) for one page. Relative URLs resolve against `metadataBase`. */
export function pageAlternates(locale: string, path: string, englishOnly = false): Metadata["alternates"] {
  const en = `/en${path}`;
  if (englishOnly) {
    return { canonical: en, languages: { en, "x-default": en } };
  }
  return {
    canonical: `/${asLocale(locale)}${path}`,
    languages: { en, ms: `/ms${path}`, zh: `/zh${path}`, "x-default": en },
  };
}

/**
 * Full per-page metadata: title, description, canonical, hreflang, Open Graph
 * and Twitter. Child `openGraph`/`twitter` objects replace the root layout's
 * wholesale, so every field is set here rather than relying on inheritance.
 */
export function pageMetadata({
  locale,
  path,
  title,
  description,
  englishOnly = false,
  noindex = false,
  absoluteTitle = false,
}: PageSeoOptions): Metadata {
  const loc = asLocale(locale);
  const alternates = pageAlternates(loc, path, englishOnly);
  const fullTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  const ogLocale = englishOnly ? OG_LOCALES.en : OG_LOCALES[loc];

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: noindex ? { canonical: alternates?.canonical } : alternates,
    ...(noindex ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      url: alternates?.canonical as string,
      title: fullTitle,
      description,
      locale: ogLocale,
      alternateLocale: englishOnly ? [] : Object.values(OG_LOCALES).filter((l) => l !== ogLocale),
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [DEFAULT_OG_IMAGE.url],
    },
  };
}

/**
 * Remove a trailing "| YAPCHANKOR" / "- YAPCHANKOR" from a CMS-entered title,
 * since the root title template appends the site name itself.
 */
export function stripBrandSuffix(title: string) {
  return title.replace(/\s*[|\-–—]\s*yapchankor\s*$/i, "").trim();
}

/**
 * Serialise JSON-LD for a <script type="application/ld+json"> tag, escaping "<"
 * so CMS-provided strings can never close the script element.
 */
export function jsonLd(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
