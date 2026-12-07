import { unstable_cache } from "next/cache";

export interface TrendItem {
  rank: number;
  keyword: string;
  traffic: string;
}

export interface GoldPriceRow {
  label: string;
  karat: string;
  sell: number;
  buy: number;
  changeText?: string;
  direction: "up" | "down" | "flat";
}

export interface GoldPricesPayload {
  rows: GoldPriceRow[];
  updatedAt: string;
}

export interface CityWeather {
  id: string;
  name: string;
  temp: number;
  minTemp: number;
  maxTemp: number;
  humidity: number;
  windSpeed: number;
  condition: string;
  iconType: "sun" | "cloud-sun" | "cloud" | "fog" | "rain" | "storm";
}

export interface DailyWidgetsPayload {
  trends: TrendItem[];
  gold: GoldPricesPayload;
  weather: CityWeather[];
  fetchedAt: string;
}

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();
}

async function fetchGoogleTrendsEgypt(): Promise<TrendItem[]> {
  try {
    const res = await fetch("https://trends.google.com/trending/rss?geo=EG", {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; MasritoNewsBot/1.0; +https://news.masrito.com)",
      },
      signal: AbortSignal.timeout(5500),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const xml = await res.text();
    const items = Array.from(xml.matchAll(/<item>([\s\S]*?)<\/item>/g));
    const trends: TrendItem[] = [];

    for (const match of items.slice(0, 10)) {
      const block = match[1];
      const titleMatch = block.match(
        /<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/
      );
      const trafficMatch = block.match(
        /<ht:approx_traffic>([\s\S]*?)<\/ht:approx_traffic>/
      );
      const keyword = titleMatch ? decodeXmlEntities(titleMatch[1]) : "";
      if (!keyword) continue;
      trends.push({
        rank: trends.length + 1,
        keyword,
        traffic: trafficMatch ? trafficMatch[1].trim() : "رائج",
      });
    }

    if (trends.length > 0) return trends;
  } catch {
    // Fallback below
  }

  return [
    { rank: 1, keyword: "أسعار الذهب اليوم في مصر", traffic: "رائج" },
    { rank: 2, keyword: "حالة الطقس اليوم", traffic: "رائج" },
    { rank: 3, keyword: "الأهلي", traffic: "رائج" },
    { rank: 4, keyword: "الزمالك", traffic: "رائج" },
    { rank: 5, keyword: "سعر الدولار اليوم", traffic: "رائج" },
    { rank: 6, keyword: "وزارة التربية والتعليم", traffic: "رائج" },
  ];
}

async function fetchEgyptGoldPrices(): Promise<GoldPricesPayload> {
  try {
    const res = await fetch("https://isagha.com/prices", {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
      signal: AbortSignal.timeout(6000),
    });

    if (res.ok) {
      const html = await res.text();
      const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
      const tableStart = text.indexOf("السعر الذي يبيع به التاجر");
      const slice = tableStart >= 0 ? text.slice(tableStart, tableStart + 1800) : text;

      const parseRow = (
        labelRegex: RegExp,
        label: string,
        karat: string
      ): GoldPriceRow | null => {
        const m = slice.match(labelRegex);
        if (!m) return null;
        const sell = Number(m[1].replace(/,/g, ""));
        const buy = Number(m[2].replace(/,/g, ""));
        if (!Number.isFinite(sell) || !Number.isFinite(buy)) return null;
        const rawSign = m[3] || "";
        const rawPct = m[4] || "";
        const direction: "up" | "down" | "flat" = rawSign.includes("▼")
          ? "down"
          : rawSign.includes("▲")
            ? "up"
            : "flat";
        return {
          label,
          karat,
          sell: Math.round(sell),
          buy: Math.round(buy),
          changeText: rawPct ? `${rawPct}%` : undefined,
          direction,
        };
      };

      const rows: GoldPriceRow[] = [];
      const row24 = parseRow(
        /عيار\s*24\s+([\d,.]+)\s*ج\.م\s+[\d,.]+\s*ج\.م\s+([\d,.]+)\s*ج\.م\s+[\d,.]+\s*ج\.م\s*([▼▲]?)\s*[^\d%+-]*([+-]?[\d.]+%?)?/,
        "ذهب عيار 24",
        "24K"
      );
      const row21 = parseRow(
        /عيار\s*21\s+([\d,.]+)\s*ج\.م\s+[\d,.]+\s*ج\.م\s+([\d,.]+)\s*ج\.م\s+[\d,.]+\s*ج\.م\s*([▼▲]?)\s*[^\d%+-]*([+-]?[\d.]+%?)?/,
        "ذهب عيار 21",
        "21K"
      );
      const row18 = parseRow(
        /عيار\s*18\s+([\d,.]+)\s*ج\.م\s+[\d,.]+\s*ج\.م\s+([\d,.]+)\s*ج\.م\s+[\d,.]+\s*ج\.م\s*([▼▲]?)\s*[^\d%+-]*([+-]?[\d.]+%?)?/,
        "ذهب عيار 18",
        "18K"
      );
      const rowPound = parseRow(
        /جنيه\s*ذهب\s+([\d,.]+)\s*ج\.م\s+[\d,.]+\s*ج\.م\s+([\d,.]+)\s*ج\.م\s+[\d,.]+\s*ج\.م\s*([▼▲]?)\s*[^\d%+-]*([+-]?[\d.]+%?)?/,
        "الجنيه الذهب",
        "8g"
      );

      if (row24) rows.push(row24);
      if (row21) rows.push(row21);
      if (row18) rows.push(row18);
      if (rowPound) {
        rows.push(rowPound);
      } else if (row21) {
        rows.push({
          label: "الجنيه الذهب",
          karat: "8g",
          sell: row21.sell * 8,
          buy: row21.buy * 8,
          direction: row21.direction,
        });
      }

      if (rows.length >= 3) {
        return { rows, updatedAt: new Date().toISOString() };
      }
    }
  } catch {
    // Fall through to spot-rate fallback
  }

  // Fallback via global XAU spot price + USD/EGP exchange rate
  try {
    const [xauRes, fxRes] = await Promise.all([
      fetch("https://api.gold-api.com/price/XAU", {
        signal: AbortSignal.timeout(4500),
      }),
      fetch("https://open.er-api.com/v6/latest/USD", {
        signal: AbortSignal.timeout(4500),
      }),
    ]);
    const xau = await xauRes.json();
    const fx = await fxRes.json();
    const ounceUsd = Number(xau?.price);
    const egpRate = Number(fx?.rates?.EGP);
    if (Number.isFinite(ounceUsd) && Number.isFinite(egpRate)) {
      const gram24 = (ounceUsd / 31.1034768) * egpRate;
      const gram21 = gram24 * (21 / 24);
      const gram18 = gram24 * (18 / 24);
      return {
        rows: [
          {
            label: "ذهب عيار 24",
            karat: "24K",
            sell: Math.round(gram24),
            buy: Math.round(gram24 * 0.992),
            direction: "flat",
          },
          {
            label: "ذهب عيار 21",
            karat: "21K",
            sell: Math.round(gram21),
            buy: Math.round(gram21 * 0.992),
            direction: "flat",
          },
          {
            label: "ذهب عيار 18",
            karat: "18K",
            sell: Math.round(gram18),
            buy: Math.round(gram18 * 0.992),
            direction: "flat",
          },
          {
            label: "الجنيه الذهب",
            karat: "8g",
            sell: Math.round(gram21 * 8),
            buy: Math.round(gram21 * 8 * 0.992),
            direction: "flat",
          },
        ],
        updatedAt: new Date().toISOString(),
      };
    }
  } catch {
    // Emergency static fallback if offline
  }

  return {
    rows: [
      { label: "ذهب عيار 24", karat: "24K", sell: 6628, buy: 6571, direction: "flat" },
      { label: "ذهب عيار 21", karat: "21K", sell: 5800, buy: 5750, direction: "flat" },
      { label: "ذهب عيار 18", karat: "18K", sell: 4971, buy: 4928, direction: "flat" },
      { label: "الجنيه الذهب", karat: "8g", sell: 46400, buy: 46000, direction: "flat" },
    ],
    updatedAt: new Date().toISOString(),
  };
}

function mapWmoWeather(code: number): {
  condition: string;
  iconType: CityWeather["iconType"];
} {
  if (code === 0) return { condition: "سماء صافية", iconType: "sun" };
  if (code <= 2) return { condition: "غائم جزئياً", iconType: "cloud-sun" };
  if (code === 3) return { condition: "غائم", iconType: "cloud" };
  if (code === 45 || code === 48)
    return { condition: "شبورة مائية", iconType: "fog" };
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return { condition: "فرص أمطار", iconType: "rain" };
  }
  if (code >= 95) return { condition: "عواصف رعدية", iconType: "storm" };
  return { condition: "معتدل", iconType: "cloud-sun" };
}

const EGYPT_CITIES = [
  { id: "cairo", name: "القاهرة", lat: 30.0444, lon: 31.2357 },
  { id: "alex", name: "الإسكندرية", lat: 31.2001, lon: 29.9187 },
  { id: "sharm", name: "شرم الشيخ", lat: 27.9158, lon: 34.3299 },
  { id: "luxor", name: "الأقصر", lat: 25.6872, lon: 32.6396 },
  { id: "aswan", name: "أسوان", lat: 24.0889, lon: 32.8998 },
];

async function fetchEgyptWeather(): Promise<CityWeather[]> {
  try {
    const lats = EGYPT_CITIES.map((c) => c.lat).join(",");
    const lons = EGYPT_CITIES.map((c) => c.lon).join(",");
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&forecast_days=1&timezone=Africa/Cairo`;

    const res = await fetch(url, { signal: AbortSignal.timeout(5500) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const list = Array.isArray(data) ? data : [data];

    return EGYPT_CITIES.map((city, idx) => {
      const entry = list[idx] ?? list[0];
      const current = entry?.current ?? {};
      const daily = entry?.daily ?? {};
      const mapped = mapWmoWeather(Number(current.weather_code ?? 1));

      return {
        id: city.id,
        name: city.name,
        temp: Math.round(Number(current.temperature_2m ?? 20)),
        minTemp: Math.round(Number(daily.temperature_2m_min?.[0] ?? 14)),
        maxTemp: Math.round(Number(daily.temperature_2m_max?.[0] ?? 24)),
        humidity: Math.round(Number(current.relative_humidity_2m ?? 50)),
        windSpeed: Math.round(Number(current.wind_speed_10m ?? 12)),
        condition: mapped.condition,
        iconType: mapped.iconType,
      };
    });
  } catch {
    return [
      {
        id: "cairo",
        name: "القاهرة",
        temp: 20,
        minTemp: 13,
        maxTemp: 23,
        humidity: 48,
        windSpeed: 14,
        condition: "غائم جزئياً",
        iconType: "cloud-sun",
      },
      {
        id: "alex",
        name: "الإسكندرية",
        temp: 19,
        minTemp: 14,
        maxTemp: 21,
        humidity: 64,
        windSpeed: 18,
        condition: "معتدل",
        iconType: "cloud-sun",
      },
      {
        id: "aswan",
        name: "أسوان",
        temp: 24,
        minTemp: 14,
        maxTemp: 27,
        humidity: 30,
        windSpeed: 11,
        condition: "سماء صافية",
        iconType: "sun",
      },
    ];
  }
}

async function fetchDailyWidgetsUncached(): Promise<DailyWidgetsPayload> {
  const [trends, gold, weather] = await Promise.all([
    fetchGoogleTrendsEgypt(),
    fetchEgyptGoldPrices(),
    fetchEgyptWeather(),
  ]);

  return {
    trends,
    gold,
    weather,
    fetchedAt: new Date().toISOString(),
  };
}

export const getDailyWidgetsData = unstable_cache(
  fetchDailyWidgetsUncached,
  ["daily-widgets-v1"],
  {
    revalidate: 14400,
    tags: ["live-widgets"],
  }
);
