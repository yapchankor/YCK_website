import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getPhysiotherapists } from "@/lib/sanity-queries";
import { BRANCH_ID_BY_SLUG, BRANCH_SLUGS, LOCALES } from "@/lib/site";
import { branchSchema } from "@/lib/branch-schema";
import { jsonLd } from "@/lib/seo";
import LocationClientPage from "./LocationClientPage";

export const revalidate = 86400;

// Only the canonical hyphenated slugs are built. Legacy ids (okr, shahAlam,
// subangJaya) are 308-redirected to these in next.config.ts.
export function generateStaticParams() {
  return LOCALES.flatMap((locale) =>
    Object.values(BRANCH_SLUGS).map((slug) => ({ locale, slug }))
  );
}

export default async function LocationPage({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>;
}) {
  const { slug, locale } = await params;
  const branchId = BRANCH_ID_BY_SLUG[slug];
  if (!branchId) notFound();

  const [sanityPhysios, t] = await Promise.all([
    getPhysiotherapists(),
    getTranslations({ locale, namespace: "Branches" }),
  ]);
  const schema = branchSchema({
    id: branchId,
    locale,
    name: t(`${branchId}.name`),
    streetAddress: t(`${branchId}.address`),
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(schema)} />
      <LocationClientPage branchId={branchId} sanityPhysios={sanityPhysios} />
    </>
  );
}
