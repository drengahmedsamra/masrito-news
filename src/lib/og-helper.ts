import fs from "node:fs";
import path from "node:path";
import sharp, { type OverlayOptions } from "sharp";
import { isSafeExternalUrl } from "./article-enricher";

const WIDTH = 1200;
const HEIGHT = 630;

// Long CDN lifetime on purpose: every cache miss is billed as Fast Origin Transfer.
const OG_CACHE_CONTROL =
  "public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000";

let cachedLogo: Buffer | null = null;

function getLogoBuffer(): Buffer | null {
  if (cachedLogo) return cachedLogo;
  try {
    cachedLogo = fs.readFileSync(
      path.join(process.cwd(), "public/images/masrito-logo.jpg")
    );
    return cachedLogo;
  } catch {
    return null;
  }
}

const DATA_URI_RE = /^data:image\/[a-z0-9.+-]+;base64,(.+)$/i;

/** Returns raw image bytes (any format sharp can read) for a data URI or http(s) URL. */
export async function resolvePhotoBuffer(
  imageUrl: string | null | undefined
): Promise<Buffer | null> {
  if (!imageUrl) return null;
  const trimmed = imageUrl.trim();

  const dataMatch = trimmed.match(DATA_URI_RE);
  if (dataMatch) {
    try {
      return Buffer.from(dataMatch[1], "base64");
    } catch {
      return null;
    }
  }

  if (!isSafeExternalUrl(trimmed)) return null;

  try {
    const res = await fetch(trimmed, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) return null;
    const ct = (res.headers.get("content-type") ?? "").toLowerCase();
    if (!ct.startsWith("image/")) return null;

    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.byteLength === 0 || buf.byteLength > 8_000_000) return null;
    return buf;
  } catch {
    return null;
  }
}

function redBarsSvg(): Buffer {
  return Buffer.from(
    `<svg width="${WIDTH}" height="${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="${WIDTH}" height="10" fill="#D90404"/>
      <rect x="0" y="${HEIGHT - 10}" width="${WIDTH}" height="10" fill="#D90404"/>
    </svg>`
  );
}

function bottomShadeSvg(): Buffer {
  return Buffer.from(
    `<svg width="${WIDTH}" height="${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#0B111A" stop-opacity="0"/>
          <stop offset="1" stop-color="#0B111A" stop-opacity="0.72"/>
        </linearGradient>
      </defs>
      <rect x="0" y="${HEIGHT - 180}" width="${WIDTH}" height="180" fill="url(#g)"/>
    </svg>`
  );
}

function roundedCardSvg(
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  opacity: number,
  stroke: string
): Buffer {
  return Buffer.from(
    `<svg width="${WIDTH}" height="${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" ry="${radius}"
            fill="#FFFFFF" fill-opacity="${opacity}" stroke="${stroke}" stroke-width="2"/>
    </svg>`
  );
}

async function composeJpeg(photo: Buffer | null): Promise<Buffer> {
  const logo = getLogoBuffer();

  if (photo) {
    const base = sharp(photo, { failOn: "none" })
      .rotate()
      .resize(WIDTH, HEIGHT, { fit: "cover" })
      .flatten({ background: "#0B111A" });

    const layers: OverlayOptions[] = [
      { input: bottomShadeSvg(), top: 0, left: 0 },
      { input: redBarsSvg(), top: 0, left: 0 },
    ];

    if (logo) {
      const badgeW = 232;
      const badgeH = 86;
      const badgeX = WIDTH - 28 - badgeW;
      const badgeY = HEIGHT - 28 - badgeH;
      layers.push({
        input: roundedCardSvg(
          badgeX,
          badgeY,
          badgeW,
          badgeH,
          16,
          0.95,
          "rgba(217,4,4,0.35)"
        ),
        top: 0,
        left: 0,
      });
      layers.push({
        input: await sharp(logo)
          .resize(196, 66, { fit: "contain", background: "#FFFFFF" })
          .png()
          .toBuffer(),
        top: badgeY + 10,
        left: badgeX + 18,
      });
    }

    return base
      .composite(layers)
      .jpeg({ quality: 78, mozjpeg: true, progressive: true })
      .toBuffer();
  }

  // No photo: brand card on dark background
  const layers: OverlayOptions[] = [
    { input: redBarsSvg(), top: 0, left: 0 },
  ];
  if (logo) {
    const cardW = 732;
    const cardH = 280;
    const cardX = Math.round((WIDTH - cardW) / 2);
    const cardY = Math.round((HEIGHT - cardH) / 2);
    layers.unshift({
      input: roundedCardSvg(cardX, cardY, cardW, cardH, 28, 1, "rgba(0,0,0,0)"),
      top: 0,
      left: 0,
    });
    layers.splice(1, 0, {
      input: await sharp(logo)
        .resize(620, 208, { fit: "contain", background: "#FFFFFF" })
        .png()
        .toBuffer(),
      top: cardY + 36,
      left: cardX + 56,
    });
  }

  return sharp({
    create: {
      width: WIDTH,
      height: HEIGHT,
      channels: 3,
      background: "#0B111A",
    },
  })
    .composite(layers)
    .jpeg({ quality: 82, mozjpeg: true, progressive: true })
    .toBuffer();
}

/**
 * Branded 1200x630 social card, served as a compact JPEG (~100-200KB)
 * instead of a ~1.2MB PNG to keep Vercel Fast Origin Transfer low.
 */
export async function renderBrandedOgJpeg(
  photo: Buffer | null
): Promise<Response> {
  let jpeg: Buffer;
  try {
    jpeg = await composeJpeg(photo);
  } catch {
    // Corrupt / unsupported source image: fall back to the plain brand card
    jpeg = await composeJpeg(null);
  }

  return new Response(new Uint8Array(jpeg), {
    status: 200,
    headers: {
      "Content-Type": "image/jpeg",
      "Content-Length": String(jpeg.byteLength),
      "Cache-Control": OG_CACHE_CONTROL,
      "CDN-Cache-Control":
        "public, s-maxage=604800, stale-while-revalidate=2592000",
      "Netlify-CDN-Cache-Control":
        "public, durable, s-maxage=604800, stale-while-revalidate=2592000",
    },
  });
}
