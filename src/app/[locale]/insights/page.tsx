import { getInsights } from '@/lib/sanity-insights';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Link } from '@/i18n/routing';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowRight, Calendar } from 'lucide-react';
import Image from 'next/image';
import { Metadata } from 'next';
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Insights" });
  return pageMetadata({ locale, path: "/insights", title: t("headline"), description: t("description") });
}

export const revalidate = 86400; // 1-hour Incremental Static Regeneration cache

export default async function InsightsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const LOCALE_MAP: Record<string, string> = { en: 'en-MY', ms: 'ms-MY', zh: 'zh-MY' };
  const safeLocale = LOCALE_MAP[locale] ?? 'en-MY';
  const t = await getTranslations('Insights');
  const insights = await getInsights();

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg font-inter">
      <Header />
      
      <main className="grow pt-24 pb-32">
        <div className="container mx-auto px-6 max-w-7xl">
          <div className="max-w-3xl mb-16">
            <h1 className="text-h2 text-brand-teal-deep mb-6">
              {t('headline')}
            </h1>
            <p className="text-body-lg text-brand-teal-deep/70">
              {t('description')}
            </p>
          </div>

          {insights.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-4xl border border-brand-teal/10 shadow-sm">
              <p className="text-body text-brand-teal-deep/70">No insights available at the moment. Please check back later.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {insights.map((insight) => (
                <Link 
                  href={`/insights/${insight.slug}`} 
                  key={insight.slug}
                  className="group bg-white rounded-4xl overflow-hidden border border-brand-teal/5 shadow-md hover:shadow-xl transition-all flex flex-col h-full"
                >
                  <div className="aspect-video relative overflow-hidden bg-brand-teal/5">
                    <Image 
                      src={insight.imageUrl} 
                      alt={insight.title}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-8 flex flex-col grow">
                    <div className="text-label text-brand-gold mb-4 gap-2 flex items-center">
                       <Calendar size={14} />
                       {new Date(insight.pubDate).toLocaleDateString(safeLocale, { year: 'numeric', month: 'long', day: 'numeric' })}
                    </div>
                    <h2 className="text-h4 text-brand-teal-deep mb-4 group-hover:text-brand-teal transition-colors line-clamp-2">
                       {insight.title}
                    </h2>
                    <p className="text-body text-brand-teal-deep/70 mb-8 grow line-clamp-3">
                      {insight.snippet}
                    </p>
                    <div className="text-label text-brand-teal mt-auto group-hover:text-brand-teal-deep transition-colors flex items-center">
                      Read Article <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
