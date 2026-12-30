import Image from "next/image";
import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";
import { EDITORIAL_INFO } from "@/lib/editorial-config";

export function SiteFooter() {
  return (
    <footer className="mt-16 bg-[#0B111A] text-white border-t-4 border-[#D90404]">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand & Masthead */}
          <div className="md:col-span-5 space-y-4">
            <Link
              href="/"
              prefetch={false}
              className="inline-block rounded-xl bg-white px-3.5 py-2 shadow-sm"
            >
              <Image
                src="/images/masrito-logo.jpg"
                alt="شعار مصريتو نيوز"
                width={170}
                height={56}
                className="h-10 w-auto object-contain"
              />
            </Link>
            <p className="text-sm leading-relaxed text-white/75 max-w-md">
              {EDITORIAL_INFO.description}
            </p>

            <div className="rounded-xl border border-white/10 bg-white/5 p-4 space-y-2 text-sm">
              <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
                <span className="text-white/60 text-xs">
                  {EDITORIAL_INFO.chairmanTitle}
                </span>
                <strong className="font-extrabold text-white">
                  {EDITORIAL_INFO.chairmanName}
                </strong>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-white/60 text-xs">
                  {EDITORIAL_INFO.editorInChiefTitle}
                </span>
                <Link
                  href="/editor-in-chief"
                  prefetch={false}
                  className="font-extrabold text-[#ff7070] hover:underline"
                >
                  {EDITORIAL_INFO.editorInChiefName}
                </Link>
              </div>
            </div>
          </div>

          {/* Categories */}
          <div className="md:col-span-4">
            <h2 className="text-sm font-black text-white mb-4 flex items-center gap-2">
              <span className="inline-block h-4 w-1 rounded-full bg-[#D90404]" />
              <span>أقسام مصريتو نيوز</span>
            </h2>
            <ul className="grid grid-cols-2 gap-2.5 text-sm">
              {CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/category/${cat.slug}`}
                    prefetch={false}
                    className="text-white/75 hover:text-[#ff7070] transition-colors font-medium"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Editorial Links */}
          <div className="md:col-span-3">
            <h2 className="text-sm font-black text-white mb-4 flex items-center gap-2">
              <span className="inline-block h-4 w-1 rounded-full bg-[#D90404]" />
              <span>البوابة والتحرير</span>
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/masrito"
                  prefetch={false}
                  className="text-[#ff8a8a] hover:underline font-bold"
                >
                  أخبار مصريتو (التقارير الخاصة)
                </Link>
              </li>
              <li>
                <Link
                  href="/editor-in-chief"
                  prefetch={false}
                  className="text-white/75 hover:text-[#ff7070] transition-colors"
                >
                  صفحة رئيس التحرير: {EDITORIAL_INFO.editorInChiefName}
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  prefetch={false}
                  className="text-white/75 hover:text-[#ff7070] transition-colors"
                >
                  هيئة التحرير وميثاق العمل
                </Link>
              </li>
              <li>
                <Link
                  href="/media"
                  prefetch={false}
                  className="text-white/75 hover:text-[#ff7070] transition-colors"
                >
                  مكتبة الصور والفيديوهات
                </Link>
              </li>
              <li>
                <Link
                  href="/search"
                  prefetch={false}
                  className="text-white/75 hover:text-[#ff7070] transition-colors"
                >
                  البحث المتقدم في الأخبار
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  prefetch={false}
                  className="text-white/75 hover:text-[#ff7070] transition-colors"
                >
                  بوابة المحررين (لوحة التحكم)
                </Link>
              </li>
              <li className="pt-2 text-xs text-white/50">
                {EDITORIAL_INFO.location}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/55">
          <p>
            © {new Date().getFullYear()} {EDITORIAL_INFO.siteName} — جميع الحقوق
            محفوظة.
          </p>
          <p>{EDITORIAL_INFO.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
