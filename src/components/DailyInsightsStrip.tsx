import Link from "next/link";
import {
  ArrowLeft,
  CloudSun,
  Coins,
  TrendingDown,
  TrendingUp,
  Minus,
} from "lucide-react";
import { getDailyWidgetsData } from "@/lib/live-widgets";
import { WeatherWidgetClient } from "./WeatherWidgetClient";

function formatNumber(n: number): string {
  return new Intl.NumberFormat("ar-EG").format(n);
}

export async function DailyInsightsStrip() {
  const { trends, gold, weather } = await getDailyWidgetsData();

  return (
    <section
      aria-label="ترند جوجل وأسعار الذهب وطقس اليوم"
      className="grid grid-cols-1 gap-5 lg:grid-cols-12"
    >
      {/* 1. Google Trends Egypt */}
      <div className="lg:col-span-4 rounded-2xl border border-[#E4E7EC] bg-white p-5 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-[#E4E7EC]">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#D90404] text-white">
                <TrendingUp className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-black text-[#0B111A]">
                  ترند جوجل (ترند اليوم)
                </h2>
                <p className="text-[11px] text-[#525D6D]">
                  الأكثر بحثاً في مصر الآن
                </p>
              </div>
            </div>
            <span className="rounded-full bg-[#D90404]/10 px-2.5 py-0.5 text-[10px] font-black text-[#D90404]">
              مباشر
            </span>
          </div>

          <ul className="divide-y divide-[#F0F2F5]">
            {trends.slice(0, 6).map((item) => (
              <li key={item.rank}>
                <Link
                  href={`/search?q=${encodeURIComponent(item.keyword)}`}
                  prefetch={false}
                  className="group flex items-center justify-between gap-2.5 py-2.5 hover:bg-[#F6F7F9] px-1.5 rounded-lg transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[11px] font-black ${
                        item.rank <= 3
                          ? "bg-[#D90404] text-white"
                          : "bg-[#0B111A] text-white"
                      }`}
                    >
                      {item.rank}
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-[#111827] group-hover:text-[#D90404] truncate">
                      {item.keyword}
                    </span>
                  </div>
                  <span className="shrink-0 rounded bg-[#F6F7F9] px-2 py-0.5 text-[10px] font-bold text-[#525D6D]">
                    {item.traffic}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-3 mt-2 border-t border-[#F0F2F5]">
          <Link
            href="/search"
            prefetch={false}
            className="inline-flex items-center gap-1 text-xs font-extrabold text-[#D90404] hover:text-[#0B111A]"
          >
            <span>ابحث في أخبار الترند</span>
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* 2. Gold Prices Today in Egypt */}
      <div className="lg:col-span-4 rounded-2xl bg-[#0B111A] text-white p-5 shadow-md border-t-4 border-[#D90404] flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-white/10">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#D90404] text-white">
                <Coins className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-black text-white">
                  أسعار الذهب اليوم
                </h2>
                <p className="text-[11px] text-white/65">
                  السوق المصري (بالجنيه المصري)
                </p>
              </div>
            </div>
            <Link
              href="/category/economy"
              prefetch={false}
              className="text-[11px] font-bold text-[#ff7070] hover:underline"
            >
              أخبار الاقتصاد
            </Link>
          </div>

          <div className="grid grid-cols-3 text-[11px] font-bold text-white/55 px-2 pb-2">
            <span>العيار</span>
            <span className="text-center">بيع</span>
            <span className="text-left">شراء</span>
          </div>

          <div className="space-y-2">
            {gold.rows.map((row) => {
              const is21 = row.karat === "21K";
              return (
                <div
                  key={row.karat}
                  className={`grid grid-cols-3 items-center rounded-xl px-3 py-2.5 text-xs ${
                    is21
                      ? "bg-[#D90404]/20 border border-[#D90404]/50"
                      : "bg-[#141C28] border border-white/10"
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-extrabold text-white">
                    <span>{row.label}</span>
                  </div>
                  <div className="text-center font-black text-white">
                    {formatNumber(row.sell)}{" "}
                    <span className="text-[10px] font-medium text-white/65">
                      ج.م
                    </span>
                  </div>
                  <div className="flex items-center justify-end gap-1 font-bold text-white/85">
                    <span>{formatNumber(row.buy)}</span>
                    {row.direction === "up" ? (
                      <TrendingUp
                        className="h-3.5 w-3.5 text-emerald-400"
                        aria-hidden="true"
                      />
                    ) : row.direction === "down" ? (
                      <TrendingDown
                        className="h-3.5 w-3.5 text-[#ff7070]"
                        aria-hidden="true"
                      />
                    ) : (
                      <Minus
                        className="h-3 w-3 text-white/40"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <p className="mt-4 pt-2 border-t border-white/10 text-[11px] text-white/55">
          تحديث دوري للأسعار بدون المصنعية والدمغة
        </p>
      </div>

      {/* 3. Egypt Weather Today */}
      <div className="lg:col-span-4 rounded-2xl border border-[#E4E7EC] bg-white p-5 shadow-sm flex flex-col">
        <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-[#E4E7EC]">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#0B111A] text-white">
              <CloudSun className="h-4 w-4 text-[#ff7070]" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-black text-[#0B111A]">طقس اليوم</h2>
              <p className="text-[11px] text-[#525D6D]">
                حالة الطقس في محافظات مصر
              </p>
            </div>
          </div>
        </div>

        <div className="flex-1">
          <WeatherWidgetClient cities={weather} />
        </div>
      </div>
    </section>
  );
}
