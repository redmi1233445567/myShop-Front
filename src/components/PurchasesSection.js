"use client";

import { useMemo, useState } from "react";
import {
  Clock,
  CheckCircle2,
  ShoppingCart,
  UserPlus,
  FilePlus2,
  Trash2,
  Wallet,
  Eye,
  Database,
  Download,
  Upload,
  RotateCcw,
  X,
} from "lucide-react";

function formatDate(value) {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value).slice(0, 10);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function getSupplierId(purchase) {
  if (!purchase?.supplierId) return "";
  return typeof purchase.supplierId === "object"
    ? String(purchase.supplierId._id || "")
    : String(purchase.supplierId);
}

function getSupplierName(purchase, suppliersMap) {
  if (purchase?.supplierId && typeof purchase.supplierId === "object") {
    return purchase.supplierId.name || "-";
  }
  return suppliersMap[getSupplierId(purchase)]?.name || "-";
}

function getStatusBadge(status, remaining) {
  if (status === "خالص" || Number(remaining || 0) <= 0) {
    return {
      label: "خالص",
      cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/35",
    };
  }
  if (status === "دفع جزئي") {
    return {
      label: "دفع جزئي",
      cls: "bg-amber-500/15 text-amber-400 border-amber-500/35",
    };
  }
  return {
    label: status || "آجل",
    cls: "bg-rose-500/15 text-rose-400 border-rose-500/35",
  };
}

export default function PurchasesSection({
  suppliers = [],
  purchases = [],
  onOpenSupplierModal,
  onOpenPurchaseModal,
  onSelectPurchasePayment,
  onDeleteSupplier,
  onExportBackup,
  onImportBackup,
  onResetAllData,
}) {
  const [supplierFilter, setSupplierFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [detailsPurchase, setDetailsPurchase] = useState(null);

  const suppliersMap = useMemo(
    () => Object.fromEntries(suppliers.map((s) => [String(s._id), s])),
    [suppliers]
  );

  const totals = useMemo(() => {
    const totalPurchased = purchases.reduce(
      (sum, p) => sum + Number(p.totalAmount || 0),
      0
    );
    const totalPaid = purchases.reduce(
      (sum, p) => sum + Number(p.paidAmount || 0),
      0
    );
    const totalRemaining = purchases.reduce(
      (sum, p) => sum + Number(p.remainingAmount || 0),
      0
    );
    return {
      totalPurchased:
        totalPurchased ||
        suppliers.reduce((s, x) => s + Number(x.totalPurchased || 0), 0),
      totalPaid:
        totalPaid ||
        suppliers.reduce((s, x) => s + Number(x.totalPaid || 0), 0),
      totalRemaining:
        totalRemaining ||
        suppliers.reduce((s, x) => s + Number(x.totalRemaining || 0), 0),
    };
  }, [purchases, suppliers]);

  const filteredPurchases = useMemo(() => {
    return (purchases || []).filter((p) => {
      if (supplierFilter !== "all" && getSupplierId(p) !== supplierFilter) {
        return false;
      }
      const rem = Number(p.remainingAmount || 0);
      const st = p.status || (rem <= 0 ? "خالص" : "آجل");
      if (statusFilter !== "all" && st !== statusFilter) return false;
      return true;
    });
  }, [purchases, supplierFilter, statusFilter]);

  function handleFileInput(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "{}"));
        onImportBackup?.(parsed);
      } catch {
        window.alert("ملف JSON غير صالح");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  return (
    <div dir="rtl" className="space-y-5 animate-dz-up">
      {/* Top 3 KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="dz-card-alert p-4 flex items-center justify-between gap-3">
          <div className="text-right min-w-0">
            <div className="text-xs text-zinc-400">
              المتبقي عليك (المديونية)
            </div>
            <div className="text-2xl font-bold text-amber-400 mt-1 num-ltr">
              {Number(totals.totalRemaining || 0).toLocaleString()} ج.م
            </div>
          </div>
          <div className="h-10 w-10 rounded-xl border border-amber-500/30 bg-amber-500/10 flex items-center justify-center text-amber-400 shrink-0">
            <Clock size={18} />
          </div>
        </div>

        <div className="dz-card p-4 flex items-center justify-between gap-3">
          <div className="text-right min-w-0">
            <div className="text-xs text-zinc-400">إجمالي المدفوع للموردين</div>
            <div className="text-2xl font-bold text-emerald-400 mt-1 num-ltr">
              {Number(totals.totalPaid || 0).toLocaleString()} ج.م
            </div>
          </div>
          <div className="h-10 w-10 rounded-xl border border-emerald-500/30 bg-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0">
            <CheckCircle2 size={18} />
          </div>
        </div>

        <div className="dz-card p-4 flex items-center justify-between gap-3">
          <div className="text-right min-w-0">
            <div className="text-xs text-zinc-400">
              إجمالي المشتريات (التوريدات)
            </div>
            <div className="text-2xl font-bold text-white mt-1 num-ltr">
              {Number(totals.totalPurchased || 0).toLocaleString()} ج.م
            </div>
          </div>
          <div className="h-10 w-10 rounded-xl border border-sky-500/30 bg-sky-500/10 flex items-center justify-center text-sky-400 shrink-0">
            <ShoppingCart size={18} />
          </div>
        </div>
      </div>

      {/* Suppliers Directory Header & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-right">
          <h2 className="text-sm font-bold text-white">
            دليل الموردين وحساباتهم
          </h2>
          <p className="text-[11px] text-zinc-500">
            إجمالي المشتريات والمدفوع والمتبقي لكل مورد لحظياً
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenSupplierModal}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#262626] bg-[#101010] hover:bg-[#171717] text-zinc-200 px-3.5 py-2 text-xs font-semibold transition"
          >
            <UserPlus size={14} /> إضافة مورد
          </button>
          <button
            type="button"
            onClick={onOpenPurchaseModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-zinc-200 text-black px-4 py-2 text-xs font-bold transition"
          >
            <FilePlus2 size={14} /> فاتورة توريد جديدة
          </button>
        </div>
      </div>

      {/* Suppliers Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {suppliers.map((s) => (
          <div
            key={s._id}
            className="dz-card p-4 space-y-3.5 text-right hover:border-[#2c2c2c]"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1 text-right min-w-0">
                {s.specialty && (
                  <span className="inline-block rounded-md border border-sky-500/30 bg-[#0b192c] px-2.5 py-0.5 text-[11px] font-semibold text-sky-300">
                    {s.specialty}
                  </span>
                )}
                <div className="text-sm font-bold text-white truncate">
                  {s.name}
                </div>
                {s.phone && (
                  <div className="text-[11px] font-mono text-zinc-400 num-ltr">
                    {s.phone}
                  </div>
                )}
                {s.address && (
                  <div className="text-[11px] text-zinc-500">{s.address}</div>
                )}
              </div>

              <button
                type="button"
                onClick={() => onDeleteSupplier?.(s)}
                className="h-7 w-7 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10 flex items-center justify-center transition shrink-0"
                title="حذف المورد"
              >
                <Trash2 size={14} />
              </button>
            </div>

            <div className="border-t border-[#191919] pt-3 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-[#1d1d1d] bg-[#090909] px-2 py-2.5">
                <div className="text-[10px] text-zinc-500">المتبقي</div>
                <div className="text-xs font-bold text-amber-400 mt-1 num-ltr">
                  {Number(s.totalRemaining || 0).toLocaleString()}
                </div>
              </div>
              <div className="rounded-xl border border-[#1d1d1d] bg-[#090909] px-2 py-2.5">
                <div className="text-[10px] text-zinc-500">المدفوع</div>
                <div className="text-xs font-bold text-emerald-400 mt-1 num-ltr">
                  {Number(s.totalPaid || 0).toLocaleString()}
                </div>
              </div>
              <div className="rounded-xl border border-[#1d1d1d] bg-[#090909] px-2 py-2.5">
                <div className="text-[10px] text-zinc-500">المشتريات</div>
                <div className="text-xs font-bold text-white mt-1 num-ltr">
                  {Number(s.totalPurchased || 0).toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Purchases Invoices Table Card */}
      <div className="dz-card overflow-hidden">
        <div className="px-4 py-3.5 border-b border-[#1b1b1b] flex flex-wrap items-center justify-between gap-3">
          <div className="text-right">
            <h3 className="text-sm font-bold text-white">
              سجل فواتير التوريد والدفعات الجزئية
            </h3>
            <p className="text-[11px] text-zinc-500">
              اضغط "تسجيل دفعة" لسداد جزء من الفاتورة أو "التفاصيل" لمراجعة سجل
              الدفعات
            </p>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={supplierFilter}
              onChange={(e) => setSupplierFilter(e.target.value)}
              className="rounded-lg border border-[#242424] bg-[#0a0a0a] px-3 py-1.5 text-xs text-zinc-200 outline-none focus:border-sky-500"
            >
              <option value="all">كل الموردين</option>
              {suppliers.map((s) => (
                <option key={s._id} value={String(s._id)}>
                  {s.name}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-[#242424] bg-[#0a0a0a] px-3 py-1.5 text-xs text-zinc-200 outline-none focus:border-sky-500"
            >
              <option value="all">كل الحالات</option>
              <option value="خالص">خالص</option>
              <option value="دفع جزئي">دفع جزئي</option>
              <option value="آجل">آجل</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right min-w-[840px]">
            <thead className="border-b border-[#1b1b1b] text-zinc-400 bg-[#0a0a0a]">
              <tr>
                <th className="px-4 py-3 font-medium">رقم الفاتورة</th>
                <th className="px-4 py-3 font-medium">التاريخ</th>
                <th className="px-4 py-3 font-medium">المورد</th>
                <th className="px-4 py-3 font-medium">الأصناف</th>
                <th className="px-4 py-3 font-medium">الإجمالي</th>
                <th className="px-4 py-3 font-medium">المدفوع</th>
                <th className="px-4 py-3 font-medium">المتبقي</th>
                <th className="px-4 py-3 font-medium">الحالة</th>
                <th className="px-4 py-3 font-medium">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filteredPurchases.map((p) => {
                const rem = Number(p.remainingAmount || 0);
                const badge = getStatusBadge(p.status, rem);
                const itemsCount = Array.isArray(p.items) ? p.items.length : 0;

                return (
                  <tr
                    key={p._id}
                    className="border-b border-[#151515] hover:bg-white/[0.02] transition"
                  >
                    <td className="px-4 py-3.5 font-mono text-sky-400 font-semibold">
                      {p.invoiceNumber}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-zinc-400">
                      {formatDate(p.purchaseDate || p.createdAt)}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-white">
                      {getSupplierName(p, suppliersMap)}
                    </td>
                    <td className="px-4 py-3.5 text-zinc-400">
                      {itemsCount > 0 ? `${itemsCount} صنف` : "-"}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-white">
                      <span className="num-ltr">
                        {Number(p.totalAmount || 0).toLocaleString()} ج.م
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-emerald-400">
                      <span className="num-ltr">
                        {Number(p.paidAmount || 0).toLocaleString()} ج.م
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-amber-400">
                      <span className="num-ltr">
                        {rem.toLocaleString()} ج.م
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-block rounded-md border px-2.5 py-0.5 text-[11px] font-semibold ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setDetailsPurchase(p)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#252525] bg-[#101010] hover:bg-[#191919] px-2.5 py-1.5 text-[11px] text-zinc-200 transition"
                        >
                          <Eye size={12} /> التفاصيل
                        </button>
                        {rem > 0 && (
                          <button
                            type="button"
                            onClick={() => onSelectPurchasePayment?.(p)}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-2.5 py-1.5 text-[11px] font-semibold text-white transition"
                          >
                            <Wallet size={12} /> تسجيل دفعة
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredPurchases.length === 0 && (
                <tr>
                  <td
                    colSpan={9}
                    className="px-4 py-10 text-center text-zinc-500"
                  >
                    لا توجد فواتير توريد مطابقة للفلتر الحالي.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Backup & Restore Bar */}
      <div className="dz-card px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-right">
          <Database size={18} className="text-sky-400 shrink-0" />
          <div>
            <div className="text-sm font-bold text-white">
              النسخ الاحتياطي وتصدير البيانات الكامل
            </div>
            <div className="text-[11px] text-zinc-500">
              يشمل الأقسام المتداخلة، المنتجات، الموردين، فواتير التوريد وسجل
              الدفعات، وعمليات البيع
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onExportBackup}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0070f3] hover:bg-blue-500 px-3.5 py-2 text-xs font-semibold text-white transition"
          >
            <Download size={13} /> تحميل JSON
          </button>

          <label className="inline-flex items-center gap-1.5 rounded-xl border border-[#262626] bg-[#111] hover:bg-[#181818] px-3.5 py-2 text-xs font-semibold text-zinc-200 cursor-pointer transition">
            <Upload size={13} /> استعادة JSON
            <input
              type="file"
              accept="application/json"
              onChange={handleFileInput}
              className="hidden"
            />
          </label>

          <button
            type="button"
            onClick={onResetAllData}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/35 bg-red-500/10 hover:bg-red-500/20 px-3.5 py-2 text-xs font-semibold text-red-400 transition"
          >
            <RotateCcw size={13} /> إعادة ضبط
          </button>
        </div>
      </div>

      {/* Purchase Details Modal */}
      {detailsPurchase && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setDetailsPurchase(null)}
        >
          <div
            className="dz-card w-full max-w-lg p-5 space-y-4 text-right"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#1d1d1d] pb-3">
              <div className="text-right">
                <div className="text-sm font-bold text-white">
                  تفاصيل فاتورة التوريد — {detailsPurchase.invoiceNumber}
                </div>
                <div className="text-[11px] text-zinc-400">
                  المورد: {getSupplierName(detailsPurchase, suppliersMap)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDetailsPurchase(null)}
                className="h-8 w-8 rounded-lg border border-[#242424] bg-[#111] flex items-center justify-center text-zinc-400 hover:text-white"
              >
                <X size={15} />
              </button>
            </div>

            {Array.isArray(detailsPurchase.items) &&
              detailsPurchase.items.length > 0 && (
                <div className="space-y-1.5 text-xs">
                  <div className="text-zinc-400 font-semibold">الأصناف</div>
                  <div className="rounded-xl border border-[#1d1d1d] bg-[#090909] divide-y divide-[#161616]">
                    {detailsPurchase.items.map((it, i) => (
                      <div
                        key={i}
                        className="px-3 py-2 flex items-center justify-between"
                      >
                        <span className="text-white">
                          {it.productName || it.name || "صنف"} ×{" "}
                          {it.quantity || 1}
                        </span>
                        <span className="text-zinc-300 font-mono num-ltr">
                          {Number(
                            it.total ||
                              Number(it.quantity || 1) *
                                Number(it.costPrice || 0)
                          ).toLocaleString()}{" "}
                          ج.م
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            {Array.isArray(detailsPurchase.payments) &&
              detailsPurchase.payments.length > 0 && (
                <div className="space-y-1.5 text-xs">
                  <div className="text-zinc-400 font-semibold">سجل الدفعات</div>
                  <div className="rounded-xl border border-[#1d1d1d] bg-[#090909] divide-y divide-[#161616]">
                    {detailsPurchase.payments.map((pay, i) => (
                      <div
                        key={i}
                        className="px-3 py-2 flex items-center justify-between"
                      >
                        <span className="text-zinc-400 font-mono">
                          {formatDate(pay.date || pay.createdAt)}
                        </span>
                        <span className="text-emerald-400 font-semibold num-ltr">
                          {Number(pay.amount || 0).toLocaleString()} ج.م
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setDetailsPurchase(null)}
                className="rounded-xl border border-[#262626] bg-[#111] px-4 py-2 text-xs text-zinc-200"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
