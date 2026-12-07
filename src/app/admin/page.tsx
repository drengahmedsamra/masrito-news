import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { getCurrentSessionUser } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db";
import { EDITORIAL_INFO } from "@/lib/editorial-config";
import {
  listAdminArticles,
  listEditorialUsers,
} from "@/lib/editorial-store";
import { listAdminMediaAlbums } from "@/lib/media-store";
import { getPushSubscriberCount } from "@/lib/push-service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `لوحة التحكم | ${EDITORIAL_INFO.siteName}`,
  robots: { index: false, follow: false },
};

async function DashboardGate() {
  await connection();
  if (!isDatabaseConfigured()) {
    redirect("/admin/login");
  }

  const user = await getCurrentSessionUser();
  if (!user) {
    redirect("/admin/login");
  }

  const [articles, users, pushCount, albums] = await Promise.all([
    listAdminArticles(user.role === "admin" ? undefined : user.id),
    user.role === "admin" ? listEditorialUsers() : Promise.resolve([]),
    getPushSubscriberCount(),
    listAdminMediaAlbums(user.role === "admin" ? undefined : user.id),
  ]);

  return (
    <AdminDashboardClient
      currentUser={user}
      initialArticles={articles}
      initialUsers={users}
      initialPushCount={pushCount}
      initialAlbums={albums}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 space-y-6">
          <div className="h-32 rounded-3xl bg-[#E4E7EC] animate-pulse" />
          <div className="h-96 rounded-3xl bg-[#E4E7EC] animate-pulse" />
        </div>
      }
    >
      <DashboardGate />
    </Suspense>
  );
}
