"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  Edit3,
  ExternalLink,
  Eye,
  FileText,
  ImagePlus,
  Images,
  LogOut,
  PlusCircle,
  RefreshCw,
  Send,
  Shield,
  Trash2,
  UserPlus,
  Users,
  Video,
} from "lucide-react";
import type { SessionUser } from "@/lib/auth";
import { CATEGORIES, CATEGORY_MAP, type CategorySlug } from "@/lib/categories";
import { compressAndWatermarkImage } from "@/lib/client-watermark";
import type {
  EditorialArticleRecord,
  EditorialUserRecord,
} from "@/lib/editorial-store";
import type { MediaAlbumRecord } from "@/lib/media-store";
import { getYouTubeEmbedUrl } from "@/lib/youtube";
import { AdminMediaManager } from "./AdminMediaManager";

interface AdminDashboardClientProps {
  currentUser: SessionUser;
  initialArticles: EditorialArticleRecord[];
  initialUsers: EditorialUserRecord[];
  initialPushCount: number;
  initialAlbums: MediaAlbumRecord[];
}

type TabKey = "compose" | "articles" | "media" | "push" | "users";

export function AdminDashboardClient({
  currentUser,
  initialArticles,
  initialUsers,
  initialPushCount,
  initialAlbums,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const isAdmin = currentUser.role === "admin";

  const [tab, setTab] = useState<TabKey>("compose");
  const [articles, setArticles] =
    useState<EditorialArticleRecord[]>(initialArticles);
  const [albumsCount, setAlbumsCount] = useState<number>(initialAlbums.length);
  const [users, setUsers] = useState<EditorialUserRecord[]>(initialUsers);
  const [pushCount] = useState<number>(initialPushCount);
  const [refreshingNews, setRefreshingNews] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  // Article compose / edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<CategorySlug>("politics");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [watermarkImage, setWatermarkImage] = useState(true);
  const [videoUrl, setVideoUrl] = useState("");
  const [isBreaking, setIsBreaking] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const [sendPush, setSendPush] = useState(false);
  const [status, setStatus] = useState<"published" | "draft">("published");
  const [savingArticle, setSavingArticle] = useState(false);

  // Custom push notification state
  const [pushTitle, setPushTitle] = useState("عاجل | مصريتو نيوز");
  const [pushBody, setPushBody] = useState("");
  const [pushUrl, setPushUrl] = useState("/");
  const [sendingPush, setSendingPush] = useState(false);

  // New editor state
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState<"editor" | "admin">("editor");
  const [savingUser, setSavingUser] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setCategory("politics");
    setSummary("");
    setContent("");
    setImageUrl("");
    setVideoUrl("");
    setIsBreaking(false);
    setIsFeatured(false);
    setSendPush(false);
    setStatus("published");
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressAndWatermarkImage(file, {
        maxWidth: 1200,
        quality: 0.82,
        addLogo: watermarkImage,
      });
      setImageUrl(compressed);
      setFeedback({
        type: "ok",
        text: watermarkImage
          ? "تم تجهيز الصورة ووضع شعار مصريتو عليها بنجاح"
          : "تم تجهيز الصورة بنجاح",
      });
    } catch {
      setFeedback({ type: "err", text: "تعذر قراءة ملف الصورة" });
    } finally {
      e.target.value = "";
    }
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingArticle(true);
    setFeedback(null);
    try {
      const endpoint = editingId
        ? `/api/admin/articles/${editingId}`
        : "/api/admin/articles";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          summary,
          content,
          category,
          imageUrl: imageUrl || null,
          videoUrl: videoUrl.trim() || null,
          isBreaking,
          isFeatured,
          sendPush: !editingId && sendPush,
          status,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        article?: EditorialArticleRecord;
        pushResult?: { sent: number; failed: number };
      };
      if (!res.ok || !data.article) {
        setFeedback({ type: "err", text: data.error || "تعذر حفظ الخبر" });
        return;
      }

      if (editingId) {
        setArticles((prev) =>
          prev.map((a) => {
            if (a.id === editingId) return data.article!;
            return data.article!.isFeatured
              ? { ...a, isFeatured: false, pinnedAt: null }
              : a;
          })
        );
        setFeedback({ type: "ok", text: "تم تحديث الخبر ونشره بنجاح" });
      } else {
        setArticles((prev) => [
          data.article!,
          ...(data.article!.isFeatured
            ? prev.map((a) => ({ ...a, isFeatured: false, pinnedAt: null }))
            : prev),
        ]);
        const pushNote = data.pushResult
          ? ` • تم إرسال إشعار لـ ${data.pushResult.sent} مشترك`
          : "";
        setFeedback({
          type: "ok",
          text: `تم نشر الخبر في مصريتو نيوز بنجاح${pushNote}`,
        });
      }
      resetForm();
      router.refresh();
    } catch {
      setFeedback({ type: "err", text: "حدث خطأ أثناء الاتصال بالخادم" });
    } finally {
      setSavingArticle(false);
    }
  };

  const startEditArticle = (article: EditorialArticleRecord) => {
    setEditingId(article.id);
    setTitle(article.title);
    setCategory(article.category);
    setSummary(article.summary);
    setContent(article.content);
    setImageUrl(article.imageUrl ?? "");
    setVideoUrl(article.videoUrl ?? "");
    setIsBreaking(article.isBreaking);
    setIsFeatured(article.isFeatured);
    setStatus(article.status);
    setTab("compose");
    setFeedback(null);
  };

  const handleToggleFeatured = async (art: EditorialArticleRecord) => {
    const res = await fetch(`/api/admin/articles/${art.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isFeatured: !art.isFeatured }),
    });
    const data = (await res.json()) as {
      error?: string;
      article?: EditorialArticleRecord;
    };
    if (res.ok && data.article) {
      setArticles((prev) =>
        prev.map((a) => {
          if (a.id === art.id) return data.article!;
          return data.article!.isFeatured
            ? { ...a, isFeatured: false, pinnedAt: null }
            : a;
        })
      );
      setFeedback({
        type: "ok",
        text: data.article.isFeatured
          ? "تم تثبيت الخبر كخبر رئيسي بشكل دائم"
          : "تم إلغاء تثبيت الخبر بنجاح",
      });
      router.refresh();
    }
  };

  const handleDeleteArticle = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا الخبر نهائياً؟")) return;
    const res = await fetch(`/api/admin/articles/${id}`, { method: "DELETE" });
    if (res.ok) {
      setArticles((prev) => prev.filter((a) => a.id !== id));
      setFeedback({ type: "ok", text: "تم حذف الخبر" });
      router.refresh();
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingUser(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName,
          email: newEmail,
          password: newPassword,
          role: newRole,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        user?: EditorialUserRecord;
      };
      if (!res.ok || !data.user) {
        setFeedback({ type: "err", text: data.error || "تعذر إضافة المحرر" });
        return;
      }
      setUsers((prev) => [...prev, data.user!]);
      setNewName("");
      setNewEmail("");
      setNewPassword("");
      setNewRole("editor");
      setFeedback({
        type: "ok",
        text: `تم إنشاء حساب ${data.user.name} ومنحه الصلاحية بنجاح`,
      });
    } finally {
      setSavingUser(false);
    }
  };

  const handleToggleUserActive = async (u: EditorialUserRecord) => {
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !u.isActive }),
    });
    const data = (await res.json()) as {
      error?: string;
      user?: EditorialUserRecord;
    };
    if (!res.ok || !data.user) {
      setFeedback({ type: "err", text: data.error || "تعذر تحديث الحالة" });
      return;
    }
    setUsers((prev) => prev.map((x) => (x.id === u.id ? data.user! : x)));
  };

  const handleToggleUserRole = async (u: EditorialUserRecord) => {
    const nextRole = u.role === "admin" ? "editor" : "admin";
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: nextRole }),
    });
    const data = (await res.json()) as {
      error?: string;
      user?: EditorialUserRecord;
    };
    if (!res.ok || !data.user) {
      setFeedback({ type: "err", text: data.error || "تعذر تغيير الصلاحية" });
      return;
    }
    setUsers((prev) => prev.map((x) => (x.id === u.id ? data.user! : x)));
  };

  const handleDeleteUser = async (u: EditorialUserRecord) => {
    if (!confirm(`هل تريد حذف حساب ${u.name} نهائياً؟`)) return;
    const res = await fetch(`/api/admin/users/${u.id}`, { method: "DELETE" });
    if (res.ok) {
      setUsers((prev) => prev.filter((x) => x.id !== u.id));
    }
  };

  const handleRefreshNews = async () => {
    if (refreshingNews) return;
    setRefreshingNews(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/refresh", { method: "POST" });
      const data = (await res.json()) as {
        ok?: boolean;
        totalFetched?: number;
        activeSources?: number;
      };
      if (!res.ok || !data.ok) {
        setFeedback({
          type: "err",
          text: "تعذر جلب الأخبار الجديدة حالياً، حاول مرة أخرى",
        });
        return;
      }
      setFeedback({
        type: "ok",
        text: `تم جلب أحدث الأخبار من المصادر بنجاح (${data.totalFetched ?? 0} خبر من ${data.activeSources ?? 0} مصدر نشط • التحديث التلقائي كل 4 ساعات)`,
      });
      router.refresh();
    } catch {
      setFeedback({
        type: "err",
        text: "حدث خطأ أثناء الاتصال بالخادم لجلب الأخبار",
      });
    } finally {
      setRefreshingNews(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      {/* Admin Header Card */}
      <div className="rounded-3xl bg-[#0B111A] text-white p-5 sm:p-7 border-b-4 border-[#D90404] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#D90404] px-3 py-0.5 text-xs font-black">
              <Shield className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isAdmin ? "مدير عام (كل الصلاحيات)" : "محرر أخبار"}</span>
            </span>
            <span className="text-xs text-white/65" dir="ltr">
              {currentUser.email}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black">
            لوحة تحكم مصريتو نيوز — مرحباً {currentUser.name}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleRefreshNews}
            disabled={refreshingNews}
            title="جلب أحدث الأخبار من المصادر يدوياً (التحديث التلقائي كل 4 ساعات)"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-xs font-black text-white hover:bg-white hover:text-[#0B111A] transition-colors cursor-pointer disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${refreshingNews ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            <span>
              {refreshingNews ? "جاري جلب الأخبار..." : "جلب الأخبار الجديدة"}
            </span>
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span>عرض الموقع</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#D90404] px-4 py-2 text-xs font-black text-white hover:bg-[#A60303] cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>خروج</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setTab("compose")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-black transition-colors cursor-pointer ${
            tab === "compose"
              ? "bg-[#D90404] text-white"
              : "bg-white border border-[#E4E7EC] text-[#111827] hover:border-[#D90404]"
          }`}
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          <span>{editingId ? "تعديل الخبر" : "نشر خبر جديد"}</span>
        </button>

        <button
          type="button"
          onClick={() => setTab("articles")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-black transition-colors cursor-pointer ${
            tab === "articles"
              ? "bg-[#0B111A] text-white"
              : "bg-white border border-[#E4E7EC] text-[#111827] hover:border-[#0B111A]"
          }`}
        >
          <FileText className="h-4 w-4" aria-hidden="true" />
          <span>الأخبار المنشورة ({articles.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setTab("media")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-black transition-colors cursor-pointer ${
            tab === "media"
              ? "bg-[#0B111A] text-white"
              : "bg-white border border-[#E4E7EC] text-[#111827] hover:border-[#0B111A]"
          }`}
        >
          <Images className="h-4 w-4 text-[#D90404]" aria-hidden="true" />
          <span>مكتبة الصور والفيديو ({albumsCount})</span>
        </button>

        <button
          type="button"
          onClick={() => setTab("push")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-black transition-colors cursor-pointer ${
            tab === "push"
              ? "bg-[#0B111A] text-white"
              : "bg-white border border-[#E4E7EC] text-[#111827] hover:border-[#0B111A]"
          }`}
        >
          <Bell className="h-4 w-4 text-[#D90404]" aria-hidden="true" />
          <span>إشعارات التطبيق ({pushCount})</span>
        </button>

        {isAdmin && (
          <button
            type="button"
            onClick={() => setTab("users")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-black transition-colors cursor-pointer ${
              tab === "users"
                ? "bg-[#0B111A] text-white"
                : "bg-white border border-[#E4E7EC] text-[#111827] hover:border-[#0B111A]"
            }`}
          >
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>المحررون والصلاحيات ({users.length})</span>
          </button>
        )}
      </div>

      {feedback && (
        <div
          role="status"
          className={`rounded-2xl px-4 py-3 text-sm font-bold border ${
            feedback.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-[#D90404]/10 border-[#D90404]/30 text-[#A60303]"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* TAB 1: COMPOSE / EDIT ARTICLE */}
      {tab === "compose" && (
        <form
          onSubmit={handleSaveArticle}
          className="rounded-3xl border border-[#E4E7EC] bg-white p-5 sm:p-8 shadow-sm space-y-5"
        >
          <div className="flex items-center justify-between border-b border-[#E4E7EC] pb-3">
            <h2 className="text-lg font-black text-[#0B111A]">
              {editingId ? "تعديل الخبر المحدد" : "إعداد ونشر خبر جديد"}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-bold text-[#D90404] hover:underline cursor-pointer"
              >
                إلغاء التعديل وبدء خبر جديد
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
            <div className="md:col-span-8 space-y-1.5">
              <label className="block text-xs font-extrabold text-[#111827]">
                عنوان الخبر *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="اكتب عنواناً صحفياً واضحاً وجذاباً..."
                className="w-full rounded-xl border border-[#E4E7EC] bg-[#F6F7F9] px-4 py-3 text-sm font-bold focus:border-[#D90404] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="md:col-span-4 space-y-1.5">
              <label className="block text-xs font-extrabold text-[#111827]">
                القسم الإخباري *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CategorySlug)}
                className="w-full rounded-xl border border-[#E4E7EC] bg-[#F6F7F9] px-4 py-3 text-sm font-bold focus:border-[#D90404] focus:bg-white focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-extrabold text-[#111827]">
              ملخص الخبر (اختياري — يُنشأ تلقائياً من النص إن تُرك فارغاً)
            </label>
            <input
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="مقدمة موجزة تظهر في البطاقات والصفحة الرئيسية..."
              className="w-full rounded-xl border border-[#E4E7EC] bg-[#F6F7F9] px-4 py-2.5 text-sm font-medium focus:border-[#D90404] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-extrabold text-[#111827]">
              نص الخبر الكامل *
            </label>
            <textarea
              required
              rows={8}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="اكتب تفاصيل الخبر الكاملة (افصل بين الفقرات بسطر جديد)..."
              className="w-full rounded-xl border border-[#E4E7EC] bg-[#F6F7F9] px-4 py-3 text-sm leading-relaxed focus:border-[#D90404] focus:bg-white focus:outline-none"
            />
          </div>

          {/* Image Upload or URL */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12 items-end">
            <div className="md:col-span-7 space-y-1.5">
              <label className="block text-xs font-extrabold text-[#111827]">
                رابط صورة الخبر (أو ارفع صورة من جهازك)
              </label>
              <input
                type="text"
                dir="ltr"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-xl border border-[#E4E7EC] bg-[#F6F7F9] px-4 py-2.5 text-xs font-bold text-left focus:border-[#D90404] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="md:col-span-5 flex items-center gap-3">
              <label className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-dashed border-[#D90404] bg-[#D90404]/5 px-4 py-2.5 text-xs font-black text-[#D90404] hover:bg-[#D90404]/10 cursor-pointer">
                <ImagePlus className="h-4 w-4" aria-hidden="true" />
                <span>رفع صورة من الجهاز</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
              {imageUrl && (
                <button
                  type="button"
                  onClick={() => setImageUrl("")}
                  className="rounded-xl border border-[#E4E7EC] px-3 py-2.5 text-xs font-bold text-[#525D6D] hover:text-[#D90404] cursor-pointer"
                >
                  حذف الصورة
                </button>
              )}
            </div>
          </div>

          {imageUrl && (
            <div className="space-y-2">
              <div className="relative rounded-2xl overflow-hidden border border-[#E4E7EC] max-w-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imageUrl}
                  alt="معاينة صورة الخبر"
                  className="w-full h-44 object-cover"
                />
                {watermarkImage && !imageUrl.startsWith("data:image/") && (
                  <span className="pointer-events-none absolute bottom-2.5 right-2.5 inline-flex items-center rounded-lg border border-[#D90404]/40 bg-white/95 px-2 py-1 shadow-md">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/masrito-logo.jpg"
                      alt=""
                      className="h-4 w-auto object-contain"
                    />
                  </span>
                )}
              </div>
            </div>
          )}

          <label className="inline-flex items-center gap-2 text-xs font-extrabold text-[#0B111A] cursor-pointer">
            <input
              type="checkbox"
              checked={watermarkImage}
              onChange={(e) => setWatermarkImage(e.target.checked)}
              className="h-4 w-4 accent-[#D90404]"
            />
            <span>إضافة شعار مصريتو نيوز تلقائياً على الصورة عند الرفع والعرض</span>
          </label>

          {/* YouTube Video URL */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-end gap-3">
              <div className="flex-1 space-y-1.5">
                <label className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#111827]">
                  <Video className="h-3.5 w-3.5 text-[#D90404]" aria-hidden="true" />
                  <span>رابط فيديو يوتيوب (اختياري — يظهر كفيديو داخل الخبر)</span>
                </label>
                <input
                  type="url"
                  dir="ltr"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=... أو https://youtu.be/..."
                  className="w-full rounded-xl border border-[#E4E7EC] bg-[#F6F7F9] px-4 py-2.5 text-xs font-bold text-left focus:border-[#D90404] focus:bg-white focus:outline-none"
                />
              </div>
              {videoUrl && (
                <button
                  type="button"
                  onClick={() => setVideoUrl("")}
                  className="rounded-xl border border-[#E4E7EC] px-3 py-2.5 text-xs font-bold text-[#525D6D] hover:text-[#D90404] cursor-pointer shrink-0"
                >
                  حذف الفيديو
                </button>
              )}
            </div>

            {videoUrl.trim() && (() => {
              const previewEmbed = getYouTubeEmbedUrl(videoUrl);
              return previewEmbed ? (
                <div className="aspect-video max-w-md overflow-hidden rounded-2xl border border-[#E4E7EC] bg-black">
                  <iframe
                    src={previewEmbed}
                    title="معاينة فيديو يوتيوب"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full border-0"
                  />
                </div>
              ) : (
                <p className="text-xs font-bold text-[#D90404]">
                  رابط يوتيوب غير صحيح — يرجى لصق رابط فيديو من YouTube أو youtu.be
                </p>
              );
            })()}
          </div>

          {/* Options Row */}
          <div className="flex flex-wrap items-center gap-5 rounded-2xl bg-[#F6F7F9] p-4 border border-[#E4E7EC]">
            <label className="inline-flex items-center gap-2 text-xs font-extrabold text-[#111827] cursor-pointer">
              <input
                type="checkbox"
                checked={isBreaking}
                onChange={(e) => setIsBreaking(e.target.checked)}
                className="h-4 w-4 accent-[#D90404]"
              />
              <span>إظهار في شريط الأخبار العاجلة</span>
            </label>

            {isAdmin && (
              <label className="inline-flex items-center gap-2 text-xs font-extrabold text-[#111827] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="h-4 w-4 accent-[#D90404]"
                />
                <span>تثبيت كخبر رئيسي (Hero)</span>
              </label>
            )}

            {!editingId && (
              <label className="inline-flex items-center gap-2 text-xs font-extrabold text-[#D90404] cursor-pointer">
                <input
                  type="checkbox"
                  checked={sendPush}
                  onChange={(e) => setSendPush(e.target.checked)}
                  className="h-4 w-4 accent-[#D90404]"
                />
                <span>إرسال إشعار فوري للهواتف عند النشر</span>
              </label>
            )}

            <div className="flex items-center gap-2 mr-auto">
              <span className="text-xs font-bold text-[#525D6D]">الحالة:</span>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value === "draft" ? "draft" : "published")
                }
                className="rounded-lg border border-[#E4E7EC] bg-white px-3 py-1.5 text-xs font-bold"
              >
                <option value="published">نشر فوراً</option>
                <option value="draft">حفظ كمسودة</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="submit"
              disabled={savingArticle}
              className="rounded-xl bg-[#D90404] px-8 py-3 text-sm font-black text-white hover:bg-[#A60303] transition-colors cursor-pointer disabled:opacity-60"
            >
              {savingArticle
                ? "جاري الحفظ..."
                : editingId
                  ? "حفظ التعديلات"
                  : status === "draft"
                    ? "حفظ كمسودة"
                    : "نشر الخبر الآن"}
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: MANAGE ARTICLES */}
      {tab === "articles" && (
        <div className="rounded-3xl border border-[#E4E7EC] bg-white overflow-hidden shadow-sm">
          <div className="border-b border-[#E4E7EC] bg-[#F6F7F9] px-5 py-4 flex items-center justify-between">
            <h2 className="text-base font-black text-[#0B111A]">
              {isAdmin ? "جميع الأخبار المنشورة من لوحة التحكم" : "أخبارك المنشورة"}
            </h2>
          </div>

          {articles.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-sm font-bold text-[#525D6D]">
                لم يتم نشر أي أخبار من لوحة التحكم بعد.
              </p>
              <button
                type="button"
                onClick={() => setTab("compose")}
                className="rounded-xl bg-[#D90404] px-5 py-2.5 text-xs font-black text-white cursor-pointer"
              >
                نشر أول خبر الآن
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E4E7EC]">
              {articles.map((art) => (
                <div
                  key={art.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F6F7F9]/70"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                      <span className="rounded bg-[#D90404] px-2 py-0.5 text-white">
                        {CATEGORY_MAP[art.category]?.name ?? art.category}
                      </span>
                      <span
                        className={`rounded px-2 py-0.5 ${
                          art.status === "published"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {art.status === "published" ? "منشور" : "مسودة"}
                      </span>
                      {art.isFeatured && (
                        <span className="rounded bg-[#0B111A] px-2 py-0.5 text-white">
                          خبر رئيسي
                        </span>
                      )}
                      {art.isBreaking && (
                        <span className="rounded bg-[#D90404]/15 px-2 py-0.5 text-[#D90404]">
                          عاجل
                        </span>
                      )}
                      {art.videoUrl && (
                        <span className="inline-flex items-center gap-1 rounded bg-[#D90404]/10 px-2 py-0.5 text-[#D90404]">
                          <Video className="h-3 w-3" aria-hidden="true" />
                          <span>فيديو</span>
                        </span>
                      )}
                      <span className="text-[#525D6D]">كتب {art.authorName}</span>
                      <span className="inline-flex items-center gap-1 rounded bg-[#F0F2F5] px-2 py-0.5 text-[#0B111A] tabular-nums">
                        <Eye
                          className="h-3 w-3 text-[#D90404]"
                          aria-hidden="true"
                        />
                        <span dir="ltr">{1000 + (art.views ?? 0)}+</span>
                        <span>زيارة</span>
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-black text-[#0B111A] truncate">
                      {art.title}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => handleToggleFeatured(art)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer ${
                          art.isFeatured
                            ? "border-[#0B111A] bg-[#0B111A] text-white hover:bg-[#1f2937]"
                            : "border-[#E4E7EC] text-[#111827] hover:border-[#0B111A]"
                        }`}
                      >
                        {art.isFeatured ? "إلغاء التثبيت" : "تثبيت رئيسي"}
                      </button>
                    )}
                    {art.status === "published" && (
                      <Link
                        href={`/article/${art.id}`}
                        target="_blank"
                        className="rounded-lg border border-[#E4E7EC] px-3 py-1.5 text-xs font-bold text-[#111827] hover:border-[#0B111A]"
                      >
                        معاينة
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => startEditArticle(art)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E4E7EC] px-3 py-1.5 text-xs font-bold text-[#111827] hover:border-[#D90404] hover:text-[#D90404] cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>تعديل</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteArticle(art.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#D90404]/30 px-3 py-1.5 text-xs font-bold text-[#D90404] hover:bg-[#D90404] hover:text-white cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>حذف</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: MEDIA LIBRARY */}
      {tab === "media" && (
        <AdminMediaManager
          initialAlbums={initialAlbums}
          onFeedback={setFeedback}
          onAlbumsChange={(next) => setAlbumsCount(next.length)}
        />
      )}

      {/* TAB: SEND PUSH NOTIFICATION */}
      {tab === "push" && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setSendingPush(true);
            setFeedback(null);
            try {
              const res = await fetch("/api/admin/push", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  title: pushTitle,
                  body: pushBody,
                  url: pushUrl,
                }),
              });
              const data = (await res.json()) as {
                error?: string;
                sent?: number;
                failed?: number;
              };
              if (!res.ok) {
                setFeedback({
                  type: "err",
                  text: data.error || "تعذر إرسال الإشعار",
                });
                return;
              }
              setPushBody("");
              setFeedback({
                type: "ok",
                text: `تم إرسال الإشعار إلى ${data.sent ?? 0} جهاز بنجاح`,
              });
            } finally {
              setSendingPush(false);
            }
          }}
          className="rounded-3xl border border-[#E4E7EC] bg-white p-6 sm:p-8 shadow-sm space-y-5 max-w-2xl"
        >
          <div className="flex items-center justify-between border-b border-[#E4E7EC] pb-3">
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-[#D90404]" aria-hidden="true" />
              <h2 className="text-lg font-black text-[#0B111A]">
                إرسال إشعار فوري لمستخدمي التطبيق
              </h2>
            </div>
            <span className="rounded-full bg-[#D90404]/10 px-3 py-1 text-xs font-black text-[#D90404]">
              {pushCount} جهاز مشترك
            </span>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-extrabold text-[#111827]">
              عنوان الإشعار
            </label>
            <input
              type="text"
              required
              value={pushTitle}
              onChange={(e) => setPushTitle(e.target.value)}
              className="w-full rounded-xl border border-[#E4E7EC] bg-[#F6F7F9] px-4 py-2.5 text-sm font-bold focus:border-[#D90404] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-extrabold text-[#111827]">
              نص التنبيه *
            </label>
            <textarea
              required
              rows={3}
              value={pushBody}
              onChange={(e) => setPushBody(e.target.value)}
              placeholder="اكتب الخبر العاجل أو الرسالة التي ستظهر على شاشة الهاتف..."
              className="w-full rounded-xl border border-[#E4E7EC] bg-[#F6F7F9] px-4 py-3 text-sm focus:border-[#D90404] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-extrabold text-[#111827]">
              الرابط عند الضغط على الإشعار
            </label>
            <input
              type="text"
              dir="ltr"
              value={pushUrl}
              onChange={(e) => setPushUrl(e.target.value)}
              placeholder="/"
              className="w-full rounded-xl border border-[#E4E7EC] bg-[#F6F7F9] px-4 py-2.5 text-xs font-bold text-left focus:border-[#D90404] focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={sendingPush}
            className="inline-flex items-center gap-2 rounded-xl bg-[#D90404] px-6 py-3 text-sm font-black text-white hover:bg-[#A60303] transition-colors cursor-pointer disabled:opacity-60"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>{sendingPush ? "جاري الإرسال..." : "إرسال الإشعار الآن"}</span>
          </button>
        </form>
      )}

      {/* TAB 3: EDITORS & PERMISSIONS (ADMIN ONLY) */}
      {tab === "users" && isAdmin && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Add Editor Form */}
          <form
            onSubmit={handleCreateUser}
            className="lg:col-span-5 rounded-3xl border border-[#E4E7EC] bg-white p-6 shadow-sm space-y-4 h-fit"
          >
            <div className="flex items-center gap-2 border-b border-[#E4E7EC] pb-3">
              <UserPlus className="h-5 w-5 text-[#D90404]" aria-hidden="true" />
              <h2 className="text-base font-black text-[#0B111A]">
                إضافة محرر جديد ومنحه صلاحية النشر
              </h2>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-extrabold text-[#111827]">
                اسم المحرر
              </label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="مثال: أحمد محمد"
                className="w-full rounded-xl border border-[#E4E7EC] bg-[#F6F7F9] px-3.5 py-2.5 text-sm font-bold focus:border-[#D90404] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-extrabold text-[#111827]">
                البريد الإلكتروني للدخول
              </label>
              <input
                type="email"
                required
                dir="ltr"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="author@masrito.com"
                className="w-full rounded-xl border border-[#E4E7EC] bg-[#F6F7F9] px-3.5 py-2.5 text-sm font-bold text-left focus:border-[#D90404] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-extrabold text-[#111827]">
                كلمة المرور
              </label>
              <input
                type="password"
                required
                minLength={6}
                dir="ltr"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="6 أحرف على الأقل"
                className="w-full rounded-xl border border-[#E4E7EC] bg-[#F6F7F9] px-3.5 py-2.5 text-sm font-bold text-left focus:border-[#D90404] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-extrabold text-[#111827]">
                مستوى الصلاحية
              </label>
              <select
                value={newRole}
                onChange={(e) =>
                  setNewRole(e.target.value === "admin" ? "admin" : "editor")
                }
                className="w-full rounded-xl border border-[#E4E7EC] bg-[#F6F7F9] px-3.5 py-2.5 text-sm font-bold"
              >
                <option value="editor">محرر (نشر وتعديل أخباره فقط)</option>
                <option value="admin">مدير عام (كامل الصلاحيات)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={savingUser}
              className="w-full rounded-xl bg-[#D90404] py-3 text-sm font-black text-white hover:bg-[#A60303] transition-colors cursor-pointer disabled:opacity-60"
            >
              {savingUser ? "جاري الإضافة..." : "إنشاء الحساب ومنح الصلاحية"}
            </button>
          </form>

          {/* Users List */}
          <div className="lg:col-span-7 rounded-3xl border border-[#E4E7EC] bg-white overflow-hidden shadow-sm">
            <div className="border-b border-[#E4E7EC] bg-[#F6F7F9] px-5 py-4">
              <h2 className="text-base font-black text-[#0B111A]">
                فريق التحرير والصلاحيات
              </h2>
            </div>

            <div className="divide-y divide-[#E4E7EC]">
              {users.map((u) => {
                const isSelf = u.id === currentUser.id;
                return (
                  <div
                    key={u.id}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-black text-[#0B111A]">
                          {u.name}
                        </span>
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-black ${
                            u.role === "admin"
                              ? "bg-[#D90404] text-white"
                              : "bg-[#0B111A] text-white"
                          }`}
                        >
                          {u.role === "admin" ? "مدير عام" : "محرر"}
                        </span>
                        {!u.isActive && (
                          <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                            موقوف
                          </span>
                        )}
                        {isSelf && (
                          <span className="text-[11px] font-bold text-[#D90404]">
                            (حسابك)
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#525D6D]" dir="ltr">
                        {u.email}
                      </p>
                    </div>

                    {!isSelf && (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleUserRole(u)}
                          className="rounded-lg border border-[#E4E7EC] px-2.5 py-1.5 text-xs font-bold text-[#111827] hover:border-[#0B111A] cursor-pointer"
                        >
                          {u.role === "admin" ? "تحويل لمحرر" : "ترقية لمدير"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleUserActive(u)}
                          className="rounded-lg border border-[#E4E7EC] px-2.5 py-1.5 text-xs font-bold text-[#111827] hover:border-[#D90404] cursor-pointer"
                        >
                          {u.isActive ? "إيقاف" : "تفعيل"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteUser(u)}
                          className="rounded-lg border border-[#D90404]/30 px-2.5 py-1.5 text-xs font-bold text-[#D90404] hover:bg-[#D90404] hover:text-white cursor-pointer"
                        >
                          حذف
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
