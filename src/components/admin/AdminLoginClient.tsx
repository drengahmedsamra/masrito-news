"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Mail, ShieldCheck, User, Database } from "lucide-react";

interface AdminLoginClientProps {
  dbConfigured: boolean;
  needsBootstrap: boolean;
}

export function AdminLoginClient({
  dbConfigured,
  needsBootstrap,
}: AdminLoginClientProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!dbConfigured) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="rounded-3xl border border-[#E4E7EC] bg-white p-7 sm:p-9 shadow-sm space-y-5">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D90404]/10 text-[#D90404]">
            <Database className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-black text-[#0B111A]">
            تفعيل قاعدة بيانات لوحة التحكم (Neon Postgres)
          </h1>
          <p className="text-sm leading-relaxed text-[#525D6D]">
            لوحة التحكم جاهزة بالكامل، وتحتاج فقط إلى ربط قاعدة بيانات{" "}
            <strong>Neon Postgres</strong> المجانية من داخل لوحة تحكم Vercel
            لكي تُحفظ الأخبار وحسابات المحررين بشكل دائم:
          </p>
          <ol className="list-decimal list-inside space-y-2.5 text-sm text-[#111827] bg-[#F6F7F9] p-5 rounded-2xl border border-[#E4E7EC]">
            <li>افتح مشروعك في لوحة تحكم <strong>Vercel</strong>.</li>
            <li>
              ادخل إلى تبويب <strong>Storage</strong> ثم اضغط{" "}
              <strong>Create Database</strong>.
            </li>
            <li>
              اختر <strong>Neon (Serverless Postgres)</strong> المجانية وأنشئ
              القاعدة واربطها بالمشروع (ستُضاف قيمة{" "}
              <code dir="ltr" className="bg-white px-1.5 py-0.5 rounded border">
                DATABASE_URL
              </code>{" "}
              تلقائياً).
            </li>
            <li>
              اعمل <strong>Redeploy</strong> لآخر نسخة، ثم افتح هذه الصفحة
              لإنشاء حساب المدير العام الأول مباشرة.
            </li>
          </ol>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = needsBootstrap
        ? "/api/admin/bootstrap"
        : "/api/admin/login";
      const payload = needsBootstrap
        ? { name, email, password }
        : { email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "تعذر إتمام العملية");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("حدث خطأ في الاتصال بالخادم");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-3xl border border-[#E4E7EC] bg-white overflow-hidden shadow-md">
        <div className="bg-[#0B111A] px-6 py-6 text-white border-b-4 border-[#D90404] space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-black text-[#ff7070]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>بوابة التحرير والإدارة — مصريتو نيوز</span>
          </div>
          <h1 className="text-2xl font-black">
            {needsBootstrap
              ? "إنشاء حساب المدير العام الأول"
              : "تسجيل دخول المحررين"}
          </h1>
          <p className="text-xs text-white/70">
            {needsBootstrap
              ? "أدخل بيانات حسابك الإداري الأول لبدء نشر الأخبار وإضافة المحررين."
              : "سجل الدخول لنشر الأخبار ومتابعة المقالات."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-xl bg-[#D90404]/10 border border-[#D90404]/30 px-4 py-3 text-xs font-bold text-[#A60303]"
            >
              {error}
            </div>
          )}

          {needsBootstrap && (
            <div className="space-y-1.5">
              <label className="block text-xs font-extrabold text-[#111827]">
                الاسم الكامل
              </label>
              <div className="relative">
                <User
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#525D6D]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="مثال: مصطفى المنشاوي"
                  className="w-full rounded-xl border border-[#E4E7EC] bg-[#F6F7F9] pr-10 pl-3 py-2.5 text-sm font-bold focus:border-[#D90404] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-extrabold text-[#111827]">
              البريد الإلكتروني
            </label>
            <div className="relative">
              <Mail
                className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#525D6D]"
                aria-hidden="true"
              />
              <input
                type="email"
                required
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="editor@masrito.com"
                className="w-full rounded-xl border border-[#E4E7EC] bg-[#F6F7F9] pr-10 pl-3 py-2.5 text-sm font-bold text-left focus:border-[#D90404] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-extrabold text-[#111827]">
              كلمة المرور
            </label>
            <div className="relative">
              <Lock
                className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#525D6D]"
                aria-hidden="true"
              />
              <input
                type="password"
                required
                minLength={needsBootstrap ? 8 : 6}
                dir="ltr"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#E4E7EC] bg-[#F6F7F9] pr-10 pl-3 py-2.5 text-sm font-bold text-left focus:border-[#D90404] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#D90404] py-3 text-sm font-black text-white hover:bg-[#A60303] transition-colors cursor-pointer disabled:opacity-60"
          >
            {loading
              ? "جاري المعالجة..."
              : needsBootstrap
                ? "إنشاء حساب المدير العام والدخول"
                : "تسجيل الدخول"}
          </button>
        </form>
      </div>
    </div>
  );
}
