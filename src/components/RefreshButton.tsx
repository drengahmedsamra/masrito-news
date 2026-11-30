"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

export function RefreshButton({ compact = false }: { compact?: boolean }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleRefresh = async () => {
    if (loading) return;
    setLoading(true);
    try {
      await fetch("/api/refresh", { method: "POST" });
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleRefresh}
      disabled={loading}
      title="تحديث الأخبار تلقائياً من المصادر"
      className={`inline-flex items-center gap-1.5 rounded-full font-bold transition-colors cursor-pointer disabled:opacity-60 ${
        compact
          ? "border border-[#E4E7EC] bg-white px-3 py-2 text-xs text-[#111827] hover:border-[#D90404] hover:text-[#D90404]"
          : "bg-[#D90404] px-4 py-2 text-xs text-white hover:bg-[#A60303]"
      }`}
    >
      <RefreshCw
        className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
        aria-hidden="true"
      />
      <span>{loading ? "جاري الاستيراد..." : "تحديث الأخبار"}</span>
    </button>
  );
}
