import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { pageMetadata } from "@/lib/seo";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Branches } from "@/components/Branches";
import { Insights } from "@/components/Insights";
import { FAQ } from "@/components/FAQ";
import { FinalCTA } from "@/components/FinalCTA";
import { Footer } from "@/components/Footer";
import { RollingHook } from "@/components/RollingHook";
import { ConditionsGrid } from "@/components/ConditionsGrid";
import { Differentiation } from "@/components/Differentiation";
import { WhyChooseUs } from "@/components/WhyChooseUs";
import { ScientificProof } from "@/components/ScientificProof";
import { Compatibility } from "@/components/Compatibility";
import { ClinicalResults } from "@/components/ClinicalResults";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });
  return pageMetadata({ locale, path: "", title: t("homeTitle"), description: t("homeDescription"), absoluteTitle: true });
}

export const revalidate = 86400; // Cache and statically regenerate the homepage every hour

import { getInsights } from "@/lib/sanity-insights";

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const insights = await getInsights();

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="grow">
        <Hero />
        <RollingHook />
        <ConditionsGrid />
        <Differentiation />
        <WhyChooseUs />
        <ScientificProof />
        <Compatibility />
        <ClinicalResults />
        <Insights latestInsights={insights.slice(0, 3)} />
        <Branches />
        <FAQ />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
