"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Flame, Images } from "lucide-react";
import { CATEGORIES } from "@/lib/categories";
import { EDITORIAL_INFO } from "@/lib/editorial-config";

export function NavBarClient() {
  const pathname = usePathname();
  const drawerRef = useRef<HTMLDialogElement>(null);

  const openDrawer = () => {
    drawerRef.current?.showModal();
  };

  const closeDrawer = () => {
    drawerRef.current?.close();
  };

  useEffect(() => {
    const dialog = drawerRef.current;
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
      if (pressedOutside && isOutside(e)) dialog.close();
    };
    dialog.addEventListener("pointerdown", onDown);
    dialog.addEventListener("pointerup", onUp);
    return () => {
      dialog.removeEventListener("pointerdown", onDown);
      dialog.removeEventListener("pointerup", onUp);
    };
  }, []);

  const isHome = pathname === "/";

  return (
    <div className="flex-1 min-w-0 flex items-center justify-end lg:justify-center">
      {/* Desktop single-line horizontal nav */}
      <nav
        aria-label="الأقسام الإخبارية الرئيسية"
        className="hidden lg:flex items-center gap-0.5 overflow-x-auto no-scrollbar"
      >
        <Link
          href="/"
          prefetch={false}
          aria-current={isHome ? "page" : undefined}
          className={`shrink-0 px-2.5 py-2 text-xs xl:text-sm font-extrabold border-b-2 transition-colors ${
            isHome
              ? "border-[#D90404] text-[#D90404]"
              : "border-transparent text-[#111827] hover:text-[#D90404]"
          }`}
        >
          الرئيسية
        </Link>

        <Link
          href="/masrito"
          prefetch={false}
          aria-current={pathname === "/masrito" ? "page" : undefined}
          className={`shrink-0 px-2 py-2 text-xs xl:text-sm font-black border-b-2 transition-colors ${
            pathname === "/masrito"
              ? "border-[#D90404] text-[#D90404]"
              : "border-transparent text-[#0B111A] hover:text-[#D90404]"
          }`}
        >
          أخبار مصريتو
        </Link>

        {CATEGORIES.map((cat) => {
          const href = `/category/${cat.slug}`;
          const active = pathname === href;
          const isBreaking = cat.slug === "breaking";

          return (
            <Link
              key={cat.slug}
              href={href}
              prefetch={false}
              aria-current={active ? "page" : undefined}
              className={`shrink-0 inline-flex items-center gap-1 px-2 py-2 text-xs xl:text-sm font-bold border-b-2 transition-colors ${
                active
                  ? "border-[#D90404] text-[#D90404]"
                  : isBreaking
                    ? "border-transparent text-[#D90404] hover:bg-[#D90404]/5 rounded"
                    : "border-transparent text-[#111827] hover:text-[#D90404]"
              }`}
            >
              {isBreaking && (
                <Flame className="h-3 w-3 fill-current" aria-hidden="true" />
              )}
              <span>{cat.name}</span>
            </Link>
          );
        })}

        <Link
          href="/media"
          prefetch={false}
          aria-current={pathname.startsWith("/media") ? "page" : undefined}
          className={`shrink-0 inline-flex items-center gap-1 px-2 py-2 text-xs xl:text-sm font-bold border-b-2 transition-colors ${
            pathname.startsWith("/media")
              ? "border-[#D90404] text-[#D90404]"
              : "border-transparent text-[#111827] hover:text-[#D90404]"
          }`}
        >
          <Images className="h-3.5 w-3.5 text-[#D90404]" aria-hidden="true" />
          <span>صور وفيديو</span>
        </Link>
      </nav>

      {/* Mobile / Tablet compact menu trigger in same row */}
      <button
        type="button"
        onClick={openDrawer}
        aria-label="فتح قائمة الأقسام"
        className="lg:hidden inline-flex items-center gap-1.5 rounded-full border border-[#E4E7EC] bg-[#F6F7F9] px-3 py-1.5 text-xs font-extrabold text-[#111827] hover:border-[#D90404] cursor-pointer"
      >
        <Menu className="h-4 w-4 text-[#D90404]" aria-hidden="true" />
        <span>الأقسام</span>
      </button>

      {/* Native modal drawer for mobile */}
      <dialog
        ref={drawerRef}
        closedby="any"
        aria-labelledby="mobile-drawer-title"
        className="mr-auto ml-0 my-0 h-screen max-h-none w-[84vw] max-w-[21rem] bg-[#0B111A] p-0 text-white shadow-2xl border-l border-white/10"
      >
        <div className="flex h-full flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <h2 id="mobile-drawer-title" className="text-base font-black">
                مصريتو <span className="text-[#D90404]">نيوز</span>
              </h2>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="إغلاق القائمة"
                autoFocus
                className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="قائمة الجوال" className="p-4">
              <ul className="space-y-1">
                <li>
                  <Link
                    href="/"
                    prefetch={false}
                    onClick={closeDrawer}
                    aria-current={isHome ? "page" : undefined}
                    className={`block rounded-xl px-4 py-2.5 text-sm font-bold ${
                      isHome
                        ? "bg-[#D90404] text-white"
                        : "text-white/90 hover:bg-white/10"
                    }`}
                  >
                    الرئيسية
                  </Link>
                </li>
                <li>
                  <Link
                    href="/masrito"
                    prefetch={false}
                    onClick={closeDrawer}
                    aria-current={pathname === "/masrito" ? "page" : undefined}
                    className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-black ${
                      pathname === "/masrito"
                        ? "bg-[#D90404] text-white"
                        : "text-[#ff8a8a] hover:bg-white/10"
                    }`}
                  >
                    <span>أخبار مصريتو</span>
                    <span className="rounded bg-[#D90404]/25 px-2 py-0.5 text-[10px] text-white">
                      خاص
                    </span>
                  </Link>
                </li>
                {CATEGORIES.map((cat) => {
                  const href = `/category/${cat.slug}`;
                  const active = pathname === href;
                  return (
                    <li key={cat.slug}>
                      <Link
                        href={href}
                        prefetch={false}
                        onClick={closeDrawer}
                        aria-current={active ? "page" : undefined}
                        className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-bold ${
                          active
                            ? "bg-[#D90404] text-white"
                            : "text-white/90 hover:bg-white/10"
                        }`}
                      >
                        <span>{cat.name}</span>
                        {cat.slug === "breaking" && (
                          <span className="rounded bg-[#D90404]/25 px-2 py-0.5 text-[10px] text-[#ff8a8a]">
                            مباشر
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
                <li>
                  <Link
                    href="/media"
                    prefetch={false}
                    onClick={closeDrawer}
                    aria-current={pathname.startsWith("/media") ? "page" : undefined}
                    className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-bold ${
                      pathname.startsWith("/media")
                        ? "bg-[#D90404] text-white"
                        : "text-white/90 hover:bg-white/10"
                    }`}
                  >
                    <span>مكتبة الصور والفيديوهات</span>
                    <Images className="h-4 w-4 text-[#ff8a8a]" aria-hidden="true" />
                  </Link>
                </li>
              </ul>

              <div className="mt-5 border-t border-white/10 pt-4 space-y-2">
                <Link
                  href="/editor-in-chief"
                  prefetch={false}
                  onClick={closeDrawer}
                  className="block rounded-xl bg-[#D90404]/20 border border-[#D90404]/40 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#D90404]"
                >
                  رئيس التحرير: {EDITORIAL_INFO.editorInChiefName}
                </Link>
                <Link
                  href="/about"
                  prefetch={false}
                  onClick={closeDrawer}
                  className="block rounded-xl bg-white/5 px-4 py-2.5 text-xs font-bold text-white/90 hover:bg-white/10"
                >
                  هيئة التحرير ومن نحن
                </Link>
              </div>
            </nav>
          </div>

          <div className="border-t border-white/10 bg-black/40 p-4 text-xs text-white/75 space-y-1">
            <p>
              <span className="text-white/50">{EDITORIAL_INFO.chairmanTitle}:</span>{" "}
              <strong className="text-white">{EDITORIAL_INFO.chairmanName}</strong>
            </p>
            <p>
              <span className="text-white/50">
                {EDITORIAL_INFO.editorInChiefTitle}:
              </span>{" "}
              <strong className="text-white">
                {EDITORIAL_INFO.editorInChiefName}
              </strong>
            </p>
          </div>
        </div>
      </dialog>
    </div>
  );
}
