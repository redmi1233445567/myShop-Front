"use client";

import { IceCreamCone } from "lucide-react";

export default function Footer({
  brandName = "المتقين",
  handle = "HmadaRedmi",
  year = 2026,
  className = "",
}) {
  return (
    <footer
      dir="rtl"
      className={`dz-card mt-auto px-4 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-400 animate-dz-up ${className}`}
    >
      {/* حقوق الملكية */}
      <div className="flex flex-wrap items-center gap-1.5 text-center sm:text-right">
        <span className="font-mono text-zinc-500">©</span>
        <span>{year}</span>
        <span className="font-semibold text-zinc-200">{brandName}</span>
        <span className="text-zinc-600">•</span>
        <span className="text-zinc-500">جميع الحقوق محفوظة</span>
      </div>

      {/* الناحية التانية: i scream + لوجو آيس كريم */}
      <div
        dir="ltr"
        className="group inline-flex items-center gap-2 rounded-xl border border-[#222] bg-[#090909] px-3 py-1.5 text-zinc-300 hover:border-sky-500/35 hover:text-white transition"
        title={handle}
      >
        <span className="font-mono text-[11px] tracking-wide">i scream</span>
        <IceCreamCone
          size={15}
          className="text-pink-400 group-hover:text-sky-400 group-hover:rotate-12 transition-all duration-200"
        />
      </div>
    </footer>
  );
}
