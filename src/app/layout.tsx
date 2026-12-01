import type { Metadata, Viewport } from "next";
import { Cairo } from "next/font/google";
import { Suspense } from "react";
import { EDITORIAL_INFO } from "@/lib/editorial-config";
import { PwaManager } from "@/components/PwaManager";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-cairo",
  display: "swap",
});

const SITE_URL = "https://news.masrito.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: EDITORIAL_INFO.siteName,
  appleWebApp: {
    capable: true,
    title: EDITORIAL_INFO.siteName,
    statusBarStyle: "black-translucent",
  },
  title: {
    default: `${EDITORIAL_INFO.siteName} | بوابة إخبارية مصرية شاملة`,
    template: `%s | ${EDITORIAL_INFO.siteName}`,
  },
  description: EDITORIAL_INFO.description,
  alternates: {
    canonical: SITE_URL,
  },
  keywords: [
    "مصريتو نيوز",
    "مصريتو",
    "Masrito News",
    "أخبار مصر",
    "أخبار عاجلة",
    "سياسة",
    "اقتصاد",
    "تكنولوجيا",
    "رياضة",
    "تعليم",
    "فن",
    "منوعات",
    "حوادث",
    "مصطفى المنشاوي",
    "محمد البحيري",
  ],
  openGraph: {
    title: EDITORIAL_INFO.siteName,
    description: EDITORIAL_INFO.description,
    url: SITE_URL,
    locale: "ar_EG",
    type: "website",
    siteName: EDITORIAL_INFO.siteName,
    images: [
      {
        url: "/images/masrito-logo.jpg",
        width: 1200,
        height: 420,
        alt: "شعار مصريتو نيوز",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${EDITORIAL_INFO.siteName} | بوابة إخبارية مصرية شاملة`,
    description: EDITORIAL_INFO.description,
    images: ["/images/masrito-logo.jpg"],
  },
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION }
    : undefined,
};

export const viewport: Viewport = {
  themeColor: "#d90404",
  width: "device-width",
  initialScale: 1,
};

const SITE_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: EDITORIAL_INFO.siteName,
      alternateName: ["Masrito News", "مصريتو"],
      inLanguage: "ar-EG",
      description: EDITORIAL_INFO.description,
      publisher: { "@id": `${SITE_URL}/#organization` },
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITE_URL}/search?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "NewsMediaOrganization",
      "@id": `${SITE_URL}/#organization`,
      name: EDITORIAL_INFO.siteName,
      alternateName: "Masrito News",
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/images/masrito-logo.jpg`,
      },
      image: `${SITE_URL}/images/masrito-logo.jpg`,
      description: EDITORIAL_INFO.description,
      address: {
        "@type": "PostalAddress",
        addressLocality: "القاهرة",
        addressCountry: "EG",
      },
      publishingPrinciples: `${SITE_URL}/about`,
    },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#F6F7F9] text-[#111827]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(SITE_JSON_LD).replace(/</g, "\\u003c"),
          }}
        />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:right-3 focus:z-50 focus:rounded-lg focus:bg-[#D90404] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white"
        >
          تخطي إلى المحتوى الرئيسي
        </a>
        <Suspense
          fallback={
            <div className="h-32 w-full bg-[#0B111A] border-b-4 border-[#D90404]" />
          }
        >
          <SiteHeader />
        </Suspense>
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <PwaManager />
      </body>
    </html>
  );
}
