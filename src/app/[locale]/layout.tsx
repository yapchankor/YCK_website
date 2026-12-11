import type { Metadata } from "next";
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { notFound } from "next/navigation";
import localFont from "next/font/local";
import "../globals.css";
import { WhatsAppWidget } from "@/components/WhatsAppWidget";
import { ContactTracker } from "@/components/ContactTracker";
import { getSiteSettings } from "@/lib/sanity-queries";
import Script from "next/script";
import { Analytics } from '@vercel/analytics/next';

import { routing } from "@/i18n/routing";
import { BRANCH_SLUGS, SITE_URL, type BranchId } from "@/lib/site";
import { BRANCH_FACTS, ORGANIZATION_ID, branchSchemaId } from "@/lib/branch-schema";
import { jsonLd } from "@/lib/seo";

import { SiteSettingsProvider } from "@/components/SiteSettingsProvider";
import { MotionProvider } from "@/components/MotionProvider";

const bandaRegular = localFont({
  src: "../fonts/Banda.ttf",
  variable: "--font-banda",
  weight: "400",
});

const gotham = localFont({
  src: [
    {
      path: "../fonts/Gotham-Light.otf",
      weight: "300",
      style: "normal",
    },
    {
      path: "../fonts/Gotham-Book.otf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../fonts/Gotham-Medium.otf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../fonts/Gotham-Bold.otf",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-gotham",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "YAPCHANKOR",
  title: {
    template: "%s | YAPCHANKOR",
    default: "YAPCHANKOR | Premium Pain Treatment & Physiotherapy Since 1979",
  },
  description: "YAPCHANKOR specializes in chronic pain resolution using the Shaolin injury medicine method, proprietary clinical formulations, and integrative rehabilitation.",
  creator: "YAPCHANKOR",
  publisher: "YAPCHANKOR",
  // Canonical/hreflang are set per page via pageMetadata() in src/lib/seo.ts.
  // Never set `alternates` here: child pages would inherit a homepage canonical.
  openGraph: {
    type: "website",
    siteName: "YAPCHANKOR",
    title: "YAPCHANKOR | Premium Pain Treatment & Physiotherapy Since 1979",
    description: "Chronic pain treatment combining Shaolin injury medicine, proprietary clinical formulations, and modern rehabilitation since 1979.",
    locale: "en_MY",
    alternateLocale: ["ms_MY", "zh_MY"],
    images: [
      {
        url: "/images/yck_home_hero.webp",
        width: 1920,
        height: 1080,
        alt: "YAPCHANKOR pain treatment and physiotherapy",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "YAPCHANKOR | Premium Pain Treatment & Physiotherapy Since 1979",
    description: "Chronic pain treatment combining Shaolin injury medicine, proprietary clinical formulations, and modern rehabilitation since 1979.",
    images: ["/images/yck_home_hero.webp"],
  },
};

export const revalidate = 86400;
export const dynamicParams = true;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as (typeof routing.locales)[number])) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();

  const medicalClinicJsonLd = {
    "@context": "https://schema.org",
    "@type": "MedicalClinic",
    "@id": ORGANIZATION_ID,
    "name": "YAPCHANKOR Pain Treatment Centre",
    "url": SITE_URL,
    "logo": `${SITE_URL}/images/logo/main_logo.webp`,
    // Headquarters = the Old Klang Road branch.
    "telephone": BRANCH_FACTS.okr.telephone,
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "KS-3 Taman Evergreen, Batu 4, Jalan Klang Lama",
      "addressLocality": BRANCH_FACTS.okr.locality,
      "addressRegion": BRANCH_FACTS.okr.region,
      "postalCode": BRANCH_FACTS.okr.postalCode,
      "addressCountry": "MY"
    },
    "department": (Object.keys(BRANCH_SLUGS) as BranchId[]).map((id) => ({ "@id": branchSchemaId(id) })),
    "description": "Specialists in chronic pain resolution using Shaolin-based physiotherapy and proprietary clinical formulations since 1979.",
    "medicalSpecialty": [
      "PhysicalTherapy",
      "Musculoskeletal"
    ],
    "availableService": [
      { "@type": "MedicalTherapy", "name": "Shaolin Physiotherapy" },
      { "@type": "MedicalTherapy", "name": "Chronic Pain Treatment" }
    ]
  };

  const siteSettings = await getSiteSettings();

  return (
    <html lang={locale}>
      <head>
        {siteSettings?.googleSiteVerificationId && (
          <meta name="google-site-verification" content={siteSettings.googleSiteVerificationId} />
        )}
        {siteSettings?.googleAnalyticsId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${siteSettings.googleAnalyticsId}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){window.dataLayer.push(arguments);}
                gtag('js', new Date());

                gtag('config', '${siteSettings.googleAnalyticsId}');
              `}
            </Script>
          </>
        )}
        {siteSettings?.googleTagManagerId && (
          <Script id="google-tag-manager" strategy="afterInteractive">
            {`
              (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
              new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
              j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
              'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
              })(window,document,'script','dataLayer','${siteSettings.googleTagManagerId}');
            `}
          </Script>
        )}
        {siteSettings?.metaPixelId && (
          <Script id="meta-pixel" strategy="afterInteractive">
            {`
              !function(f,b,e,v,n,t,s)
              {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};
              if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
              n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t,s)}(window, document,'script',
              'https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', '${siteSettings.metaPixelId}');
              fbq('track', 'PageView');
            `}
          </Script>
        )}
      </head>
      <body
        className={`${bandaRegular.variable} ${gotham.variable} font-sans antialiased`}
      >
        {siteSettings?.googleTagManagerId && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${siteSettings.googleTagManagerId}`}
              height="0"
              width="0"
              style={{ display: 'none', visibility: 'hidden' }}
            />
          </noscript>
        )}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={jsonLd(medicalClinicJsonLd)}
        />
        <SiteSettingsProvider settings={siteSettings}>
          <NextIntlClientProvider messages={messages} locale={locale}>
            <MotionProvider>
              {children}
              <WhatsAppWidget
                isGlobal={true}
                customMessage={siteSettings?.websiteWhatsappMessages?.localizedDefaultMessage}
              />
            </MotionProvider>
          </NextIntlClientProvider>
        </SiteSettingsProvider>
        <ContactTracker />
        <Analytics />

      </body>
    </html>
  );
}
