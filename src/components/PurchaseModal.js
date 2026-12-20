"use client";

import { useEffect, useMemo, useState } from "react";
import { FilePlus2, Plus, X } from "lucide-react";
import { apiRequest } from "@/lib/api";

const PAYMENT_METHODS = ["كاش", "تحويل بنكي", "فودافون كاش", "شيك"];

function formatLocalDate(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function createEmptyItem(products = []) {
  const first = products[0] || null;
  return {
    productId: first ? String(first._id) : "",
    productName: first?.name || "",
    quantity: "1",
    costPrice: first ? String(first.costPrice ?? "") : "",
  };
}

export default function PurchaseModal({
  isOpen,
  onClose,
  suppliers = [],
  products = [],
  onSuccess,
}) {
  const [supplierId, setSupplierId] = useState("");
  const [purchaseDate, setPurchaseDate] = useState("");
  const [items, setItems] = useState([]);
  const [paidAmount, setPaidAmount] = useState("0");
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
    setPurchaseDate(formatLocalDate());
    setSupplierId(suppliers[0] ? String(suppliers[0]._id) : "");
    setItems([createEmptyItem(products)]);
    setPaidAmount("0");
    setPaymentMethod("كاش");
    setNotes("");
  }, [isOpen, suppliers, products]);

  const totalAmount = useMemo(() => {
    return items.reduce((sum, item) => {
      const qty = Math.max(0, Number(item.quantity || 0));
      const cost = Math.max(0, Number(item.costPrice || 0));
      return sum + qty * cost;
    }, 0);
  }, [items]);

  const paidNum = Math.max(0, Number(paidAmount || 0));
  const remainingAmount = Math.max(0, totalAmount - paidNum);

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
      prev.map((item, idx) =>
        idx === index
          ? {
              ...item,
              productId: String(nextProductId),
              productName: prod?.name || "",
              costPrice: prod ? String(prod.costPrice ?? "") : item.costPrice,
            }
          : item
      )
    );
  }

  function handleItemFieldChange(index, field, val) {
    setItems((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, [field]: val } : item
      )
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!supplierId) {
      setError("يرجى اختيار المورد");
      return;
    }

    const normalizedItems = items
      .map((item) => {
        const prod = productsMap[String(item.productId)];
        const qty = Math.max(0, Math.floor(Number(item.quantity || 0)));
        const costPrice = Math.max(0, Number(item.costPrice || 0));
        return {
          productId: item.productId || null,
          productName: prod?.name || item.productName || "صنف",
          quantity: qty,
          costPrice,
        };
      })
      .filter((it) => it.productId && it.quantity > 0);

    if (normalizedItems.length === 0) {
      setError("يرجى إضافة صنف واحد على الأقل بكمية صحيحة");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const effectiveDate = purchaseDate || formatLocalDate();
      const computedTotal = Number(
        normalizedItems
          .reduce((sum, it) => sum + it.quantity * it.costPrice, 0)
          .toFixed(2)
      );
      const clampedPaid = Number(
        Math.max(0, Math.min(computedTotal, paidNum)).toFixed(2)
      );
      const computedRemaining = Number(
        Math.max(0, computedTotal - clampedPaid).toFixed(2)
      );
      const status =
        computedRemaining <= 0 ? "خالص" : clampedPaid > 0 ? "دفع جزئي" : "آجل";
      const safeMethod = PAYMENT_METHODS.includes(paymentMethod)
        ? paymentMethod
        : "كاش";

      const payload = {
        invoiceNumber: `SUP-${Date.now().toString().slice(-6)}`,
        supplierId,
        items: normalizedItems,
        totalAmount: computedTotal,
        paidAmount: clampedPaid,
        remainingAmount: computedRemaining,
        status,
        payments:
          clampedPaid > 0
            ? [
                {
                  amount: clampedPaid,
                  method: safeMethod,
                  date: new Date(effectiveDate),
                  note: notes.trim(),
                },
              ]
            : [],
        purchaseDate: new Date(effectiveDate),
      };

      await apiRequest("/purchases", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      await onSuccess?.();
      onClose?.();
    } catch (err) {
      setError(err?.message || "حدث خطأ أثناء حفظ فاتورة التوريد");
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
              <FilePlus2 size={17} className="text-sky-400" />
              تسجيل فاتورة توريد / بضاعة جديدة
            </h2>
            <p className="text-xs text-zinc-500 mt-1">
              تضيف البضاعة للمخزن وتسجل المدفوع والمتبقي في حساب المورد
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-zinc-200 font-semibold">
                المورد <span className="text-red-400">*</span>
              </label>
              <select
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className="w-full rounded-xl border border-[#262626] bg-[#090909] px-3.5 py-2.5 text-white outline-none focus:border-sky-500 transition"
              >
                {suppliers.map((s) => (
                  <option key={s._id} value={String(s._id)}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-zinc-200 font-semibold">
                تاريخ الفاتورة <span className="text-red-400">*</span>
              </label>
              <input
                type="date"
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
                className="w-full rounded-xl border border-[#262626] bg-[#090909] px-3.5 py-2.5 text-white font-mono outline-none focus:border-sky-500 transition"
              />
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-zinc-200 font-semibold">
                البضاعة المشتراة (الأصناف){" "}
                <span className="text-red-400">*</span>
              </label>

              <button
                type="button"
                onClick={handleAddItem}
                className="inline-flex items-center gap-1 rounded-lg border border-sky-500/35 bg-sky-500/15 hover:bg-sky-500/25 px-3 py-1.5 text-xs font-semibold text-sky-300 transition"
              >
                <Plus size={13} /> إضافة صنف
              </button>
            </div>

            <div className="space-y-2.5">
              {items.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#1d1d1d] bg-[#090909] p-2.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
                >
                  <select
                    value={item.productId}
                    onChange={(e) =>
                      handleItemProductChange(idx, e.target.value)
                    }
                    className="flex-1 rounded-lg border border-[#242424] bg-[#060606] px-3 py-2 text-white outline-none focus:border-sky-500 transition"
                  >
                    {products.map((p) => (
                      <option key={p._id} value={String(p._id)}>
                        {p.name}
                      </option>
                    ))}
                  </select>

                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={item.quantity}
                    onChange={(e) =>
                      handleItemFieldChange(idx, "quantity", e.target.value)
                    }
                    placeholder="الكمية"
                    className="w-full sm:w-24 rounded-lg border border-[#242424] bg-[#060606] px-3 py-2 text-white text-center font-semibold outline-none focus:border-sky-500 transition"
                  />

                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={item.costPrice}
                    onChange={(e) =>
                      handleItemFieldChange(idx, "costPrice", e.target.value)
                    }
                    placeholder="التكلفة"
                    className="w-full sm:w-28 rounded-lg border border-[#242424] bg-[#060606] px-3 py-2 text-white text-center font-semibold outline-none focus:border-sky-500 transition"
                  />

                  <button
                    type="button"
                    onClick={() => handleRemoveItem(idx)}
                    disabled={items.length <= 1}
                    className="h-9 w-9 shrink-0 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10 flex items-center justify-center transition disabled:opacity-30"
                    title="حذف الصنف"
                  >
                    <X size={15} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#1f1f1f] bg-[#0a0a0a] p-4 space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-zinc-200 font-semibold">
                  المدفوع الآن (ج.م)
                </label>
                <input
                  type="number"
                  min="0"
                  max={totalAmount}
                  step="any"
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(e.target.value)}
                  className="w-full rounded-xl border border-[#262626] bg-[#060606] px-3.5 py-2.5 text-emerald-400 font-bold text-left outline-none focus:border-emerald-500 transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-zinc-200 font-semibold">
                  طريقة الدفع
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full rounded-xl border border-[#262626] bg-[#060606] px-3.5 py-2.5 text-white outline-none focus:border-sky-500 transition"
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
                إجمالي الفاتورة:{" "}
                <span className="text-white font-bold num-ltr">
                  {totalAmount.toLocaleString()} ج.م
                </span>
              </div>
              <div className="text-zinc-300 font-semibold">
                المتبقي للمورد:{" "}
                <span className="text-amber-400 font-bold num-ltr">
                  {remainingAmount.toLocaleString()} ج.م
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
              placeholder="مثال: خامات شتوي، شحنة رقم 4..."
              className="w-full rounded-xl border border-[#262626] bg-[#090909] px-3.5 py-2.5 text-white placeholder:text-zinc-600 outline-none focus:border-sky-500 transition"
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
              className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-zinc-200 text-black px-5 py-2.5 text-xs font-bold transition disabled:opacity-50"
            >
              {submitting ? "جاري الحفظ..." : "حفظ الفاتورة وتحديث المخزن"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
