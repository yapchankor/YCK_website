import { notFound } from "next/navigation";
import { getPhysiotherapists } from "@/lib/sanity-queries";
import { BRANCH_ID_BY_SLUG, BRANCH_SLUGS, LOCALES } from "@/lib/site";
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
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const branchId = BRANCH_ID_BY_SLUG[slug];
  if (!branchId) notFound();

  const sanityPhysios = await getPhysiotherapists();

  return <LocationClientPage branchId={branchId} sanityPhysios={sanityPhysios} />;
}
