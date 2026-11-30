import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center space-y-5">
      <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-[#D90404] text-2xl font-black text-white shadow">
        404
      </div>
      <h1 className="text-2xl sm:text-3xl font-black text-[#0B111A]">
        الصفحة المطلوبة غير موجودة
      </h1>
      <p className="text-sm text-[#525D6D]">
        ربما انتهت صلاحية رابط الخبر بعد تحديث خلاصة الأخبار التلقائية أو تم
        نقله. يمكنك متابعة أحدث أخبار مصر من الصفحة الرئيسية.
      </p>
      <div className="flex justify-center gap-3">
        <Link
          href="/"
          className="rounded-xl bg-[#0B111A] px-6 py-3 text-sm font-extrabold text-white hover:bg-[#D90404] transition-colors"
        >
          العودة للرئيسية
        </Link>
        <Link
          href="/search"
          className="rounded-xl border border-[#E4E7EC] bg-white px-6 py-3 text-sm font-extrabold text-[#111827] hover:border-[#D90404] transition-colors"
        >
          البحث في الأخبار
        </Link>
      </div>
    </div>
  );
}
