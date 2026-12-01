import type { MetadataRoute } from "next";
import { EDITORIAL_INFO } from "@/lib/editorial-config";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${EDITORIAL_INFO.siteName} | بوابة إخبارية مصرية شاملة`,
    short_name: EDITORIAL_INFO.siteName,
    description: EDITORIAL_INFO.description,
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    dir: "rtl",
    lang: "ar",
    background_color: "#0B111A",
    theme_color: "#D90404",
    categories: ["news", "magazines"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
