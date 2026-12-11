import { MetadataRoute } from 'next';
import { getInsights } from '@/lib/sanity-insights';
import { getTestimonialSlugs } from '@/lib/sanity-testimonials';
import { conditionPageSlugs, solutionSlugs } from '@/data/conditions';
import { BRANCH_SLUGS, LOCALES, SITE_URL } from '@/lib/site';

// Rebuilt daily so new Sanity articles/stories appear without a redeploy.
export const revalidate = 86400;

type Entry = MetadataRoute.Sitemap[number];

/** One entry per locale, each listing all three language versions (hreflang). */
function localized(path: string, opts: Omit<Entry, 'url' | 'alternates'>): MetadataRoute.Sitemap {
  const languages = {
    en: `${SITE_URL}/en${path}`,
    ms: `${SITE_URL}/ms${path}`,
    zh: `${SITE_URL}/zh${path}`,
    'x-default': `${SITE_URL}/en${path}`,
  };
  return LOCALES.map((locale) => ({
    url: `${SITE_URL}/${locale}${path}`,
    alternates: { languages },
    ...opts,
  }));
}

/** English-only content (Sanity articles/stories): only the canonical /en URL is listed. */
function englishOnly(path: string, opts: Omit<Entry, 'url' | 'alternates'>): Entry {
  return { url: `${SITE_URL}/en${path}`, ...opts };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [
    ...localized('', { changeFrequency: 'weekly', priority: 1.0 }),
    ...localized('/conditions', { changeFrequency: 'monthly', priority: 0.9 }),
    ...conditionPageSlugs.flatMap((slug) =>
      localized(`/conditions/${slug}`, { changeFrequency: 'monthly', priority: 0.9 })
    ),
    ...solutionSlugs.flatMap((slug) =>
      localized(`/solutions/${slug}`, { changeFrequency: 'monthly', priority: 0.9 })
    ),
    ...Object.values(BRANCH_SLUGS).flatMap((slug) =>
      localized(`/locations/${slug}`, { changeFrequency: 'monthly', priority: 0.8 })
    ),
    ...localized('/method', { changeFrequency: 'monthly', priority: 0.7 }),
    ...localized('/formulations', { changeFrequency: 'monthly', priority: 0.7 }),
    ...localized('/testimonials', { changeFrequency: 'weekly', priority: 0.7 }),
    ...localized('/insights', { changeFrequency: 'weekly', priority: 0.7 }),
    ...['/privacy-policy', '/terms-of-service', '/legal-disclosure'].flatMap((path) =>
      localized(path, { changeFrequency: 'yearly', priority: 0.2 })
    ),
  ];

  try {
    const insights = await getInsights();
    for (const insight of insights) {
      entries.push(
        englishOnly(`/insights/${insight.slug}`, {
          lastModified: insight.pubDate ? new Date(insight.pubDate) : undefined,
          changeFrequency: 'monthly',
          priority: 0.6,
        })
      );
    }
  } catch (error) {
    console.error('Failed to generate insights sitemap entries.', error);
  }

  try {
    const slugs = Array.from(new Set((await getTestimonialSlugs()).filter(Boolean)));
    for (const slug of slugs) {
      entries.push(englishOnly(`/testimonials/${slug}`, { changeFrequency: 'yearly', priority: 0.4 }));
    }
  } catch (error) {
    console.error('Failed to generate testimonial sitemap entries.', error);
  }

  return entries;
}
