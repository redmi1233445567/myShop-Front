"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, Plus, Printer, Search, X } from "lucide-react";

function formatDateInput(date) {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatDisplayDate(value) {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value).slice(0, 10);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatSlashDate(isoDate) {
  if (!isoDate) return "";
  const [y, m, d] = isoDate.split("-");
  if (!y || !m || !d) return isoDate;
  return `${m}/${d}/${y}`;
}

function getSaleItems(sale) {
  if (Array.isArray(sale?.items) && sale.items.length > 0) {
    return sale.items.map((it) => {
      const qty = Number(it.quantity || 0);
      const sellPrice = Number(it.sellPrice || 0);
      const costPrice = Number(it.costPrice || 0);
      const total =
        it.total !== undefined ? Number(it.total || 0) : qty * sellPrice;
      const profit =
        it.profit !== undefined
          ? Number(it.profit || 0)
          : (sellPrice - costPrice) * qty;

      return {
        productId: it.productId,
        productName: it.productName || it.productId?.name || "صنف",
        quantity: qty,
        sellPrice,
        costPrice,
        total,
        profit,
      };
    });
  }

  if (sale?.productName) {
    return [
      {
        productId: sale.productId,
        productName: sale.productName,
        quantity: Number(sale.quantity || 0),
        sellPrice: Number(sale.sellPrice || 0),
        costPrice: Number(sale.costPrice || 0),
        total: Number(sale.totalAmount || 0),
        profit: Number(sale.profit || 0),
      },
    ];
  }

  return [];
}

function getSaleProductsLabel(sale) {
  const items = getSaleItems(sale);
  if (items.length === 0) return "-";
  if (items.length === 1) {
    return `${items[0].productName} × ${items[0].quantity}`;
  }
  return `${items[0].productName} + ${items.length - 1} أصناف`;
}

function getSaleTotalQty(sale) {
  const items = getSaleItems(sale);
  if (items.length > 0) {
    return items.reduce((sum, it) => sum + Number(it.quantity || 0), 0);
  }
  return Number(sale?.quantity || 0);
}

function getSaleProfit(sale) {
  if (sale?.totalProfit !== undefined && sale?.totalProfit !== null) {
    return Number(sale.totalProfit || 0);
  }
  if (sale?.profit !== undefined && sale?.profit !== null) {
    return Number(sale.profit || 0);
  }
  const items = getSaleItems(sale);
  return items.reduce((sum, it) => sum + Number(it.profit || 0), 0);
}

export default function SalesSection({
  sales = [],
  period = "day",
  value = "",
  summary = {},
  onPeriodChange,
  onValueChange,
  onOpenSaleModal,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [todayIso, setTodayIso] = useState("");
  const [yesterdayIso, setYesterdayIso] = useState("");
  const [invoiceSale, setInvoiceSale] = useState(null);

  useEffect(() => {
    const now = new Date();
    const today = formatDateInput(now);
    const yesterday = formatDateInput(
      new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1)
    );
    setTodayIso(today);
    setYesterdayIso(yesterday);
  }, []);

  const filteredSales = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return (sales || []).filter((s) => {
      if (period === "day" && value) {
        if (formatDisplayDate(s.saleDate || s.createdAt) !== value)
          return false;
      } else if (period === "month" && value) {
        if (formatDisplayDate(s.saleDate || s.createdAt).slice(0, 7) !== value)
          return false;
      } else if (period === "year" && value) {
        if (formatDisplayDate(s.saleDate || s.createdAt).slice(0, 4) !== value)
          return false;
      }

      if (!q) return true;
      const itemsText = getSaleItems(s)
        .map((it) => it.productName)
        .join(" ");
      const hay = `${s.invoiceNumber || ""} ${itemsText} ${
        s.customerName || ""
      } ${s.paymentMethod || ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [sales, period, value, searchTerm]);

  const computedSummary = useMemo(() => {
    const totalRevenue = filteredSales.reduce(
      (sum, s) => sum + Number(s.totalAmount || 0),
      0
    );
    const totalProfit = filteredSales.reduce(
      (sum, s) => sum + getSaleProfit(s),
      0
    );
    const totalDiscount = filteredSales.reduce(
      (sum, s) => sum + Number(s.discount || 0),
      0
    );
    return {
      totalRevenue: summary?.totalRevenue ?? totalRevenue,
      totalProfit: summary?.totalProfit ?? totalProfit,
      invoicesCount: summary?.invoicesCount ?? filteredSales.length,
      totalDiscount: summary?.totalDiscount ?? totalDiscount,
    };
  }, [filteredSales, summary]);

  function exportCSV() {
    const headers = [
      "رقم الفاتورة",
      "التاريخ",
      "المنتجات",
      "العميل",
      "الدفع",
      "الكمية",
      "الخصم",
      "الإجمالي",
      "الربح",
    ];
    const rows = filteredSales.map((s) => {
      const itemsText = getSaleItems(s)
        .map((it) => `${it.productName} (${it.quantity})`)
        .join(" | ");
      return [
        s.invoiceNumber || "",
        formatDisplayDate(s.saleDate || s.createdAt),
        itemsText,
        s.customerName || "عميل نقدي",
        s.paymentMethod || "كاش",
        getSaleTotalQty(s),
        Number(s.discount || 0),
        Number(s.totalAmount || 0),
        getSaleProfit(s),
      ];
    });

    const csv =
      "\uFEFF" +
      [headers, ...rows]
        .map((r) =>
          r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")
        )
        .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dar-alzain-sales-${period}-${value || "all"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const periodLabel =
    period === "day"
      ? `مبيعات يوم ${value || todayIso}`
      : period === "month"
      ? `مبيعات شهر ${value || todayIso.slice(0, 7)}`
      : period === "year"
      ? `مبيعات سنة ${value || todayIso.slice(0, 4)}`
      : "جميع عمليات البيع";

  const invoiceItems = invoiceSale ? getSaleItems(invoiceSale) : [];
  const invoiceSubtotal = invoiceItems.reduce(
    (sum, it) => sum + Number(it.total || 0),
    0
  );

  return (
    <div dir="rtl" className="space-y-4 animate-dz-up">
      {/* Top Toolbar Card */}
      <div className="dz-card px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[260px]">
          <button
            type="button"
            onClick={onOpenSaleModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-zinc-200 text-black px-4 py-2 text-xs font-bold transition shrink-0"
          >
            <Plus size={15} /> تسجيل بيع
          </button>

          <button
            type="button"
            onClick={exportCSV}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#242424] bg-[#0e0e0e] hover:bg-[#161616] text-zinc-200 px-3.5 py-2 text-xs font-medium transition shrink-0"
          >
            <Download size={14} /> CSV
          </button>

          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search
              size={14}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500"
            />
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="بحث برقم الفاتورة، المنتج، العميل..."
              className="w-full rounded-xl border border-[#222] bg-[#090909] pr-9 pl-3 py-2 text-xs text-white placeholder:text-zinc-600 outline-none focus:border-sky-500 transition"
            />
          </div>
        </div>

        <div className="inline-flex items-center rounded-xl border border-[#222] bg-[#090909] p-1 gap-1 shrink-0">
          {[
            { id: "day", label: "يومي" },
            { id: "month", label: "شهري" },
            { id: "year", label: "سنوي" },
            { id: "all", label: "كل العمليات" },
          ].map((tab) => {
            const active = period === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  const nextVal =
                    tab.id === "day"
                      ? todayIso
                      : tab.id === "month"
                      ? (todayIso || "").slice(0, 7)
                      : tab.id === "year"
                      ? (todayIso || "").slice(0, 4)
                      : "";
                  onPeriodChange?.(tab.id, nextVal);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                  active
                    ? "bg-white text-black shadow-xs"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Date Selector Bar */}
      <div className="dz-card px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-xs font-semibold text-zinc-300">
            {period === "day"
              ? "اختر اليوم:"
              : period === "month"
              ? "اختر الشهر:"
              : period === "year"
              ? "اختر السنة:"
              : "نطاق العرض:"}
          </span>

          {period === "day" && (
            <>
              <div className="relative">
                <input
                  type="date"
                  value={value || todayIso}
                  onChange={(e) => onValueChange?.(e.target.value)}
                  className="rounded-lg border border-[#252525] bg-[#0b0b0b] px-3 py-1.5 text-xs text-white font-mono outline-none focus:border-sky-500"
                />
              </div>

              <button
                type="button"
                onClick={() => onValueChange?.(todayIso)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  (value || todayIso) === todayIso
                    ? "bg-[#0070f3] text-white"
                    : "border border-[#242424] bg-[#101010] text-zinc-300 hover:text-white"
                }`}
              >
                اليوم
              </button>

              <button
                type="button"
                onClick={() => onValueChange?.(yesterdayIso)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  value === yesterdayIso
                    ? "bg-[#0070f3] text-white"
                    : "border border-[#242424] bg-[#101010] text-zinc-300 hover:text-white"
                }`}
              >
                أمس
              </button>
            </>
          )}

          {period === "month" && (
            <input
              type="month"
              value={value || (todayIso || "").slice(0, 7)}
              onChange={(e) => onValueChange?.(e.target.value)}
              className="rounded-lg border border-[#252525] bg-[#0b0b0b] px-3 py-1.5 text-xs text-white font-mono outline-none focus:border-sky-500"
            />
          )}

          {period === "year" && (
            <input
              type="number"
              min="2020"
              max="2099"
              value={value || (todayIso || "").slice(0, 4)}
              onChange={(e) => onValueChange?.(e.target.value)}
              className="w-28 rounded-lg border border-[#252525] bg-[#0b0b0b] px-3 py-1.5 text-xs text-white font-mono outline-none focus:border-sky-500"
            />
          )}
        </div>

        <div className="text-xs text-zinc-400 font-medium">
          {periodLabel}
          {period === "day" && value && (
            <span className="text-zinc-600 mr-2 font-mono text-[11px]">
              ({formatSlashDate(value)})
            </span>
          )}
        </div>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <div className="dz-card p-4 space-y-2 text-right">
          <div className="text-xs text-zinc-400">إجمالي المبيعات</div>
          <div dir="ltr" className="text-2xl font-bold text-white text-right">
            {Number(computedSummary.totalRevenue || 0).toLocaleString()}{" "}
            <span className="text-sm font-semibold">ج.م</span>
          </div>
        </div>

        <div className="dz-card p-4 space-y-2 text-right">
          <div className="text-xs text-zinc-400">صافي الربح</div>
          <div
            dir="ltr"
            className="text-2xl font-bold text-emerald-400 text-right"
          >
            {Number(computedSummary.totalProfit || 0).toLocaleString()}{" "}
            <span className="text-sm font-semibold">ج.م</span>
          </div>
        </div>

        <div className="dz-card p-4 space-y-2 text-right">
          <div className="text-xs text-zinc-400">عدد الفواتير</div>
          <div className="text-2xl font-bold text-sky-400">
            {Number(computedSummary.invoicesCount || 0).toLocaleString()}
          </div>
        </div>

        <div className="dz-card p-4 space-y-2 text-right">
          <div className="text-xs text-zinc-400">إجمالي الخصومات</div>
          <div
            dir="ltr"
            className="text-2xl font-bold text-amber-400 text-right"
          >
            {Number(computedSummary.totalDiscount || 0).toLocaleString()}{" "}
            <span className="text-sm font-semibold">ج.م</span>
          </div>
        </div>
      </div>

      {/* Sales Table */}
      <div className="dz-card overflow-x-auto">
        <table className="w-full text-xs text-right min-w-[820px]">
          <thead className="border-b border-[#1c1c1c] text-zinc-400 bg-[#0b0b0b]">
            <tr>
              <th className="px-4 py-3.5 font-medium">رقم الفاتورة</th>
              <th className="px-4 py-3.5 font-medium">التاريخ</th>
              <th className="px-4 py-3.5 font-medium">المنتجات</th>
              <th className="px-4 py-3.5 font-medium">العميل</th>
              <th className="px-4 py-3.5 font-medium">الدفع</th>
              <th className="px-4 py-3.5 font-medium">الكمية</th>
              <th className="px-4 py-3.5 font-medium">الخصم</th>
              <th className="px-4 py-3.5 font-medium">الإجمالي</th>
              <th className="px-4 py-3.5 font-medium">الربح</th>
              <th className="px-4 py-3.5 font-medium">فاتورة</th>
            </tr>
          </thead>
          <tbody>
            {filteredSales.map((s) => {
              const discount = Number(s.discount || 0);
              const profit = getSaleProfit(s);
              const total = Number(s.totalAmount || 0);
              const qty = getSaleTotalQty(s);
              const productsLabel = getSaleProductsLabel(s);

              return (
                <tr
                  key={s._id}
                  className="border-b border-[#151515] hover:bg-white/[0.025] transition"
                >
                  <td className="px-4 py-3.5 font-mono text-sky-400 font-semibold">
                    {s.invoiceNumber}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-zinc-400">
                    {formatDisplayDate(s.saleDate || s.createdAt)}
                  </td>
                  <td className="px-4 py-3.5 font-bold text-white">
                    {productsLabel}
                  </td>
                  <td className="px-4 py-3.5 text-zinc-300">
                    {s.customerName || "عميل نقدي"}
                  </td>
                  <td className="px-4 py-3.5 text-zinc-400">
                    {s.paymentMethod || "كاش"}
                  </td>
                  <td className="px-4 py-3.5 font-bold text-white">{qty}</td>
                  <td className="px-4 py-3.5">
                    {discount > 0 ? (
                      <span dir="ltr" className="text-amber-400 font-semibold">
                        {discount.toLocaleString()} ج.م
                      </span>
                    ) : (
                      <span className="text-zinc-600">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 font-bold text-white">
                    <span dir="ltr">{total.toLocaleString()} ج.م</span>
                  </td>
                  <td className="px-4 py-3.5 font-semibold">
                    <span
                      dir="ltr"
                      className={
                        profit >= 0 ? "text-emerald-400" : "text-red-400"
                      }
                    >
                      {profit >= 0
                        ? `+${profit.toLocaleString()}`
                        : profit.toLocaleString()}{" "}
                      ج.م
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => setInvoiceSale(s)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#242424] bg-[#101010] hover:bg-[#191919] px-3 py-1.5 text-xs text-zinc-200 transition"
                    >
                      <Printer size={12} /> طباعة
                    </button>
                  </td>
                </tr>
              );
            })}

            {filteredSales.length === 0 && (
              <tr>
                <td
                  colSpan={10}
                  className="px-4 py-10 text-center text-zinc-500"
                >
                  لا توجد عمليات بيع مطابقة للفلتر المحدد.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Printable Invoice Modal */}
      {invoiceSale && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setInvoiceSale(null)}
        >
          <div
            className="dz-card w-full max-w-md p-6 space-y-4 text-right"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#1f1f1f] pb-3">
              <div>
                <div className="text-sm font-bold text-white">
                  فاتورة بيع — دار الزين
                </div>
                <div className="text-xs font-mono text-sky-400">
                  {invoiceSale.invoiceNumber}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInvoiceSale(null)}
                className="h-8 w-8 rounded-lg border border-[#262626] bg-[#111] flex items-center justify-center text-zinc-400 hover:text-white"
              >
                <X size={15} />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-zinc-500">التاريخ:</span>
                <span className="font-mono text-white">
                  {formatDisplayDate(
                    invoiceSale.saleDate || invoiceSale.createdAt
                  )}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">العميل:</span>
                <span className="text-white">
                  {invoiceSale.customerName || "عميل نقدي"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">طريقة الدفع:</span>
                <span className="text-white">
                  {invoiceSale.paymentMethod || "كاش"}
                </span>
              </div>

              <div className="pt-2 space-y-1.5">
                <div className="text-zinc-400 font-semibold">الأصناف:</div>
                <div className="rounded-xl border border-[#1d1d1d] bg-[#090909] divide-y divide-[#161616]">
                  {invoiceItems.map((it, idx) => (
                    <div
                      key={`${it.productId || it.productName}-${idx}`}
                      className="px-3 py-2 flex items-center justify-between gap-2"
                    >
                      <span className="text-white">
                        {it.productName} × {it.quantity}
                      </span>
                      <span className="text-zinc-300 font-mono num-ltr">
                        {Number(it.total || 0).toLocaleString()} ج.م
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-between pt-1">
                <span className="text-zinc-500">إجمالي الكمية:</span>
                <span className="text-white font-semibold">
                  {getSaleTotalQty(invoiceSale)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">المجموع الفرعي:</span>
                <span className="text-zinc-300 font-mono num-ltr">
                  {Number(
                    invoiceSale.subtotal ?? invoiceSubtotal
                  ).toLocaleString()}{" "}
                  ج.م
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">الخصم:</span>
                <span className="text-amber-400 font-mono num-ltr">
                  {Number(invoiceSale.discount || 0).toLocaleString()} ج.م
                </span>
              </div>
              <div className="flex justify-between border-t border-[#1e1e1e] pt-2 text-sm font-bold">
                <span className="text-white">الإجمالي:</span>
                <span className="text-emerald-400 font-mono num-ltr">
                  {Number(invoiceSale.totalAmount || 0).toLocaleString()} ج.م
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setInvoiceSale(null)}
                className="rounded-xl border border-[#262626] bg-[#111] px-4 py-2 text-xs text-zinc-300"
              >
                إغلاق
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0070f3] hover:bg-blue-500 px-4 py-2 text-xs font-semibold text-white"
              >
                <Printer size={14} /> طباعة الفاتورة
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
