"use client";

import { useEffect, useState } from "react";
import { UserPlus, X } from "lucide-react";
import { apiRequest } from "@/lib/api";

export default function SupplierModal({ isOpen, onClose, onSuccess }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [address, setAddress] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setError("");
    setName("");
    setPhone("");
    setSpecialty("");
    setAddress("");
  }, [isOpen]);

  if (!isOpen) return null;

  function handleBackdropClose() {
    if (submitting) return;
    onClose?.();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    const trimmedSpecialty = specialty.trim();
    const trimmedAddress = address.trim();

    if (!trimmedName) {
      setError("يرجى إدخال اسم المورد أو المصنع");
      return;
    }
    if (!trimmedPhone) {
      setError("يرجى إدخال رقم الهاتف");
      return;
    }
    if (!trimmedSpecialty) {
      setError("يرجى إدخال التخصص أو التصنيف");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      await apiRequest("/suppliers", {
        method: "POST",
        body: JSON.stringify({
          name: trimmedName,
          phone: trimmedPhone,
          specialty: trimmedSpecialty,
          address: trimmedAddress,
        }),
      });

      await onSuccess?.();
      onClose?.();
    } catch (err) {
      setError(err?.message || "حدث خطأ أثناء إضافة المورد");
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
        className="dz-card w-full max-w-lg p-5 sm:p-6 space-y-5 text-right border-[#222]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#1b1b1b] pb-3.5">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <UserPlus size={16} className="text-sky-400" />
            إضافة مورد جديد
          </h2>

          <button
            type="button"
            onClick={handleBackdropClose}
            disabled={submitting}
            className="h-8 w-8 rounded-lg text-zinc-400 hover:text-white hover:bg-[#161616] flex items-center justify-center transition disabled:opacity-50"
            aria-label="إغلاق"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="space-y-1.5">
            <label className="block text-zinc-200 font-semibold">
              اسم المورد / المصنع <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
              className="w-full rounded-xl border border-[#242424] bg-[#090909] px-3.5 py-2.5 text-white outline-none focus:border-sky-500 transition"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-zinc-200 font-semibold">
              رقم الهاتف <span className="text-red-400">*</span>
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-[#242424] bg-[#090909] px-3.5 py-2.5 text-white font-mono text-right outline-none focus:border-sky-500 transition"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-zinc-200 font-semibold">
              التخصص / التصنيف <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              placeholder="مثال: قفاطين حريمي، جلاليب رجالي..."
              className="w-full rounded-xl border border-[#242424] bg-[#090909] px-3.5 py-2.5 text-white placeholder:text-zinc-600 outline-none focus:border-sky-500 transition"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-zinc-200 font-semibold">
              العنوان / ملاحظات
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="المحلة الكبرى - شارع..."
              className="w-full rounded-xl border border-[#242424] bg-[#090909] px-3.5 py-2.5 text-white placeholder:text-zinc-600 outline-none focus:border-sky-500 transition"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/35 bg-red-500/10 px-3 py-2 text-red-300">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#181818]">
            <button
              type="button"
              onClick={handleBackdropClose}
              disabled={submitting}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white transition disabled:opacity-50"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[#0070f3] hover:bg-blue-500 px-5 py-2 text-xs font-bold text-white transition disabled:opacity-50"
            >
              {submitting ? "جاري الحفظ..." : "حفظ المورد"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
