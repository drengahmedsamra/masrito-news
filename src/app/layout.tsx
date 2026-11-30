import type { Metadata, Viewport } from "next";
import { Cairo } from "next/font/google";
import { Suspense } from "react";
import { EDITORIAL_INFO } from "@/lib/editorial-config";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-cairo",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://news.masrito.com"),
  title: {
    default: `${EDITORIAL_INFO.siteName} | بوابة إخبارية مصرية شاملة`,
    template: `%s | ${EDITORIAL_INFO.siteName}`,
  },
  description: EDITORIAL_INFO.description,
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION }
    : undefined,
  keywords: [
    "مصريتو نيوز",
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
    locale: "ar_EG",
    type: "website",
    siteName: EDITORIAL_INFO.siteName,
  },
};

export const viewport: Viewport = {
  themeColor: "#d90404",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#F6F7F9] text-[#111827]">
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
      </body>
    </html>
  );
}
