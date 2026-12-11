import { getInsightBySlug, getInsights } from '@/lib/sanity-insights';
import { PortableText } from '@portabletext/react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Link } from '@/i18n/routing';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowLeft, Calendar } from 'lucide-react';
import Image from 'next/image';
import { Metadata } from 'next';
import { routing } from '@/i18n/routing';
import { jsonLd, pageMetadata, stripBrandSuffix } from '@/lib/seo';
import { SITE_URL } from '@/lib/site';
import { ORGANIZATION_ID } from "@/lib/branch-schema";

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const insight = await getInsightBySlug(slug);
  if (!insight) return { title: 'Not Found' };

  // Articles exist only in English: /ms and /zh copies canonicalise to /en.
  return pageMetadata({
    locale,
    path: `/insights/${slug}`,
    title: stripBrandSuffix(insight.title),
    description: insight.snippet,
    englishOnly: true,
  });
}

export const revalidate = 86400; // Cache and statically regenerate the detail pages hourly

export async function generateStaticParams() {
  const insights = await getInsights();

  return routing.locales.flatMap((locale) =>
    insights.map((insight) => ({ locale, slug: insight.slug }))
  );
}

export default async function InsightDetailPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { slug, locale } = await params;
  setRequestLocale(locale);
  const LOCALE_MAP: Record<string, string> = { en: 'en-MY', ms: 'ms-MY', zh: 'zh-MY' };
  const safeLocale = LOCALE_MAP[locale] ?? 'en-MY';
  const insight = await getInsightBySlug(slug);
  const t = await getTranslations({ locale, namespace: 'Insights' });

  if (!insight) {
    notFound();
  }

  // Authors default to the clinic itself ("YCK Pain Treatment Centre"); link
  // those to the root organisation, otherwise treat the name as a person.
  const isClinicAuthor = !insight.author || /(yck|yapchankor|centre|center|clinic)/i.test(insight.author);
  const author = isClinicAuthor
    ? { "@id": ORGANIZATION_ID }
    : { "@type": "Person", "name": insight.author };

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "MedicalWebPage",
    "headline": insight.title,
    "description": insight.snippet,
    "url": `${SITE_URL}/en/insights/${insight.slug}`,
    "datePublished": insight.pubDate,
    "image": insight.imageUrl.startsWith("http") ? insight.imageUrl : `${SITE_URL}${insight.imageUrl}`,
    "author": author,
    "publisher": {
      "@type": "MedicalClinic",
      "@id": ORGANIZATION_ID,
      "name": "YAPCHANKOR Pain Treatment Centre",
      "logo": {
        "@type": "ImageObject",
        "url": `${SITE_URL}/images/logo/main_logo.webp`
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg font-inter">
      <Header />
      
      <main className="grow">
        <article className="pb-32" itemScope itemType="https://schema.org/MedicalWebPage">
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={jsonLd(articleJsonLd)}
          />
          {/* Header Section */}
          <div className="bg-brand-teal-deep text-white pt-24 pb-32 relative overflow-hidden">
            <div className="container mx-auto px-6 max-w-4xl relative z-10 text-left">
              <Link 
                href="/insights" 
                className="inline-flex items-center text-brand-gold hover:text-white transition-colors mb-10 text-label"
              >
                <ArrowLeft size={14} className="mr-2" aria-hidden="true" /> {t('backToInsights')}
              </Link>
              <div className="text-label text-brand-gold/80 mb-6 gap-2 flex items-center">
                 <Calendar size={14} />
                 {new Date(insight.pubDate).toLocaleDateString(safeLocale, { year: 'numeric', month: 'long', day: 'numeric' })}
                 {insight.author && (
                   <>
                     <span aria-hidden="true">·</span>
                     <span itemProp="author">{insight.author}</span>
                   </>
                 )}
              </div>
              <h1 className="text-h2 text-white mb-8 drop-shadow-lg text-left" itemProp="headline">
                {insight.title}
              </h1>
            </div>
          </div>

          {/* Content Section */}
          <div className="container mx-auto px-6 max-w-3xl -mt-16 relative z-20">
            <div className="bg-white rounded-4xl p-8 md:p-12 lg:p-16 shadow-xl border border-brand-teal/5">
              
              {/* AI Summary Block (AEO Optimization) */}
              <div className="bg-brand-bg/50 rounded-2xl p-6 sm:p-8 mb-12 border-l-4 border-brand-gold">
                <h2 className="text-label mb-3">{t('keyTakeaways')}</h2>
                <p className="text-body text-brand-teal-deep/80" itemProp="description">
                  {insight.snippet}
                </p>
              </div>

              {/* Cover Image */}
              {insight.imageUrl && insight.imageUrl !== '/images/yck_home_hero.webp' && (
                <div className="mb-12 rounded-2xl overflow-hidden shadow-md relative w-full aspect-video">
                  <Image 
                    src={insight.imageUrl}
                    alt={insight.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 800px"
                    priority
                  />
                </div>
              )}

              {typeof insight.content === 'string' ? (
                <div 
                  className="
                    text-body text-brand-teal-deep/80 text-lg
                    [&>p]:mb-8
                    [&>h1]:text-h3 [&>h1]:text-brand-teal-deep [&>h1]:mb-6 [&>h1]:mt-12
                    [&>h2]:text-h4 [&>h2]:text-brand-teal-deep [&>h2]:mb-6 [&>h2]:mt-10
                    [&>h3]:text-body-lg [&>h3]:font-bold [&>h3]:text-brand-teal-deep [&>h3]:mb-4 [&>h3]:mt-8
                    [&>ul]:list-disc [&>ul]:pl-6 [&>ul]:mb-8 [&>ul>li]:mb-2
                    [&>ol]:list-decimal [&>ol]:pl-6 [&>ol]:mb-8 [&>ol>li]:mb-2
                    [&>img]:w-full [&>img]:rounded-2xl [&>img]:my-10 [&>img]:shadow-sm
                    [&>figure]:my-10 [&>figure>img]:w-full [&>figure>img]:rounded-2xl [&>figcaption]:text-center [&>figcaption]:text-sm [&>figcaption]:text-brand-teal-deep/70 [&>figcaption]:mt-4
                    [&>blockquote]:border-l-4 [&>blockquote]:border-brand-gold [&>blockquote]:pl-6 [&>blockquote]:italic [&>blockquote]:text-xl [&>blockquote]:my-10
                    [&>a]:text-brand-teal [&>a]:underline [&>a]:underline-offset-4 hover:[&>a]:text-brand-teal-deep
                  "
                  dangerouslySetInnerHTML={{ __html: insight.content }}
                />
              ) : (
                <div 
                  className="
                    text-body text-brand-teal-deep/80 text-lg
                    [&>p]:mb-8
                    [&>h1]:text-h3 [&>h1]:text-brand-teal-deep [&>h1]:mb-6 [&>h1]:mt-12
                    [&>h2]:text-h4 [&>h2]:text-brand-teal-deep [&>h2]:mb-6 [&>h2]:mt-10
                    [&>h3]:text-body-lg [&>h3]:font-bold [&>h3]:text-brand-teal-deep [&>h3]:mb-4 [&>h3]:mt-8
                    [&>ul]:list-disc [&>ul]:pl-6 [&>ul]:mb-8 [&>ul>li]:mb-2
                    [&>ol]:list-decimal [&>ol]:pl-6 [&>ol]:mb-8 [&>ol>li]:mb-2
                    [&>img]:w-full [&>img]:rounded-2xl [&>img]:my-10 [&>img]:shadow-sm
                    [&>figure]:my-10 [&>figure>img]:w-full [&>figure>img]:rounded-2xl [&>figcaption]:text-center [&>figcaption]:text-sm [&>figcaption]:text-brand-teal-deep/70 [&>figcaption]:mt-4
                    [&>blockquote]:border-l-4 [&>blockquote]:border-brand-gold [&>blockquote]:pl-6 [&>blockquote]:italic [&>blockquote]:text-xl [&>blockquote]:my-10
                    [&>a]:text-brand-teal [&>a]:underline [&>a]:underline-offset-4 hover:[&>a]:text-brand-teal-deep
                  "
                >
                  {insight.content ? (
                    <PortableText value={insight.content} />
                  ) : (
                    <p>{t('comingSoon')}</p>
                  )}
                </div>
              )}
            </div>
            
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
