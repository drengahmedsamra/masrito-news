import { NextResponse } from "next/server";
import { BASE_VIEW_OFFSET } from "@/lib/views-store";

// Deprecated live DB batch lookup: article view counts are already embedded in
// cached SSR payloads. Keep endpoint returning a fast no-DB response for any
// older cached browser tabs.
export async function POST() {
  return NextResponse.json(
    { counts: {}, offset: BASE_VIEW_OFFSET },
    {
      headers: {
        "Cache-Control": "public, max-age=3600",
      },
    }
  );
}
