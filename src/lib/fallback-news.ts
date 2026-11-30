import type { NewsArticle } from "./news-types";

export const FALLBACK_NEWS: NewsArticle[] = [
  {
    id: "fallback-breaking-1",
    title: "مجلس الوزراء يتابع خطة التوسع في مشروعات البنية التحتية والتحول الرقمي بالمحافظات",
    summary:
      "استعرض مجلس الوزراء المصري تقارير متابعة تنفيذ المشروعات التنموية والخدمية في المحافظات، مع التأكيد على تسريع وتيرة التحول الرقمي وتحسين جودة الخدمات المقدمة للمواطنين.",
    link: "https://www.cabinet.gov.eg",
    sourceName: "مصريتو نيوز",
    sourceDomain: "masritonews.com",
    category: "breaking",
    imageUrl: null,
    publishedAt: "2026-11-30T17:30:00+02:00",
    isBreaking: true,
  },
  {
    id: "fallback-politics-1",
    title: "مصر تواصل تحركاتها الدبلوماسية المكثفة لدعم الاستقرار الإقليمي وتعزيز التعاون الاقتصادي",
    summary:
      "شهدت القاهرة سلسلة لقاءات رسمية رفيعة المستوى لبحث سبل دعم الأمن الإقليمي وتنمية الشراكات الاستراتيجية مع الدول الشقيقة والصديقة.",
    link: "https://www.mfa.gov.eg",
    sourceName: "مصريتو نيوز",
    sourceDomain: "masritonews.com",
    category: "politics",
    imageUrl: null,
    publishedAt: "2026-11-30T16:45:00+02:00",
  },
  {
    id: "fallback-economy-1",
    title: "تحديثات أسعار الذهب والدولار في البنوك المصرية والأسواق المحلية اليوم",
    summary:
      "رصد شامل لحركة التداول في السوق المصرفي المصري وأسعار المعدن الأصفر ومؤشرات البورصة المصرية خلال تعاملات اليوم.",
    link: "https://www.cbe.org.eg",
    sourceName: "مصريتو نيوز",
    sourceDomain: "masritonews.com",
    category: "economy",
    imageUrl: null,
    publishedAt: "2026-11-30T16:00:00+02:00",
  },
  {
    id: "fallback-tech-1",
    title: "وزارة الاتصالات تطلق مبادرات جديدة لتأهيل الشباب في الذكاء الاصطناعي والأمن السيبراني",
    summary:
      "تستهدف المبادرات الجديدة تدريب آلاف الخريجين وطلاب الجامعات المصرية على أحدث تقنيات البرمجة والذكاء الاصطناعي وريادة الأعمال التكنولوجية.",
    link: "https://mcit.gov.eg",
    sourceName: "مصريتو نيوز",
    sourceDomain: "masritonews.com",
    category: "tech",
    imageUrl: null,
    publishedAt: "2026-11-30T15:20:00+02:00",
  },
  {
    id: "fallback-sports-1",
    title: "استعدادات مكثفة للأهلي والزمالك قبل المواجهات المرتقبة في البطولات الإفريقية والدوري",
    summary:
      "تكثف الأجهزة الفنية للأندية المصرية تدريباتها البدنية والتكتيكية لتجهيز اللاعبين قبل استئناف المنافسات القارية والمحلية.",
    link: "https://www.efa.com.eg",
    sourceName: "مصريتو نيوز",
    sourceDomain: "masritonews.com",
    category: "sports",
    imageUrl: null,
    publishedAt: "2026-11-30T14:50:00+02:00",
  },
  {
    id: "fallback-education-1",
    title: "التربية والتعليم تعلن ضوابط الاستعداد لامتحانات الفصل الدراسي وتطوير المنصات التعليمية",
    summary:
      "أصدرت وزارة التربية والتعليم والتعليم الفني تعليمات منظمة للمدارس بمختلف المحافظات لضمان انتظام العملية التعليمية وتحديث بنوك الأسئلة.",
    link: "https://moe.gov.eg",
    sourceName: "مصريتو نيوز",
    sourceDomain: "masritonews.com",
    category: "education",
    imageUrl: null,
    publishedAt: "2026-11-30T14:00:00+02:00",
  },
  {
    id: "fallback-arts-1",
    title: "زخم سينمائي وثقافي في القاهرة مع افتتاح عروض مهرجانات السينما والمسرح المصري",
    summary:
      "تشهد الساحة الفنية المصرية حالة من النشاط الملحوظ مع إطلاق مجموعة من الأعمال السينمائية الجديدة والفعاليات المسرحية في دار الأوبرا المصرية.",
    link: "https://www.cairoopera.org",
    sourceName: "مصريتو نيوز",
    sourceDomain: "masritonews.com",
    category: "arts",
    imageUrl: null,
    publishedAt: "2026-11-30T13:15:00+02:00",
  },
  {
    id: "fallback-variety-1",
    title: "الأرصاد الجوية تكشف خريطة الطقس ودرجات الحرارة المتوقعة في القاهرة والمحافظات",
    summary:
      "توقعات هيئة الأرصاد الجوية لحالة الطقس خلال الساعات المقبلة ونصائح مهمة للمواطنين بشأن الشبورة المائية وتقلبات درجات الحرارة.",
    link: "https://ema.gov.eg",
    sourceName: "مصريتو نيوز",
    sourceDomain: "masritonews.com",
    category: "variety",
    imageUrl: null,
    publishedAt: "2026-11-30T12:30:00+02:00",
  },
  {
    id: "fallback-accidents-1",
    title: "الأجهزة الأمنية تكثف حملاتها المرورية لضبط المخالفات وتحقيق السيولة على المحاور الرئيسية",
    summary:
      "انتشار مكثف لخدمات المرور والأجهزة الأمنية على الطرق السريعة والمحاور الحيوية بالقاهرة الكبرى والمحافظات لتأمين حركة المواطنين.",
    link: "https://moi.gov.eg",
    sourceName: "مصريتو نيوز",
    sourceDomain: "masritonews.com",
    category: "accidents",
    imageUrl: null,
    publishedAt: "2026-11-30T11:45:00+02:00",
  },
];
