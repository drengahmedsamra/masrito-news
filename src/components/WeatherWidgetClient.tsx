"use client";

import { useState } from "react";
import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  Droplets,
  Sun,
  Wind,
} from "lucide-react";
import type { CityWeather } from "@/lib/live-widgets";

function WeatherIcon({ type }: { type: CityWeather["iconType"] }) {
  const cls = "h-10 w-10 text-[#D90404]";
  switch (type) {
    case "sun":
      return <Sun className={cls} aria-hidden="true" />;
    case "cloud":
      return <Cloud className={cls} aria-hidden="true" />;
    case "fog":
      return <CloudFog className={cls} aria-hidden="true" />;
    case "rain":
      return <CloudRain className={cls} aria-hidden="true" />;
    case "storm":
      return <CloudLightning className={cls} aria-hidden="true" />;
    default:
      return <CloudSun className={cls} aria-hidden="true" />;
  }
}

export function WeatherWidgetClient({ cities }: { cities: CityWeather[] }) {
  const [selectedId, setSelectedId] = useState(cities[0]?.id ?? "cairo");
  const active = cities.find((c) => c.id === selectedId) ?? cities[0];

  if (!active) return null;

  return (
    <div className="flex flex-col justify-between h-full space-y-4">
      {/* City Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {cities.map((city) => {
          const isSelected = city.id === active.id;
          return (
            <button
              key={city.id}
              type="button"
              onClick={() => setSelectedId(city.id)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                isSelected
                  ? "bg-[#D90404] text-white"
                  : "bg-[#F6F7F9] text-[#525D6D] hover:bg-[#E4E7EC] hover:text-[#111827]"
              }`}
            >
              {city.name}
            </button>
          );
        })}
      </div>

      {/* Main Temperature & Condition */}
      <div className="flex items-center justify-between gap-4 rounded-xl bg-[#F6F7F9] p-4 border border-[#E4E7EC]">
        <div className="space-y-1">
          <p className="text-xs font-bold text-[#525D6D]">
            الطقس الآن في {active.name}
          </p>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl sm:text-4xl font-black text-[#0B111A]">
              {active.temp}°
            </span>
            <span className="text-xs font-bold text-[#525D6D]">مئوية</span>
          </div>
          <p className="text-xs font-extrabold text-[#D90404]">
            {active.condition}
          </p>
        </div>

        <div className="flex flex-col items-center gap-1">
          <WeatherIcon type={active.iconType} />
          <span className="text-[11px] font-bold text-[#525D6D]">
            العظمى {active.maxTemp}° / الصغرى {active.minTemp}°
          </span>
        </div>
      </div>

      {/* Humidity & Wind */}
      <div className="grid grid-cols-2 gap-2.5 text-xs">
        <div className="flex items-center gap-2 rounded-xl border border-[#E4E7EC] px-3 py-2">
          <Droplets className="h-4 w-4 text-[#D90404] shrink-0" aria-hidden="true" />
          <div>
            <p className="text-[10px] text-[#525D6D]">الرطوبة</p>
            <p className="font-black text-[#0B111A]">{active.humidity}%</p>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-[#E4E7EC] px-3 py-2">
          <Wind className="h-4 w-4 text-[#0B111A] shrink-0" aria-hidden="true" />
          <div>
            <p className="text-[10px] text-[#525D6D]">سرعة الرياح</p>
            <p className="font-black text-[#0B111A]">{active.windSpeed} كم/س</p>
          </div>
        </div>
      </div>
    </div>
  );
}
