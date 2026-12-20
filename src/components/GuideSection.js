"use client";

import { useState } from "react";
import {
  BookOpen,
  LayoutGrid,
  Boxes,
  ReceiptText,
  Truck,
  CheckCircle2,
  Play,
  ArrowLeft,
  HelpCircle,
  AlertTriangle,
  Sparkles,
  Layers,
  TrendingUp,
  Wallet,
  Landmark,
  FileSpreadsheet,
  Printer,
  ShieldCheck,
} from "lucide-react";

const QUICK_START_FLOW = [
  {
    order: "1",
    title: "بناء شجرة الأقسام",
    desc: "ابدأ بالأقسام الرئيسية ثم أضف الفروع لتنظيم الجرد.",
    targetTab: "inventory",
    cta: "اذهب للأقسام",
  },
  {
    order: "2",
    title: "إدخال المنتجات والأسعار",
    desc: "سجّل تكلفة الشراء وسعر البيع والرصيد الافتتاحي وحد التنبيه.",
    targetTab: "inventory",
    cta: "إدارة المخزن",
  },
  {
    order: "3",
    title: "توريد أول بضاعة",
    desc: "أضف الموردين وسجّل فواتير التوريد لرفع المخزون تلقائياً.",
    targetTab: "purchases",
    cta: "التوريدات",
  },
  {
    order: "4",
    title: "تسجيل المبيعات والطباعة",
    desc: "أنشئ فاتورة متعددة الأصناف واطبعها أو صدّرها CSV.",
    targetTab: "sales",
    cta: "عمليات البيع",
  },
];

const GUIDE_MODULES = [
  {
    id: "inventory",
    step: "01",
    badge: "نقطة البداية",
    title: "تهيئة المخزن والأقسام الشجرية",
    icon: Boxes,
    accent: "sky",
    overview:
      "قبل أي عملية بيع، جهّز البنية الأساسية للنظام. يدعم النظام أقساماً رئيسية وفرعية بأي عمق، ويحسب تلقائياً إجمالي الوحدات داخل كل قسم رئيسي في لوحة التحكم.",
    steps: [
      "افتح تبويب (المخزن والأقسام) أو اضغط (قسم رئيسي / فرعي جديد) من القائمة السريعة.",
      "أنشئ الأقسام الرئيسية أولاً، ثم استخدم زر الإضافة الفرعية لربط الأقسام الفرعية تحتها.",
      "أضف المنتجات بتحديد القسم، سعر التكلفة، سعر البيع، الكمية الحالية، وحد التنبيه للنواقص.",
      "استخدم أزرار التعديل السريع (+ / -) عند الجرد اليومي أو تسوية الفروق البسيطة.",
    ],
    tips: [
      "التوزيع الدائري في لوحة التحكم يعتمد على الأقسام الرئيسية الموجودة فعلياً دون تقييد بأسماء ثابتة.",
      "راجع تحذيرات الارتباط قبل حذف أي قسم يحتوي على منتجات أو فروع.",
    ],
    mockup: {
      header: "شجرة الأقسام والمنتجات",
      chips: ["أقسام رئيسية", "فروع متعددة", "جرد فوري"],
      rows: [
        { label: "قسم رئيسي (فروع نشطة)", value: "تجميع تلقائي" },
        { label: "قيمة المخزون", value: "تكلفة × رصيد" },
        { label: "تنبيه النواقص", value: "مراقبة مستمرة" },
      ],
    },
  },
  {
    id: "purchases",
    step: "02",
    badge: "حسابات الموردين",
    title: "إدارة الموردين وفواتير التوريد والدفعات",
    icon: Truck,
    accent: "amber",
    overview:
      "يتابع هذا القسم التزاماتك المالية تجاه الموردين بدقة: تسجيل فواتير التوريد، متابعة المتبقي، تسجيل الدفعات الجزئية، وإدارة النسخ الاحتياطية.",
    steps: [
      "أضف بيانات المورد من (الموردين والتوريدات) ثم أنشئ فاتورة توريد جديدة.",
      "بعد حفظ التوريد، يرتفع رصيد المنتجات في المخزن وتُحدَّث مستحقات المورد.",
      "عند السداد الجزئي أو الكلي، افتح الفاتورة وسجّل الدفعة لتحديث المتبقي فوراً.",
      "صدّر نسخة JSON احتياطية بشكل دوري قبل أي استيراد أو إعادة ضبط للبيانات.",
    ],
    tips: [
      "تظهر المديونية الإجمالية في شريط التنقل وفي بطاقة مستحقات الموردين للوصول السريع.",
    ],
    mockup: {
      header: "دفتر التوريدات والمدفوعات",
      chips: ["دفعات جزئية", "نسخة JSON", "متابعة الديون"],
      rows: [
        { label: "إجمالي الفاتورة", value: "مُسجّل" },
        { label: "المدفوع / المتبقي", value: "تحديث لحظي" },
        { label: "النسخ الاحتياطي", value: "تصدير / استيراد" },
      ],
    },
  },
  {
    id: "sales",
    step: "03",
    badge: "نقطة البيع والتقارير",
    title: "تسجيل فواتير البيع والطباعة والتصدير",
    icon: ReceiptText,
    accent: "emerald",
    overview:
      "يدعم النظام الفواتير متعددة الأصناف مع الحفاظ على التوافق مع السجلات السابقة، وتصفية شاملة للتقارير والربحية والخصومات.",
    steps: [
      "اضغط (بيع جديد) من الهيدر أو (تسجيل بيع) داخل تبويب عمليات البيع.",
      "أضف الأصناف والكميات، وحدد العميل وطريقة الدفع وأي خصم على الفاتورة.",
      "استخدم التبويبات الزمنية (يومي / شهري / سنوي / كل العمليات) أو البحث الفوري برقم الفاتورة.",
      "افتح معاينة الفاتورة للطباعة المباشرة، أو اضغط CSV لتصدير جدول النتائج.",
    ],
    tips: [
      "صافي الربح يُحتسب بعد مراعاة التكلفة والخصم، وتُعرض الفواتير متعددة الأصناف بوضوح في الجدول والمودال.",
    ],
    mockup: {
      header: "سجل الفواتير والتقارير",
      chips: ["متعدد الأصناف", "CSV", "طباعة فاتورة"],
      rows: [
        { label: "الفلاتر الزمنية", value: "يومي / شهري / سنوي" },
        { label: "ملخص الأداء", value: "مبيعات • ربح • خصم" },
        { label: "الإخراج", value: "معاينة طباعة جاهزة" },
      ],
    },
  },
  {
    id: "dashboard",
    step: "04",
    badge: "المتابعة التنفيذية",
    title: "قراءة لوحة التحكم والتنبيهات والأكثر مبيعاً",
    icon: LayoutGrid,
    accent: "violet",
    overview:
      "تعطي الشاشة الرئيسية صورة فورية لصحة النشاط عبر 5 مؤشرات رئيسية، ومنحنى شهري للمبيعات والأرباح والتوريدات، وقائمة الأكثر مبيعاً.",
    steps: [
      "راجع البطاقات الخمس العلوية: قيمة المخزون، إجمالي المبيعات، صافي الأرباح، مستحقات الموردين، وتنبيهات النواقص.",
      "راقب الجرس العلوي للوصول السريع للموديلات التي بلغت حد التنبيه.",
      "قارن حركة آخر 6 أشهر في الرسم البياني الخطي لاكتشاف مواسم الذروة أو تراجع التوريد.",
      "اعتمد على قسم الأكثر مبيعاً لتحديد الأصناف التي تحتاج أولوية في إعادة الطلب.",
    ],
    tips: [
      "على شاشات الموبايل والتابلت، افتح القائمة الجانبية من زر القائمة في الأعلى للتنقل السريع.",
    ],
    mockup: {
      header: "مؤشرات الأداء اللحظية",
      chips: ["5 بطاقات KPI", "منحنى 6 أشهر", "تنبيهات"],
      rows: [
        { label: "المبيعات والأرباح", value: "مقارنة شهرية" },
        { label: "الأقسام الرئيسية", value: "توزيع نسبي" },
        { label: "الأكثر مبيعاً", value: "ترتيب حسب الإيراد" },
      ],
    },
  },
];

const FAQ_ITEMS = [
  {
    q: "أين أبدأ لو النظام لسه فاضي تماماً؟",
    a: "ابدأ بـ (المخزن والأقسام) لإضافة قسم رئيسي واحد على الأقل ومنتج واحد، ثم سجّل فاتورة توريد أو بيع لتظهر الأرقام والرسوم البيانية مباشرة.",
  },
  {
    q: "ماذا أفعل إذا ظهرت رسالة فشل الاتصال بقاعدة البيانات بعد الرفع؟",
    a: "تحقق من السماح بالوصول الشبكي في MongoDB Atlas (خصوصاً عند الاستضافة السحابية ذات العناوين المتغيرة)، وتأكد من صحة متغير الاتصال في بيئة التشغيل ثم أعد التشغيل.",
  },
  {
    q: "هل أقدر أحتفظ بنسخة من بياناتي خارج النظام؟",
    a: "نعم، من تبويب (الموردين والتوريدات) يمكنك تصدير نسخة احتياطية JSON للبيانات الكاملة، كما يمكنك تصدير تقارير المبيعات بصيغة CSV.",
  },
];

const ACCENT_STYLES = {
  sky: "border-sky-500/30 bg-sky-500/10 text-sky-400",
  amber: "border-amber-500/30 bg-amber-500/10 text-amber-400",
  emerald: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
  violet: "border-violet-500/30 bg-violet-500/10 text-violet-400",
};

export default function GuideSection({ onNavigateTab }) {
  const [selectedModuleId, setSelectedModuleId] = useState("inventory");

  const activeModule =
    GUIDE_MODULES.find((m) => m.id === selectedModuleId) || GUIDE_MODULES[0];
  const ActiveIcon = activeModule.icon;

  return (
    <div dir="rtl" className="space-y-5 animate-dz-up">
      {/* Hero / Onboarding Card */}
      <section className="dz-card p-5 md:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-lg border border-sky-500/25 bg-sky-500/10 px-3 py-1 text-[11px] font-semibold text-sky-400">
              <Sparkles size={13} />
              دليل البدء والتشغيل — المتقين
            </div>
            <h2 className="text-lg font-bold text-white">
              كيف تبدأ العمل على الموقع وتديره يومياً بدون أخطاء؟
            </h2>
            <p className="text-xs text-zinc-400 leading-relaxed">
              اتبع التسلسل الموصى به في الأسفل لتأسيس المخزون لأول مرة، ثم انتقل
              بين بطاقات الشرح التفاعلية لمراجعة تفاصيل كل شاشة.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab?.("inventory")}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0070f3] hover:bg-blue-500 px-4 py-2.5 text-xs font-bold text-white transition shrink-0"
          >
            <Play size={14} />
            ابدأ التهيئة الآن
          </button>
        </div>

        {/* 4-Step Quick Start Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {QUICK_START_FLOW.map((item) => (
            <div
              key={item.order}
              className="rounded-xl border border-[#1f1f1f] bg-[#090909] p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-white text-black text-xs font-bold font-mono">
                    {item.order}
                  </span>
                  <span className="text-[10px] text-zinc-500 font-mono">
                    STEP 0{item.order}
                  </span>
                </div>
                <div className="text-xs font-bold text-white pt-1">
                  {item.title}
                </div>
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  {item.desc}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onNavigateTab?.(item.targetTab)}
                className="inline-flex items-center justify-between text-[11px] font-semibold text-sky-400 hover:text-sky-300 pt-2 border-t border-[#181818]"
              >
                <span>{item.cta}</span>
                <ArrowLeft size={13} />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Module Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {GUIDE_MODULES.map((mod) => {
          const Icon = mod.icon;
          const isSelected = mod.id === activeModule.id;
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => setSelectedModuleId(mod.id)}
              className={`dz-card p-4 text-right space-y-2 transition ${
                isSelected
                  ? "border-sky-500/60 bg-[#11161d] ring-1 ring-sky-500/30"
                  : "hover:border-[#2c2c2c]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border ${
                    ACCENT_STYLES[mod.accent]
                  }`}
                >
                  <Icon size={16} />
                </span>
                <span className="text-[11px] font-mono text-zinc-500">
                  #{mod.step}
                </span>
              </div>
              <div className="text-xs font-bold text-white">{mod.title}</div>
              <div className="text-[11px] text-zinc-400">{mod.badge}</div>
            </button>
          );
        })}
      </div>

      {/* Focused Step-by-Step Card (No Images, Expressive UI Diagram) */}
      <section className="dz-card p-5 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1b1b1b] pb-3">
            <div className="flex items-center gap-2.5">
              <span
                className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border ${
                  ACCENT_STYLES[activeModule.accent]
                }`}
              >
                <ActiveIcon size={18} />
              </span>
              <div>
                <div className="text-[11px] text-zinc-500 font-mono">
                  المرحلة {activeModule.step} • {activeModule.badge}
                </div>
                <h3 className="text-base font-bold text-white">
                  {activeModule.title}
                </h3>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigateTab?.(activeModule.id)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#282828] bg-[#111] hover:bg-[#191919] px-3.5 py-2 text-xs font-semibold text-white transition"
            >
              فتح القسم
              <ArrowLeft size={14} />
            </button>
          </div>

          <p className="text-xs text-zinc-300 leading-relaxed">
            {activeModule.overview}
          </p>

          <div className="space-y-2.5">
            <div className="text-xs font-bold text-white flex items-center gap-1.5">
              <BookOpen size={14} className="text-sky-400" />
              الخطوات التفصيلية:
            </div>
            <ol className="space-y-2">
              {activeModule.steps.map((stepText, idx) => (
                <li
                  key={stepText}
                  className="flex items-start gap-3 rounded-xl border border-[#1a1a1a] bg-[#090909] px-3.5 py-2.5 text-xs text-zinc-300"
                >
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1a1a1a] text-[11px] font-mono font-bold text-sky-400">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{stepText}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="space-y-1.5 pt-1">
            {activeModule.tips.map((tip) => (
              <div
                key={tip}
                className="flex items-start gap-2 text-[11px] text-emerald-300/90"
              >
                <CheckCircle2 size={14} className="shrink-0 mt-0.5" />
                <span>{tip}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Expressive Visual Diagram Panel */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-[#202020] bg-[#070707] p-4 space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-[#181818] pb-2.5">
              <span className="text-xs font-bold text-white">
                {activeModule.mockup.header}
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400">
                <ShieldCheck size={12} />
                جاهز للتشغيل
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {activeModule.mockup.chips.map((chip) => (
                <span
                  key={chip}
                  className="rounded-md border border-[#232323] bg-[#111] px-2.5 py-1 text-[10px] text-zinc-300"
                >
                  {chip}
                </span>
              ))}
            </div>

            <div className="space-y-2 pt-1">
              {activeModule.mockup.rows.map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between rounded-xl border border-[#191919] bg-[#0d0d0d] px-3 py-2.5 text-xs"
                >
                  <span className="text-zinc-400">{row.label}</span>
                  <span className="font-semibold text-white">{row.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#161616] text-[10px] text-zinc-400">
            <div className="rounded-lg bg-[#0d0d0d] border border-[#1a1a1a] p-2 flex items-center gap-1.5">
              <Layers size={13} className="text-sky-400 shrink-0" />
              <span className="truncate">جرد مترابط</span>
            </div>
            <div className="rounded-lg bg-[#0d0d0d] border border-[#1a1a1a] p-2 flex items-center gap-1.5">
              <Printer size={13} className="text-emerald-400 shrink-0" />
              <span className="truncate">فواتير</span>
            </div>
            <div className="rounded-lg bg-[#0d0d0d] border border-[#1a1a1a] p-2 flex items-center gap-1.5">
              <FileSpreadsheet size={13} className="text-amber-400 shrink-0" />
              <span className="truncate">CSV / JSON</span>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Reference Strip (KPIs Meaning) */}
      <section className="dz-card p-5 space-y-3">
        <h3 className="text-sm font-bold text-white">
          مرجع سريع لمعاني المؤشرات الأساسية
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="rounded-xl border border-[#1c1c1c] bg-[#090909] p-3.5 space-y-1">
            <div className="flex items-center gap-2 font-bold text-sky-400">
              <TrendingUp size={15} /> إجمالي المبيعات
            </div>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              مجموع قيم الفواتير المسجلة بعد الخصومات، ويمكن فحصه حسب اليوم أو
              الشهر أو السنة.
            </p>
          </div>
          <div className="rounded-xl border border-[#1c1c1c] bg-[#090909] p-3.5 space-y-1">
            <div className="flex items-center gap-2 font-bold text-emerald-400">
              <Wallet size={15} /> صافي الأرباح
            </div>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              يعكس العائد الفعلي بعد خصم تكلفة البضاعة المباعة والخصومات
              الممنوحة.
            </p>
          </div>
          <div className="rounded-xl border border-[#1c1c1c] bg-[#090909] p-3.5 space-y-1">
            <div className="flex items-center gap-2 font-bold text-amber-400">
              <Landmark size={15} /> مستحقات الموردين
            </div>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              إجمالي المبالغ المتبقية على فواتير التوريد التي لم تُسدّد بالكامل
              بعد.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ & Troubleshooting */}
      <section className="dz-card p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <HelpCircle size={16} className="text-sky-400" />
          أسئلة شائعة واستكشاف الأخطاء
        </div>
        <div className="space-y-2.5">
          {FAQ_ITEMS.map((faq) => (
            <div
              key={faq.q}
              className="rounded-xl border border-[#1b1b1b] bg-[#090909] p-4 space-y-1.5"
            >
              <div className="text-xs font-bold text-white flex items-center gap-2">
                <AlertTriangle size={14} className="text-amber-400 shrink-0" />
                {faq.q}
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed pr-6">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
