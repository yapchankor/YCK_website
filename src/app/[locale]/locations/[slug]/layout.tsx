import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { BRANCH_ID_BY_SLUG } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";

type Props = {
  params: Promise<{ slug: string; locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, locale } = await params;
  const branchId = BRANCH_ID_BY_SLUG[slug];
  if (!branchId) return {};

  const t = await getTranslations({ locale, namespace: "Branches" });
  const tm = await getTranslations({ locale, namespace: "Metadata" });

  return pageMetadata({
    locale,
    path: `/locations/${slug}`,
    title: tm("locationTitle", { branch: t(`${branchId}.name`) }),
    description: tm(`locationDescription.${branchId}`),
  });
}

export default function LocationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
