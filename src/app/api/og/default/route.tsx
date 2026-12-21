import { renderBrandedOgJpeg } from "@/lib/og-helper";

export async function GET() {
  return renderBrandedOgJpeg(null);
}
