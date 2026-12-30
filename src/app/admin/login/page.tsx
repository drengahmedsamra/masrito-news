import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { AdminLoginClient } from "@/components/admin/AdminLoginClient";
import { getCurrentSessionUser } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db";
import { EDITORIAL_INFO } from "@/lib/editorial-config";
import { getCachedUserCount } from "@/lib/editorial-store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `دخول لوحة التحرير | ${EDITORIAL_INFO.siteName}`,
  robots: { index: false, follow: false },
};

async function LoginGate() {
  await connection();
  const dbConfigured = isDatabaseConfigured();
  if (!dbConfigured) {
    return <AdminLoginClient dbConfigured={false} needsBootstrap={false} />;
  }

  const user = await getCurrentSessionUser();
  if (user) {
    redirect("/admin");
  }

  const userCount = await getCachedUserCount();
  return (
    <AdminLoginClient dbConfigured={true} needsBootstrap={userCount === 0} />
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-12">
          <div className="h-80 rounded-3xl bg-[#E4E7EC] animate-pulse" />
        </div>
      }
    >
      <LoginGate />
    </Suspense>
  );
}
