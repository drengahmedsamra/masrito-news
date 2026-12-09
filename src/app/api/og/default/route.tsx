import { renderBrandedOgResponse } from "@/lib/og-helper";

export const dynamic = "force-dynamic";

export async function GET() {
  return renderBrandedOgResponse({
    photoDataUri: null,
    showCornerLogo: false,
  });
}
