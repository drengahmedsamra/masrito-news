import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import { isSafeExternalUrl } from "./article-enricher";

let cachedLogoDataUri: string | null = null;

export function getMasritoLogoDataUri(): string | null {
  if (cachedLogoDataUri) return cachedLogoDataUri;
  try {
    const filePath = path.join(process.cwd(), "public/images/masrito-logo.jpg");
    const bytes = fs.readFileSync(filePath);
    cachedLogoDataUri = `data:image/jpeg;base64,${bytes.toString("base64")}`;
    return cachedLogoDataUri;
  } catch {
    return null;
  }
}

const SATORI_MIME_RE = /^image\/(jpeg|jpg|png|gif)/i;

export async function resolvePhotoDataUri(
  imageUrl: string | null | undefined
): Promise<string | null> {
  if (!imageUrl) return null;
  const trimmed = imageUrl.trim();
  if (trimmed.startsWith("data:image/")) {
    return /^data:image\/(jpeg|jpg|png|gif);base64,/i.test(trimmed)
      ? trimmed
      : null;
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

    const ct = (res.headers.get("content-type") ?? "").split(";")[0].trim();
    if (!SATORI_MIME_RE.test(ct)) return null;

    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.byteLength === 0 || buf.byteLength > 4_000_000) return null;
    return `data:${ct.toLowerCase()};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

export function renderBrandedOgResponse({
  photoDataUri,
  showCornerLogo = true,
}: {
  photoDataUri: string | null;
  showCornerLogo?: boolean;
}): ImageResponse {
  const logoUri = getMasritoLogoDataUri();

  if (!photoDataUri) {
    return new ImageResponse(
      (
        <div
          style={{
            width: "1200px",
            height: "630px",
            display: "flex",
            position: "relative",
            backgroundColor: "#0B111A",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "1200px",
              height: "10px",
              backgroundColor: "#D90404",
            }}
          />
          {logoUri && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#FFFFFF",
                padding: "36px 56px",
                borderRadius: "28px",
                boxShadow: "0 20px 50px rgba(0,0,0,0.45)",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={logoUri}
                alt=""
                style={{
                  width: "620px",
                  height: "208px",
                  objectFit: "contain",
                }}
              />
            </div>
          )}
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              width: "1200px",
              height: "10px",
              backgroundColor: "#D90404",
            }}
          />
        </div>
      ),
      {
        width: 1200,
        height: 630,
        headers: {
          "Cache-Control":
            "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
        },
      }
    );
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          position: "relative",
          backgroundColor: "#0B111A",
        }}
      >
        {/* Full-bleed photo starting strictly at top-left (0, 0) */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photoDataUri}
          alt=""
          style={{
            width: "1200px",
            height: "630px",
            objectFit: "cover",
          }}
        />

        {/* Subtle dark bottom vignette */}
        <div
          style={{
            position: "absolute",
            left: 0,
            bottom: 0,
            width: "1200px",
            height: "180px",
            background:
              "linear-gradient(to top, rgba(11,17,26,0.72) 0%, rgba(11,17,26,0) 100%)",
          }}
        />

        {/* Top & bottom brand accent bars */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "1200px",
            height: "10px",
            backgroundColor: "#D90404",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            width: "1200px",
            height: "10px",
            backgroundColor: "#D90404",
          }}
        />

        {/* Corner Masrito logo badge */}
        {showCornerLogo && logoUri && (
          <div
            style={{
              position: "absolute",
              bottom: "28px",
              right: "28px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "rgba(255,255,255,0.95)",
              padding: "10px 18px",
              borderRadius: "16px",
              border: "2px solid rgba(217,4,4,0.35)",
              boxShadow: "0 10px 28px rgba(0,0,0,0.4)",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logoUri}
              alt=""
              style={{
                width: "196px",
                height: "66px",
                objectFit: "contain",
              }}
            />
          </div>
        )}
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: {
        "Cache-Control":
          "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
      },
    }
  );
}
