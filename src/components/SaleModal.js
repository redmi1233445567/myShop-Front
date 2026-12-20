"use client";

import { useEffect, useMemo, useState } from "react";
import { ShoppingBag, Plus, X } from "lucide-react";
import { apiRequest } from "@/lib/api";

const PAYMENT_METHODS = [
  "كاش",
  "تحويل بنكي",
  "فودافون كاش",
  "إنستا باي",
  "فيزا",
];

function formatLocalDate(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function createEmptyItem(products = []) {
  const firstAvailable =
    products.find((p) => Number(p.stock || 0) > 0) || products[0] || null;
  return {
    productId: firstAvailable ? String(firstAvailable._id) : "",
    quantity: "1",
    sellPrice: firstAvailable ? String(firstAvailable.sellPrice ?? "") : "",
  };
}

export default function SaleModal({
  isOpen,
  onClose,
  products = [],
  onSuccess,
}) {
  const [customerName, setCustomerName] = useState("عميل نقدي");
  const [customerPhone, setCustomerPhone] = useState("");
  const [saleDate, setSaleDate] = useState("");
  const [items, setItems] = useState([]);
  const [discount, setDiscount] = useState("0");
  const [paymentMethod, setPaymentMethod] = useState("كاش");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const productsMap = useMemo(
    () => Object.fromEntries(products.map((p) => [String(p._id), p])),
    [products]
  );

  useEffect(() => {
    if (!isOpen) return;
    setError("");
    setCustomerName("عميل نقدي");
    setCustomerPhone("");
    setSaleDate(formatLocalDate());
    setItems([createEmptyItem(products)]);
    setDiscount("0");
    setPaymentMethod("كاش");
    setNotes("");
  }, [isOpen, products]);

  const subtotal = useMemo(() => {
    return items.reduce((sum, it) => {
      const qty = Math.max(0, Number(it.quantity || 0));
      const price = Math.max(0, Number(it.sellPrice || 0));
      return sum + qty * price;
    }, 0);
  }, [items]);

  const discountNum = Math.max(0, Math.min(subtotal, Number(discount || 0)));
  const totalAmount = Math.max(0, subtotal - discountNum);

  const estimatedProfit = useMemo(() => {
    const totalCost = items.reduce((sum, it) => {
      const prod = productsMap[String(it.productId)];
      const qty = Math.max(0, Number(it.quantity || 0));
      return sum + qty * Number(prod?.costPrice || 0);
    }, 0);
    return totalAmount - totalCost;
  }, [items, productsMap, totalAmount]);

  if (!isOpen) return null;

  function handleBackdropClose() {
    if (submitting) return;
    onClose?.();
  }

  function handleAddItem() {
    setItems((prev) => [...prev, createEmptyItem(products)]);
  }

  function handleRemoveItem(index) {
    setItems((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((_, idx) => idx !== index);
    });
  }

  function handleItemProductChange(index, nextProductId) {
    const prod = productsMap[String(nextProductId)];
    setItems((prev) =>
      prev.map((it, idx) =>
        idx === index
          ? {
              ...it,
              productId: String(nextProductId),
              sellPrice: prod ? String(prod.sellPrice ?? "") : it.sellPrice,
            }
          : it
      )
    );
  }

  function handleItemFieldChange(index, field, val) {
    setItems((prev) =>
      prev.map((it, idx) => (idx === index ? { ...it, [field]: val } : it))
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const normalizedItems = items
      .map((it) => ({
        productId: it.productId,
        quantity: Math.max(0, Math.floor(Number(it.quantity || 0))),
        sellPrice: Math.max(0, Number(it.sellPrice || 0)),
      }))
      .filter((it) => it.productId && it.quantity > 0);

    if (normalizedItems.length === 0) {
      setError("يرجى إضافة منتج واحد على الأقل بكمية صحيحة");
      return;
    }

    // فحص مبدئي للمخزون قبل الإرسال
    const neededMap = {};
    for (const it of normalizedItems) {
      neededMap[it.productId] = (neededMap[it.productId] || 0) + it.quantity;
    }
    for (const [pid, qty] of Object.entries(neededMap)) {
      const prod = productsMap[pid];
      if (prod && Number(prod.stock || 0) < qty) {
        setError(
          `الكمية المتاحة من "${prod.name}" هي ${prod.stock} فقط (المطلوب: ${qty})`
        );
        return;
      }
    }

    setSubmitting(true);
    setError("");

    try {
      const effectiveDate = saleDate || formatLocalDate();
      await apiRequest("/sales", {
        method: "POST",
        body: JSON.stringify({
          invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
          customerName: customerName.trim() || "عميل نقدي",
          customerPhone: customerPhone.trim(),
          items: normalizedItems,
          discount: discountNum,
          paymentMethod,
          notes: notes.trim(),
          saleDate: new Date(effectiveDate),
        }),
      });

      await onSuccess?.();
      onClose?.();
    } catch (err) {
      setError(err?.message || "حدث خطأ أثناء تسجيل عملية البيع");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4 animate-dz-up"
      onClick={handleBackdropClose}
    >
      <div
        className="dz-card w-full max-w-2xl p-5 sm:p-6 space-y-5 text-right max-h-[92vh] overflow-y-auto border-[#222]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#1b1b1b] pb-4">
          <div className="text-right">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <ShoppingBag size={17} className="text-emerald-400" />
              تسجيل عملية بيع جديدة
            </h2>
            <p className="text-xs text-zinc-500 mt-1">
              يمكنك إضافة أكثر من منتج في نفس الفاتورة مع خصم الكميات تلقائياً
              من المخزن
            </p>
          </div>

          <button
            type="button"
            onClick={handleBackdropClose}
            disabled={submitting}
            className="h-8 w-8 rounded-lg text-zinc-400 hover:text-white hover:bg-[#161616] flex items-center justify-center transition disabled:opacity-50"
            aria-label="إغلاق"
          >
            <X size={17} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label className="block text-zinc-200 font-semibold">
                اسم العميل
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full rounded-xl border border-[#262626] bg-[#090909] px-3.5 py-2.5 text-white outline-none focus:border-emerald-500 transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-zinc-200 font-semibold">
                رقم الهاتف (اختياري)
              </label>
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full rounded-xl border border-[#262626] bg-[#090909] px-3.5 py-2.5 text-white font-mono text-right outline-none focus:border-emerald-500 transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-zinc-200 font-semibold">
                تاريخ البيع
              </label>
              <input
                type="date"
                value={saleDate}
                onChange={(e) => setSaleDate(e.target.value)}
                className="w-full rounded-xl border border-[#262626] bg-[#090909] px-3.5 py-2.5 text-white font-mono outline-none focus:border-emerald-500 transition"
              />
            </div>
          </div>

          {/* قائمة المنتجات */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-zinc-200 font-semibold">
                المنتجات المباعة <span className="text-red-400">*</span>
              </label>

              <button
                type="button"
                onClick={handleAddItem}
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/35 bg-emerald-500/15 hover:bg-emerald-500/25 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition"
              >
                <Plus size={13} /> إضافة منتج
              </button>
            </div>

            <div className="space-y-2.5">
              {items.map((item, idx) => {
                const prod = productsMap[String(item.productId)];
                const lineTotal =
                  Math.max(0, Number(item.quantity || 0)) *
                  Math.max(0, Number(item.sellPrice || 0));

                return (
                  <div
                    key={idx}
                    className="rounded-xl border border-[#1d1d1d] bg-[#090909] p-2.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
                  >
                    <select
                      value={item.productId}
                      onChange={(e) =>
                        handleItemProductChange(idx, e.target.value)
                      }
                      className="flex-1 rounded-lg border border-[#242424] bg-[#060606] px-3 py-2 text-white outline-none focus:border-emerald-500 transition"
                    >
                      {products.map((p) => (
                        <option key={p._id} value={String(p._id)}>
                          {p.name} (متاح: {p.stock ?? 0})
                        </option>
                      ))}
                    </select>

                    <input
                      type="number"
                      min="1"
                      max={prod?.stock ?? undefined}
                      step="1"
                      value={item.quantity}
                      onChange={(e) =>
                        handleItemFieldChange(idx, "quantity", e.target.value)
                      }
                      placeholder="الكمية"
                      className="w-full sm:w-20 rounded-lg border border-[#242424] bg-[#060606] px-2.5 py-2 text-white text-center font-semibold outline-none focus:border-emerald-500 transition"
                    />

                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={item.sellPrice}
                      onChange={(e) =>
                        handleItemFieldChange(idx, "sellPrice", e.target.value)
                      }
                      placeholder="السعر"
                      className="w-full sm:w-24 rounded-lg border border-[#242424] bg-[#060606] px-2.5 py-2 text-white text-center font-semibold outline-none focus:border-emerald-500 transition"
                    />

                    <div className="sm:w-24 text-center text-[11px] font-bold text-zinc-300 num-ltr shrink-0">
                      {lineTotal.toLocaleString()} ج.م
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveItem(idx)}
                      disabled={items.length <= 1}
                      className="h-9 w-9 shrink-0 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10 flex items-center justify-center transition disabled:opacity-30"
                      title="حذف المنتج"
                    >
                      <X size={15} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* الملخص المالي */}
          <div className="rounded-xl border border-[#1f1f1f] bg-[#0a0a0a] p-4 space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-zinc-200 font-semibold">
                  الخصم (ج.م)
                </label>
                <input
                  type="number"
                  min="0"
                  max={subtotal}
                  step="any"
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                  className="w-full rounded-xl border border-[#262626] bg-[#060606] px-3.5 py-2.5 text-amber-400 font-bold text-left outline-none focus:border-amber-500 transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-zinc-200 font-semibold">
                  طريقة الدفع
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full rounded-xl border border-[#262626] bg-[#060606] px-3.5 py-2.5 text-white outline-none focus:border-emerald-500 transition"
                >
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#181818] text-xs">
              <div className="text-zinc-300 font-semibold">
                المجموع:{" "}
                <span className="text-white font-bold num-ltr">
                  {subtotal.toLocaleString()} ج.م
                </span>
              </div>
              <div className="text-zinc-300 font-semibold">
                الصافي النهائي:{" "}
                <span className="text-emerald-400 font-bold num-ltr">
                  {totalAmount.toLocaleString()} ج.م
                </span>
              </div>
              <div className="text-zinc-400 font-semibold">
                الربح المتوقع:{" "}
                <span
                  className={`font-bold num-ltr ${
                    estimatedProfit >= 0 ? "text-sky-400" : "text-red-400"
                  }`}
                >
                  {estimatedProfit.toLocaleString()} ج.م
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-zinc-200 font-semibold">
              ملاحظات (اختياري)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="مثال: توصيل خلال يومين..."
              className="w-full rounded-xl border border-[#262626] bg-[#090909] px-3.5 py-2.5 text-white placeholder:text-zinc-600 outline-none focus:border-emerald-500 transition"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/35 bg-red-500/10 px-3 py-2 text-red-300">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={handleBackdropClose}
              disabled={submitting}
              className="rounded-xl px-4 py-2.5 text-xs font-semibold text-zinc-400 hover:text-white transition disabled:opacity-50"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 text-xs font-bold transition disabled:opacity-50"
            >
              {submitting ? "جاري الحفظ..." : "تأكيد البيع وخصم المخزن"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
