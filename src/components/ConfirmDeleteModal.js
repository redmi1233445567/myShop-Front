"use client";

import { useState } from "react";
import { AlertTriangle, Trash2, X } from "lucide-react";

export default function ConfirmDeleteModal({
  isOpen,
  title = "تأكيد الحذف",
  itemName = "",
  warningText = "",
  onClose,
  onConfirm,
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  async function handleConfirm() {
    setLoading(true);
    setError("");
    try {
      await onConfirm?.();
      onClose?.();
    } catch (err) {
      setError(err?.message || "حدث خطأ أثناء الحذف");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 animate-dz-up"
      onClick={() => !loading && onClose?.()}
    >
      <div
        className="dz-card w-full max-w-md p-5 space-y-4 text-right border-red-500/30"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#1b1b1b] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-red-500/15 border border-red-500/30 flex items-center justify-center text-red-400 shrink-0">
              <AlertTriangle size={18} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">{title}</h2>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                هل أنت متأكد من حذف{" "}
                <span className="text-white font-semibold">"{itemName}"</span>؟
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="h-8 w-8 rounded-lg border border-[#242424] bg-[#111] flex items-center justify-center text-zinc-400 hover:text-white transition disabled:opacity-50"
            aria-label="إغلاق"
          >
            <X size={15} />
          </button>
        </div>

        {warningText && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200 leading-relaxed">
            {warningText}
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-500/35 bg-red-500/10 px-3 py-2 text-xs text-red-300">
            {error}
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="rounded-xl border border-[#262626] bg-[#111] px-4 py-2 text-xs text-zinc-300 hover:bg-[#191919] transition disabled:opacity-50"
          >
            إلغاء
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={handleConfirm}
            className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 hover:bg-red-500 px-4 py-2 text-xs font-semibold text-white transition disabled:opacity-50"
          >
            <Trash2 size={14} />
            {loading ? "جاري الحذف..." : "تأكيد الحذف"}
          </button>
        </div>
      </div>
    </div>
  );
}
