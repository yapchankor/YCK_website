import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 86400;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });
  return pageMetadata({ locale, path: "/method", title: t("methodTitle"), description: t("methodDescription") });
}

export default function MethodLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
