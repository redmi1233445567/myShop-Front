"use client";

import { useEffect, useMemo, useState } from "react";
import { PackagePlus, RefreshCw, X } from "lucide-react";
import { apiRequest } from "@/lib/api";

function extractId(value) {
  if (!value) return "";
  if (typeof value === "object") return String(value._id || "");
  return String(value);
}

function buildAutoSku(productName = "", categoryLabel = "") {
  const catPrefix =
    categoryLabel
      .replace(/[^\u0621-\u064Aa-zA-Z0-9]/g, "")
      .slice(0, 3)
      .toUpperCase() || "PRD";
  const namePart =
    productName
      .replace(/[^\u0621-\u064Aa-zA-Z0-9]/g, "")
      .slice(0, 2)
      .toUpperCase() || "DZ";
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `DZ-${catPrefix}-${namePart}${randomDigits}`;
}

export default function ProductModal({
  isOpen,
  onClose,
  categories = [],
  defaultCategoryId = null,
  onSuccess,
}) {
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [costPrice, setCostPrice] = useState("");
  const [sellPrice, setSellPrice] = useState("");
  const [stock, setStock] = useState("0");
  const [minStock, setMinStock] = useState("5");
  const [colorsText, setColorsText] = useState("");
  const [sizesText, setSizesText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setError("");
    setName("");
    setSku("");
    setCostPrice("");
    setSellPrice("");
    setStock("0");
    setMinStock("5");
    setColorsText("");
    setSizesText("");

    if (defaultCategoryId) {
      setCategoryId(extractId(defaultCategoryId));
    } else if (categories.length > 0) {
      setCategoryId(extractId(categories[0]._id));
    } else {
      setCategoryId("");
    }
  }, [isOpen, defaultCategoryId, categories]);

  const categoryOptions = useMemo(() => {
    const byParent = {};
    for (const c of categories) {
      const pid = extractId(c.parentId) || "__root__";
      if (!byParent[pid]) byParent[pid] = [];
      byParent[pid].push(c);
    }
    const ordered = [];
    for (const root of byParent["__root__"] || []) {
      ordered.push({ id: String(root._id), label: root.name });
      for (const sub of byParent[String(root._id)] || []) {
        ordered.push({
          id: String(sub._id),
          label: `${root.name} ، ${sub.name}`,
        });
      }
    }
    return ordered;
  }, [categories]);

  const costNum = Number(costPrice || 0);
  const sellNum = Number(sellPrice || 0);
  const profit = sellNum - costNum;
  const margin = sellNum > 0 ? Math.round((profit / sellNum) * 100) : 0;

  if (!isOpen) return null;

  function handleBackdropClose() {
    if (submitting) return;
    onClose?.();
  }

  function handleGenerateSku() {
    const selectedCatOption = categoryOptions.find(
      (opt) => opt.id === categoryId
    );
    setSku(buildAutoSku(name, selectedCatOption?.label || ""));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("يرجى إدخال اسم المنتج");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const colors = colorsText
        .split(/[\/،,]/)
        .map((s) => s.trim())
        .filter(Boolean);
      const sizes = sizesText
        .split(/[\/،,]/)
        .map((s) => s.trim())
        .filter(Boolean);

      const selectedCatOption = categoryOptions.find(
        (opt) => opt.id === categoryId
      );
      const finalSku =
        sku.trim() || buildAutoSku(trimmedName, selectedCatOption?.label || "");

      const payload = {
        name: trimmedName,
        sku: finalSku,
        categoryId: categoryId || null,
        costPrice: Math.max(0, Number(costPrice || 0)),
        sellPrice: Math.max(0, Number(sellPrice || 0)),
        stock: Math.max(0, Math.floor(Number(stock || 0))),
        minStock: Math.max(0, Math.floor(Number(minStock || 0))),
        colors,
        sizes,
      };

      await apiRequest("/products", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      await onSuccess?.();
      onClose?.();
    } catch (err) {
      setError(err?.message || "حدث خطأ أثناء إضافة المنتج");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 animate-dz-up"
      onClick={handleBackdropClose}
    >
      <div
        className="dz-card w-full max-w-lg p-5 space-y-4 text-right max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#1b1b1b] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-[#0070f3]/15 border border-[#0070f3]/35 flex items-center justify-center text-sky-400">
              <PackagePlus size={16} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">إضافة منتج جديد</h2>
              <p className="text-[11px] text-zinc-500">
                تسجيل موديل جديد في المخزن مع الأسعار والألوان والمقاسات
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleBackdropClose}
            disabled={submitting}
            className="h-8 w-8 rounded-lg border border-[#242424] bg-[#111] flex items-center justify-center text-zinc-400 hover:text-white transition disabled:opacity-50"
            aria-label="إغلاق"
          >
            <X size={15} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-zinc-300 font-medium">
                اسم المنتج
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: عباية خليجي تطريز"
                autoFocus
                className="w-full rounded-xl border border-[#262626] bg-[#090909] px-3.5 py-2.5 text-white outline-none focus:border-sky-500 transition"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-zinc-300 font-medium">
                  الكود (SKU){" "}
                  <span className="text-zinc-500 font-normal">(تلقائي)</span>
                </label>
                <button
                  type="button"
                  onClick={handleGenerateSku}
                  className="inline-flex items-center gap-1 text-[11px] text-sky-400 hover:underline"
                >
                  <RefreshCw size={11} /> توليد كود
                </button>
              </div>
              <input
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="اتركه فارغاً للتوليد التلقائي"
                className="w-full rounded-xl border border-[#262626] bg-[#090909] px-3.5 py-2.5 text-white font-mono outline-none focus:border-sky-500 transition"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-zinc-300 font-medium">القسم</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-xl border border-[#262626] bg-[#090909] px-3.5 py-2.5 text-white outline-none focus:border-sky-500 transition"
            >
              <option value="">غير مصنف</option>
              {categoryOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="space-y-1.5">
              <label className="block text-zinc-300 font-medium">التكلفة</label>
              <input
                type="number"
                min="0"
                step="any"
                value={costPrice}
                onChange={(e) => setCostPrice(e.target.value)}
                placeholder="0"
                className="w-full rounded-xl border border-[#262626] bg-[#090909] px-3 py-2 text-white outline-none focus:border-sky-500 transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-zinc-300 font-medium">البيع</label>
              <input
                type="number"
                min="0"
                step="any"
                value={sellPrice}
                onChange={(e) => setSellPrice(e.target.value)}
                placeholder="0"
                className="w-full rounded-xl border border-[#262626] bg-[#090909] px-3 py-2 text-white outline-none focus:border-sky-500 transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-zinc-300 font-medium">الكمية</label>
              <input
                type="number"
                min="0"
                step="1"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full rounded-xl border border-[#262626] bg-[#090909] px-3 py-2 text-white outline-none focus:border-sky-500 transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-zinc-300 font-medium">
                حد التنبيه
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={minStock}
                onChange={(e) => setMinStock(e.target.value)}
                className="w-full rounded-xl border border-[#262626] bg-[#090909] px-3 py-2 text-white outline-none focus:border-sky-500 transition"
              />
            </div>
          </div>

          <div className="rounded-xl border border-[#1d1d1d] bg-[#080808] px-3.5 py-2.5 flex items-center justify-between text-xs">
            <span className="text-zinc-500">هامش الربح المتوقع</span>
            <span
              dir="ltr"
              className={`font-semibold ${
                profit >= 0 ? "text-emerald-400" : "text-red-400"
              }`}
            >
              {profit >= 0
                ? `+${profit.toLocaleString()}`
                : profit.toLocaleString()}{" "}
              ج.م ({margin}%)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-zinc-300 font-medium">الألوان</label>
              <input
                type="text"
                value={colorsText}
                onChange={(e) => setColorsText(e.target.value)}
                placeholder="أسود / كحلي / زيتي"
                className="w-full rounded-xl border border-[#262626] bg-[#090909] px-3.5 py-2.5 text-white outline-none focus:border-sky-500 transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-zinc-300 font-medium">
                المقاسات
              </label>
              <input
                type="text"
                value={sizesText}
                onChange={(e) => setSizesText(e.target.value)}
                placeholder="52, 54, 56, 58"
                className="w-full rounded-xl border border-[#262626] bg-[#090909] px-3.5 py-2.5 text-white outline-none focus:border-sky-500 transition"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/35 bg-red-500/10 px-3 py-2 text-red-300">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={handleBackdropClose}
              disabled={submitting}
              className="rounded-xl border border-[#262626] bg-[#111] px-4 py-2 text-zinc-300 hover:bg-[#191919] transition disabled:opacity-50"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[#0070f3] hover:bg-blue-500 px-4 py-2 font-semibold text-white transition disabled:opacity-50"
            >
              {submitting ? "جاري الإضافة..." : "إضافة المنتج"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
