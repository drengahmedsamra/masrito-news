import { NextResponse } from "next/server";
import { connection } from "next/server";
import { getOrCreateVapidKeys } from "@/lib/push-service";

export const dynamic = "force-dynamic";

export async function GET() {
  await connection();
  try {
    const keys = await getOrCreateVapidKeys();
    if (!keys) {
      return NextResponse.json({ enabled: false, publicKey: null });
    }
    return NextResponse.json({ enabled: true, publicKey: keys.publicKey });
  } catch {
    return NextResponse.json({ enabled: false, publicKey: null });
  }
}
