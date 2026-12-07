"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, X, ArrowLeft } from "lucide-react";
import { CATEGORY_MAP, type CategorySlug } from "@/lib/categories";

interface SearchPreviewItem {
  id: string;
  title: string;
  categoryName: string;
}

export function SearchDialog({
  previewItems = [],
}: {
  previewItems?: SearchPreviewItem[];
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<SearchPreviewItem[]>(previewItems);
  const loadedRef = useRef(previewItems.length > 0);
  const router = useRouter();

  const loadSuggestions = useCallback(async () => {
    if (loadedRef.current) return;
    loadedRef.current = true;
    try {
      const res = await fetch("/api/news?limit=25");
      if (!res.ok) return;
      const data = (await res.json()) as {
        articles?: Array<{ id: string; title: string; category: CategorySlug }>;
      };
      if (Array.isArray(data.articles)) {
        setItems(
          data.articles.map((a) => ({
            id: a.id,
            title: a.title,
            categoryName: CATEGORY_MAP[a.category]?.name ?? "أخبار مصر",
          }))
        );
      }
    } catch {
      // ignore transient error
    }
  }, []);

  const openModal = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) {
      dialog.showModal();
    }
    void loadSuggestions();
    requestAnimationFrame(() => inputRef.current?.focus());
  }, [loadSuggestions]);

  const closeModal = () => {
    dialogRef.current?.close();
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openModal();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openModal]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
    };

    dialog.addEventListener("pointerdown", onDown);
    dialog.addEventListener("pointerup", onUp);
    return () => {
      dialog.removeEventListener("pointerdown", onDown);
      dialog.removeEventListener("pointerup", onUp);
    };
  }, []);

  const filtered = query.trim()
    ? items
        .filter((item) =>
          `${item.title} ${item.categoryName}`
            .toLowerCase()
            .includes(query.trim().toLowerCase())
        )
        .slice(0, 6)
    : items.slice(0, 5);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    closeModal();
    if (trimmed) {
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/search");
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        aria-label="بحث في الأخبار"
        className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E4E7EC] bg-[#F6F7F9] p-2 sm:px-3 sm:py-1.5 text-xs font-bold text-[#111827] transition-colors hover:border-[#D90404] hover:bg-white cursor-pointer"
      >
        <Search className="h-4 w-4 text-[#D90404]" aria-hidden="true" />
        <span className="hidden md:inline">بحث</span>
      </button>

      <dialog
        ref={dialogRef}
        closedby="any"
        aria-labelledby="search-dialog-title"
        className="m-auto w-[92vw] max-w-[40rem] rounded-2xl border border-[#E4E7EC] bg-white p-0 text-[#111827] shadow-2xl"
      >
        <div className="border-b border-[#E4E7EC] bg-[#0B111A] px-5 py-4 text-white flex items-center justify-between rounded-t-2xl">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#D90404]" />
            <h2 id="search-dialog-title" className="text-base font-extrabold">
              البحث في مصريتو نيوز
            </h2>
          </div>
          <button
            type="button"
            onClick={closeModal}
            aria-label="إغلاق نافذة البحث"
            className="rounded-lg p-1.5 text-white/75 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5">
          <div className="flex items-center gap-2 rounded-xl border-2 border-[#E4E7EC] bg-[#F6F7F9] px-3.5 py-2.5 focus-within:border-[#D90404] focus-within:bg-white transition-colors">
            <Search
              className="h-5 w-5 shrink-0 text-[#D90404]"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="اكتب كلمة البحث: السيسي، الذهب، الأهلي، التعليم..."
              autoFocus
              className="w-full bg-transparent text-sm font-medium text-[#111827] placeholder:text-[#525D6D] focus:outline-none"
            />
            <button
              type="submit"
              className="shrink-0 rounded-lg bg-[#D90404] px-4 py-1.5 text-xs font-extrabold text-white hover:bg-[#A60303] transition-colors cursor-pointer"
            >
              بحث
            </button>
          </div>

          <div className="mt-4">
            <p className="mb-2 text-xs font-bold text-[#525D6D]">
              {query.trim() ? "نتائج سريعة" : "أبرز العناوين الآن"}
            </p>
            {filtered.length === 0 ? (
              <p className="rounded-xl bg-[#F6F7F9] p-4 text-center text-sm text-[#525D6D]">
                لا توجد نتائج مطابقة في العناوين الحالية، اضغط بحث لعرض كل النتائج.
              </p>
            ) : (
              <ul className="divide-y divide-[#E4E7EC]">
                {filtered.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={`/article/${item.id}`}
                      prefetch={false}
                      onClick={closeModal}
                      className="group flex items-center justify-between gap-3 py-2.5 px-2 rounded-lg hover:bg-[#F6F7F9] transition-colors"
                    >
                      <div className="min-w-0">
                        <span className="inline-block rounded bg-[#D90404]/10 px-2 py-0.5 text-[10px] font-bold text-[#D90404] ml-2">
                          {item.categoryName}
                        </span>
                        <span className="text-sm font-bold text-[#111827] group-hover:text-[#D90404] transition-colors line-clamp-1">
                          {item.title}
                        </span>
                      </div>
                      <ArrowLeft
                        className="h-4 w-4 shrink-0 text-[#525D6D] group-hover:text-[#D90404]"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </form>
      </dialog>
    </>
  );
}
