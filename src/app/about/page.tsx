import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Award, CheckCircle, Newspaper, ShieldCheck } from "lucide-react";
import { CATEGORIES } from "@/lib/categories";
import { EDITORIAL_INFO } from "@/lib/editorial-config";

export const metadata: Metadata = {
  title: `هيئة التحرير ومن نحن | ${EDITORIAL_INFO.siteName}`,
  description: `تعرف على بوابة ${EDITORIAL_INFO.siteName} وهيئة التحرير برئاسة ${EDITORIAL_INFO.editorInChiefName} ورئيس مجلس الإدارة ${EDITORIAL_INFO.chairmanName}.`,
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 space-y-10">
      {/* Masthead Hero */}
      <section className="rounded-3xl bg-[#0B111A] text-white p-8 sm:p-10 border-b-4 border-[#D90404] space-y-6">
        <div className="inline-block rounded-2xl bg-white px-5 py-3 shadow">
          <Image
            src="/images/masrito-logo.jpg"
            alt="شعار مصريتو نيوز"
            width={220}
            height={74}
            className="h-12 w-auto object-contain"
          />
        </div>

        <div className="space-y-3">
          <h1 className="text-3xl sm:text-4xl font-black">
            عن بوابة <span className="text-[#D90404]">مصريتو نيوز</span>
          </h1>
          <p className="text-base sm:text-lg leading-relaxed text-white/80 max-w-3xl">
            {EDITORIAL_INFO.description}
          </p>
        </div>

        {/* Leadership Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-2">
          <div className="rounded-2xl border border-white/15 bg-white/5 p-5 space-y-1.5">
            <p className="text-xs font-bold text-[#ff7070] flex items-center gap-1.5">
              <Award className="h-4 w-4" aria-hidden="true" />
              <span>{EDITORIAL_INFO.chairmanTitle}</span>
            </p>
            <h2 className="text-xl font-black text-white">
              {EDITORIAL_INFO.chairmanName}
            </h2>
          </div>

          <Link
            href="/editor-in-chief"
            className="block rounded-2xl border border-[#D90404]/50 bg-[#D90404]/15 p-5 space-y-1.5 hover:bg-[#D90404]/25 transition-colors"
          >
            <p className="text-xs font-bold text-[#ff8e8e] flex items-center gap-1.5">
              <Newspaper className="h-4 w-4" aria-hidden="true" />
              <span>{EDITORIAL_INFO.editorInChiefTitle}</span>
            </p>
            <h2 className="text-xl font-black text-white">
              {EDITORIAL_INFO.editorInChiefName}
            </h2>
            <p className="text-xs font-bold text-white/80 pt-1">
              عرض السيرة المهنية والخبرات ←
            </p>
          </Link>
        </div>
      </section>

      {/* Editorial Standards */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-[#E4E7EC] bg-white p-6 space-y-3 shadow-sm">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#D90404]/10 text-[#D90404]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-black text-[#0B111A]">
            رؤيتنا التحريرية
          </h2>
          <p className="text-sm leading-loose text-[#525D6D]">
            تقديم تجربة صحفية مصرية حديثة وسريعة بعيداً عن الفوضى البصرية، مع
            الالتزام بالدقة والموضوعية في متابعة الشأن المصري والعربي لحظة
            ببلحظة.
          </p>
        </div>

        <div className="rounded-2xl border border-[#E4E7EC] bg-white p-6 space-y-3 shadow-sm">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B111A] text-white">
            <CheckCircle className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-black text-[#0B111A]">
            تغطية شاملة على مدار الساعة
          </h2>
          <p className="text-sm leading-loose text-[#525D6D]">
            نواكب مستجدات السياسة والاقتصاد والتكنولوجيا والرياضة والتعليم والفن
            والمنوعات والحوادث والأخبار العاجلة في واجهة عصرية مريحة للقراءة على
            جميع الأجهزة.
          </p>
        </div>
      </section>

      {/* Sections Covered */}
      <section className="rounded-2xl border border-[#E4E7EC] bg-white p-6 sm:p-8 space-y-5 shadow-sm">
        <h2 className="text-xl font-black text-[#0B111A]">
          الأقسام الإخبارية في مصريتو نيوز
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/category/${cat.slug}`}
              className="group rounded-xl border border-[#E4E7EC] p-4 hover:border-[#D90404] hover:bg-[#F6F7F9] transition-colors"
            >
              <h3 className="text-sm font-black text-[#0B111A] group-hover:text-[#D90404]">
                {cat.name}
              </h3>
              <p className="mt-1 text-xs text-[#525D6D] line-clamp-2">
                {cat.description}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
