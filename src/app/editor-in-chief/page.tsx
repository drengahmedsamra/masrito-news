import type { Metadata } from "next";
import Link from "next/link";
import {
  Award,
  BarChart3,
  Briefcase,
  Building2,
  Cpu,
  GraduationCap,
  Landmark,
  Mic,
  Newspaper,
  ShieldAlert,
  Tv,
  ArrowRight,
} from "lucide-react";
import { EDITORIAL_INFO } from "@/lib/editorial-config";

export const metadata: Metadata = {
  title: `${EDITORIAL_INFO.editorInChiefName} - رئيس التحرير | ${EDITORIAL_INFO.siteName}`,
  description:
    "السيرة المهنية والخبرات الصحفية والإعلامية لرئيس تحرير مصريتو نيوز مصطفى المنشاوي، مسؤول ملف رئاسة الجمهورية بجريدة الشروق ورئيس تحرير برامج تلفزيونية.",
};

const MEDIA_FIGURES = [
  "تامر أمين",
  "لبنى عسل",
  "خيري رمضان",
  "يوسف الحسيني",
];

const CHANNELS = [
  { name: "قناة TeN", note: "تحرير وإعداد محتوى إعلامي" },
  { name: "قناة الحياة", note: "برامج وتغطيات إخبارية" },
  { name: "قناة المحور", note: "إعداد وتطوير مواد تلفزيونية" },
  { name: "قناة القاهرة والناس", note: "صناعة محتوى وبرامج حوارية" },
  { name: "التلفزيون المصري الرسمي – القناة الأولى", note: "العمل التحريري والإعلامي" },
  { name: "قناة الآن الإماراتية", note: "خبرة إعلامية إقليمية" },
  { name: "سكاي نيوز عربية – مكتب القاهرة", note: "تغطيات ومواد إخبارية" },
];

const COURSES = [
  {
    title: "مؤسسة DW الألمانية",
    subtitle: "Deutsche Welle",
    description:
      "حصل على برامج ودورات تدريبية من مؤسسة DW الألمانية (Deutsche Welle)، وهي من المؤسسات الإعلامية المعروفة دولياً في مجال التدريب والتطوير الإعلامي.",
    icon: GraduationCap,
  },
  {
    title: "الأكاديمية العسكرية المصرية",
    subtitle: "الدراسات الاستراتيجية والملفات المتخصصة",
    description:
      "شارك في دورات متخصصة بالأكاديمية العسكرية المصرية، ضمن اهتمامه بتطوير معارفه وخبراته في المجالات المرتبطة بالعمل الصحفي والملفات المتخصصة.",
    icon: Award,
  },
  {
    title: "الأمن السيبراني – رئاسة مجلس الوزراء",
    subtitle: "رئاسة مجلس الوزراء المصري",
    description:
      "حصل على تدريب في مجال الأمن السيبراني من خلال رئاسة مجلس الوزراء المصري، في إطار الاهتمام بالتطورات التكنولوجية والتحديات الرقمية الحديثة.",
    icon: ShieldAlert,
  },
  {
    title: "الصحافة البيانية – Google",
    subtitle: "Data Journalism",
    description:
      "حصل على دورة في مجال الصحافة البيانية (Data Journalism) من شركة Google، وهو أحد التخصصات الحديثة التي تعتمد على تحليل البيانات وتوظيفها في إنتاج قصص وتقارير صحفية أكثر عمقاً ووضوحاً.",
    icon: BarChart3,
  },
];

const EDITOR_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: EDITORIAL_INFO.editorInChiefName,
  jobTitle: EDITORIAL_INFO.editorInChiefTitle,
  description:
    "رئيس تحرير مصريتو نيوز ومسؤول ملف رئاسة الجمهورية بجريدة الشروق ورئيس تحرير برامج تلفزيونية.",
  url: "https://news.masrito.com/editor-in-chief",
  worksFor: {
    "@type": "NewsMediaOrganization",
    name: EDITORIAL_INFO.siteName,
    url: "https://news.masrito.com",
  },
};

export default function EditorInChiefPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-10 space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(EDITOR_JSON_LD).replace(/</g, "\\u003c"),
        }}
      />
      {/* Breadcrumb */}
      <nav
        aria-label="مسار التصفح"
        className="flex items-center gap-2 text-xs font-bold text-[#525D6D]"
      >
        <Link href="/" className="hover:text-[#D90404]">
          الرئيسية
        </Link>
        <span>/</span>
        <Link href="/about" className="hover:text-[#D90404]">
          هيئة التحرير
        </Link>
        <span>/</span>
        <span className="text-[#D90404]">{EDITORIAL_INFO.editorInChiefName}</span>
      </nav>

      {/* Hero Masthead Card */}
      <section className="relative overflow-hidden rounded-3xl bg-[#0B111A] text-white p-7 sm:p-10 border-b-4 border-[#D90404] shadow-lg">
        <div className="absolute top-0 left-0 h-44 w-44 rounded-full bg-[#D90404]/15 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-4 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D90404] px-3.5 py-1 text-xs font-black text-white">
                <Newspaper className="h-3.5 w-3.5" aria-hidden="true" />
                <span>رئيس تحرير {EDITORIAL_INFO.siteName}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-bold text-white/90">
                <Landmark className="h-3.5 w-3.5 text-[#ff7070]" aria-hidden="true" />
                <span>مسؤول ملف رئاسة الجمهورية بجريدة الشروق</span>
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
              {EDITORIAL_INFO.editorInChiefName}
            </h1>

            <p className="text-base sm:text-lg font-bold text-[#ff8a8a]">
              {EDITORIAL_INFO.editorInChiefName}.. مسؤول ملف رئاسة الجمهورية بجريدة الشروق
            </p>

            <p className="text-sm sm:text-base leading-loose text-white/85">
              يشغل {EDITORIAL_INFO.editorInChiefName} منصب مسؤول ملف رئاسة الجمهورية
              بجريدة الشروق، وهو أحد الملفات الصحفية التي تتطلب متابعة مستمرة
              للأحداث والتطورات السياسية والرئاسية، إلى جانب القدرة على إعداد
              وتحرير الأخبار والتقارير الصحفية والتعامل مع المعلومات بمهنية ودقة.
            </p>
          </div>

          <div className="shrink-0 rounded-2xl border border-white/15 bg-white/5 p-5 sm:min-w-[260px] space-y-3">
            <p className="text-xs font-bold text-white/60">القيادة التحريرية للموقع</p>
            <div className="border-b border-white/10 pb-3">
              <p className="text-[11px] text-white/60">
                {EDITORIAL_INFO.editorInChiefTitle}
              </p>
              <p className="text-lg font-black text-[#ff7070]">
                {EDITORIAL_INFO.editorInChiefName}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-white/60">
                {EDITORIAL_INFO.chairmanTitle}
              </p>
              <p className="text-base font-extrabold text-white">
                {EDITORIAL_INFO.chairmanName}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Journalism & Strategic Experience */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-[#E4E7EC] bg-white p-6 sm:p-7 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#D90404]/10 text-[#D90404]">
              <Briefcase className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="text-xl font-black text-[#0B111A]">
              الخبرة الصحفية والتحرير العسكري والاستراتيجي
            </h2>
          </div>
          <p className="text-sm sm:text-base leading-loose text-[#374151]">
            يمتلك {EDITORIAL_INFO.editorInChiefName} خبرة في مجال التحرير العسكري،
            وإعداد التقارير والتحليلات المرتبطة بالشؤون السياسية والعسكرية
            والاستراتيجية، وهو ما ساهم في تنوع خبراته المهنية بين أكثر من تخصص
            داخل المجال الإعلامي.
          </p>
          <p className="text-sm sm:text-base leading-loose text-[#374151]">
            ولا تقتصر خبرته على العمل الصحفي التقليدي، بل تمتد إلى إعداد المحتوى
            الإعلامي والتلفزيوني، والعمل على تطوير المعالجة الصحفية للأحداث
            والقضايا المختلفة.
          </p>
        </div>

        <div className="rounded-2xl border border-[#E4E7EC] bg-white p-6 sm:p-7 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B111A] text-white">
              <Tv className="h-5 w-5 text-[#ff7070]" aria-hidden="true" />
            </span>
            <h2 className="text-xl font-black text-[#0B111A]">
              رئيس تحرير برامج تلفزيونية وخبرة في العمل الإعلامي
            </h2>
          </div>
          <p className="text-sm sm:text-base leading-loose text-[#374151]">
            إلى جانب عمله الصحفي، يشغل {EDITORIAL_INFO.editorInChiefName} دور رئيس
            تحرير برامج تلفزيونية، وهو مجال يتطلب الجمع بين المهارات الصحفية
            والقدرة على إدارة المحتوى وتحديد الموضوعات وإعداد المعالجة الإعلامية
            المناسبة.
          </p>
          <p className="text-sm sm:text-base leading-loose text-[#374151]">
            وتشمل طبيعة هذا العمل الإشراف على المحتوى التحريري، وإعداد الموضوعات
            والتقارير، وتنظيم الأفكار الإعلامية بما يتناسب مع طبيعة البرنامج
            والجمهور المستهدف، مما يمنحه تنوعاً مهنياً يجمع بين الصحافة المكتوبة
            والإعلام المرئي.
          </p>
        </div>
      </section>

      {/* Media Collaborations & TV Networks */}
      <section className="rounded-3xl bg-[#0B111A] text-white p-6 sm:p-9 border-t-4 border-[#D90404] space-y-8">
        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-black">
            تعاون مع أبرز الإعلاميين وعمل في قنوات تلفزيونية كبرى
          </h2>
          <p className="text-sm sm:text-base text-white/75 max-w-3xl leading-relaxed">
            شهدت المسيرة المهنية لمصطفى المنشاوي تعاوناً مع عدد من الأسماء البارزة
            في مجال الإعلام المصري، إلى جانب العمل داخل نخبة من القنوات والمؤسسات
            الإعلامية المصرية والعربية.
          </p>
        </div>

        {/* Prominent Media Personalities */}
        <div className="space-y-3">
          <h3 className="text-sm font-black text-[#ff7070] flex items-center gap-2">
            <Mic className="h-4 w-4" aria-hidden="true" />
            <span>أبرز الإعلاميين الذين تعاون معهم</span>
          </h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {MEDIA_FIGURES.map((person) => (
              <div
                key={person}
                className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-center text-sm font-extrabold text-white"
              >
                {person}
              </div>
            ))}
          </div>
        </div>

        {/* TV Channels */}
        <div className="space-y-3">
          <h3 className="text-sm font-black text-[#ff7070] flex items-center gap-2">
            <Building2 className="h-4 w-4" aria-hidden="true" />
            <span>المؤسسات والقنوات التلفزيونية</span>
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CHANNELS.map((channel) => (
              <div
                key={channel.name}
                className="rounded-xl border border-white/10 bg-[#141C28] p-4 space-y-1 hover:border-[#D90404]/70 transition-colors"
              >
                <p className="text-sm font-black text-white">{channel.name}</p>
                <p className="text-xs text-white/65">{channel.note}</p>
              </div>
            ))}
          </div>
          <p className="text-xs sm:text-sm text-white/70 pt-2 leading-relaxed">
            تنوعت طبيعة العمل خلال هذه التجارب بين التحرير الصحفي وإعداد المحتوى
            الإعلامي والمشاركة في صناعة المواد والبرامج التلفزيونية، إلى جانب
            الخبرات المرتبطة بالعمل داخل المؤسسات الإعلامية المختلفة.
          </p>
        </div>
      </section>

      {/* Specialized Training & Certifications */}
      <section className="space-y-5">
        <div className="flex items-center gap-2.5">
          <span className="inline-block h-7 w-1.5 rounded-full bg-[#D90404]" />
          <div>
            <h2 className="text-2xl font-black text-[#0B111A]">
              دورات متخصصة في الإعلام والتكنولوجيا والأمن السيبراني
            </h2>
            <p className="text-sm text-[#525D6D]">
              برامج وتدريبات متقدمة لتطوير الأداء الصحفي والتحول الرقمي
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {COURSES.map((course) => {
            const Icon = course.icon;
            return (
              <article
                key={course.title}
                className="rounded-2xl border border-[#E4E7EC] bg-white p-6 shadow-sm space-y-3 hover:border-[#D90404]/50 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <span className="inline-block rounded bg-[#D90404]/10 px-2.5 py-0.5 text-[11px] font-black text-[#D90404]">
                      {course.subtitle}
                    </span>
                    <h3 className="text-lg font-black text-[#0B111A]">
                      {course.title}
                    </h3>
                  </div>
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0B111A] text-white">
                    <Icon className="h-5 w-5 text-[#ff7070]" aria-hidden="true" />
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-[#525D6D]">
                  {course.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Bottom CTA */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E4E7EC] bg-white p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#D90404] text-white">
            <Cpu className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-black text-[#0B111A]">
              تابع أخبار مصر لحظة بلحظة عبر {EDITORIAL_INFO.siteName}
            </p>
            <p className="text-xs text-[#525D6D]">
              تغطية شاملة تحت إشراف رئيس التحرير {EDITORIAL_INFO.editorInChiefName}
            </p>
          </div>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-[#0B111A] px-5 py-2.5 text-sm font-extrabold text-white hover:bg-[#D90404] transition-colors"
        >
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          <span>العودة إلى الرئيسية</span>
        </Link>
      </div>
    </div>
  );
}
