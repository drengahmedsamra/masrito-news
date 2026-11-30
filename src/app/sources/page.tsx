import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckCircle2, AlertTriangle, Radio, DatabaseZap, Layers } from "lucide-react";
import { RefreshButton } from "@/components/RefreshButton";
import { CATEGORY_MAP } from "@/lib/categories";
import { formatCairoDateTime } from "@/lib/dates";
import { EDITORIAL_INFO } from "@/lib/editorial-config";
import { getAggregatedNews } from "@/lib/news-aggregator";

export const metadata: Metadata = {
  title: `إضافة استيراد الأخبار التلقائي (RSS) | ${EDITORIAL_INFO.siteName}`,
  description:
    "مراقبة مصادر استيراد الأخبار الأوتوماتيك في مصريتو نيوز بدون قاعدة بيانات.",
};

async function SourcesDashboard() {
  const payload = await getAggregatedNews();
  const okCount = payload.sources.filter((s) => s.status === "ok").length;
  const totalSources = payload.sources.length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-8">
      {/* Header Banner */}
      <div className="rounded-3xl bg-[#0B111A] p-6 sm:p-8 text-white border-b-4 border-[#D90404] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#D90404] px-3 py-1 text-xs font-black">
            <Radio className="h-3.5 w-3.5" aria-hidden="true" />
            <span>محرك الاستيراد التلقائي RSS بدون قاعدة بيانات</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black">
            مصادر الأخبار والاستيراد الأوتوماتيك
          </h1>
          <p className="text-sm text-white/75 leading-relaxed">
            يستورد موقع مصريتو نيوز الأخبار تلقائياً لحظة بلحظة من كبرى الصحف
            والمواقع المصرية والعربية عبر خلاصات RSS، مع تصنيف ذكي للأقسام
            وتنظيف النصوص وإزالة التكرار وتحديث فوري دون الحاجة إلى قاعدة
            بيانات.
          </p>
        </div>

        <div className="flex flex-col items-start lg:items-end gap-3 shrink-0">
          <RefreshButton />
          <p className="text-xs text-white/60">
            آخر تحديث: {formatCairoDateTime(payload.fetchedAt)}
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E4E7EC] bg-white p-5 shadow-xs flex items-center gap-4">
          <div className="rounded-xl bg-[#D90404]/10 p-3 text-[#D90404]">
            <Radio className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-bold text-[#525D6D]">المصادر المتصلة</p>
            <p className="text-2xl font-black text-[#0B111A]">
              {okCount} <span className="text-sm font-bold text-[#525D6D]">/ {totalSources}</span>
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E4E7EC] bg-white p-5 shadow-xs flex items-center gap-4">
          <div className="rounded-xl bg-[#0B111A] p-3 text-white">
            <Layers className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-bold text-[#525D6D]">الأخبار المستوردة حالياً</p>
            <p className="text-2xl font-black text-[#0B111A]">
              {payload.totalFetched} <span className="text-sm font-bold text-[#525D6D]">خبر</span>
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E4E7EC] bg-white p-5 shadow-xs flex items-center gap-4">
          <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-700">
            <DatabaseZap className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-bold text-[#525D6D]">وضع التشغيل</p>
            <p className="text-lg font-black text-[#0B111A]">
              استيراد مباشر + Cache تلقائي
            </p>
          </div>
        </div>
      </div>

      {/* Sources Status Grid */}
      <div className="rounded-2xl border border-[#E4E7EC] bg-white overflow-hidden shadow-xs">
        <div className="border-b border-[#E4E7EC] bg-[#F6F7F9] px-5 py-4 flex items-center justify-between">
          <h2 className="text-base font-black text-[#0B111A]">
            حالة خلاصات RSS المربوطة بالموقع
          </h2>
          <span className="text-xs font-bold text-[#525D6D]">
            تحديث تلقائي كل دقيقة (ISR)
          </span>
        </div>

        <div className="divide-y divide-[#E4E7EC]">
          {payload.sources.map((src) => {
            const catLabel =
              src.defaultCategory === "auto"
                ? "تصنيف ذكي تلقائي"
                : CATEGORY_MAP[src.defaultCategory]?.name ?? src.defaultCategory;

            return (
              <div
                key={src.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 hover:bg-[#F6F7F9]/70 transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {src.status === "ok" ? (
                      <CheckCircle2
                        className="h-4 w-4 text-emerald-600 shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <AlertTriangle
                        className="h-4 w-4 text-amber-600 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <h3 className="text-sm font-black text-[#0B111A]">
                      {src.name}
                    </h3>
                    <span className="rounded-md bg-[#0B111A]/5 px-2 py-0.5 text-[11px] font-bold text-[#0B111A]">
                      {catLabel}
                    </span>
                  </div>
                  <p className="text-xs text-[#525D6D] truncate" dir="ltr">
                    {src.url}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0 text-xs font-bold">
                  {src.status === "ok" ? (
                    <>
                      <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-emerald-700">
                        {src.itemCount} خبر
                      </span>
                      <span className="text-[#525D6D]">{src.latencyMs} ms</span>
                    </>
                  ) : (
                    <span className="rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-amber-800">
                      مؤقت: {src.errorMessage || "لم يستجب"}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function SourcesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 space-y-6">
          <div className="h-48 rounded-3xl bg-[#E4E7EC] animate-pulse" />
          <div className="h-96 rounded-2xl bg-[#E4E7EC] animate-pulse" />
        </div>
      }
    >
      <SourcesDashboard />
    </Suspense>
  );
}
