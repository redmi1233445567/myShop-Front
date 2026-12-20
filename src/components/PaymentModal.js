"use client";

import { useState } from "react";
import Modal from "./Modal";
import { apiRequest } from "@/lib/api";

export default function PaymentModal({ isOpen, onClose, purchase, onSuccess }) {
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("كاش");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  if (!purchase) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await apiRequest(`/purchases/${purchase._id}/payments`, {
        method: "POST",
        body: JSON.stringify({
          amount: Number(amount),
          method,
          note,
        }),
      });
      setAmount("");
      setNote("");
      onSuccess();
      onClose();
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`تسجيل دفعة — ${purchase.invoiceNumber}`}
    >
      <div className="mb-4 rounded-lg border border-[#222] bg-black p-3 text-sm flex justify-between">
        <span className="text-zinc-400">
          المورد:{" "}
          <strong className="text-white">
            {purchase.supplierId?.name || "-"}
          </strong>
        </span>
        <span className="text-amber-400">
          المتبقي:{" "}
          <strong>{purchase.remainingAmount?.toLocaleString()} ج.م</strong>
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-zinc-400 mb-1">
            قيمة الدفعة (ج.م)
          </label>
          <input
            type="number"
            required
            min="1"
            max={purchase.remainingAmount}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder={`حد أقصى ${purchase.remainingAmount}`}
            className="w-full rounded-lg border border-[#222] bg-black px-3 py-2 text-sm text-white focus:border-[#0070f3] outline-none"
          />
        </div>

        <div>
          <label className="block text-sm text-zinc-400 mb-1">
            طريقة الدفع
          </label>
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            className="w-full rounded-lg border border-[#222] bg-black px-3 py-2 text-sm text-white outline-none"
          >
            <option value="كاش">كاش</option>
            <option value="تحويل بنكي">تحويل بنكي</option>
            <option value="فودافون كاش">فودافون كاش</option>
            <option value="شيك">شيك</option>
          </select>
        </div>

        <div>
          <label className="block text-sm text-zinc-400 mb-1">
            ملاحظة (اختياري)
          </label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="مثال: دفعة ثانية"
            className="w-full rounded-lg border border-[#222] bg-black px-3 py-2 text-sm text-white outline-none"
          />
        </div>

        <button
          disabled={loading}
          type="submit"
          className="w-full rounded-lg bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 transition disabled:opacity-50"
        >
          {loading ? "جاري التسجيل..." : "تأكيد الدفعة"}
        </button>
      </form>
    </Modal>
  );
}
