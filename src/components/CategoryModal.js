"use client";

import { useEffect, useMemo, useState } from "react";
import { X, FolderPlus, Pencil } from "lucide-react";
import { apiRequest } from "@/lib/api";

function extractId(value) {
  if (!value) return "";
  if (typeof value === "object") return String(value._id || "");
  return String(value);
}

function buildCategoryPathMap(categories = []) {
  const byId = new Map(categories.map((c) => [extractId(c._id), c]));
  const memo = new Map();

  function getPath(id, visiting = new Set()) {
    const key = extractId(id);
    if (!key) return "";
    if (memo.has(key)) return memo.get(key);
    if (visiting.has(key)) return byId.get(key)?.name || "";

    const cat = byId.get(key);
    if (!cat) return "";

    visiting.add(key);
    const parentKey = extractId(cat.parentId);
    const parentPath = parentKey ? getPath(parentKey, visiting) : "";
    visiting.delete(key);

    const fullPath = parentPath ? `${parentPath} / ${cat.name}` : cat.name;
    memo.set(key, fullPath);
    return fullPath;
  }

  for (const cat of categories) {
    getPath(cat._id);
  }
  return memo;
}

export default function CategoryModal({
  isOpen,
  onClose,
  categories = [],
  defaultParentId = null,
  editingCategory = null,
  onSuccess,
}) {
  const [name, setName] = useState("");
  const [parentId, setParentId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const isEdit = Boolean(editingCategory?._id);

  useEffect(() => {
    if (!isOpen) return;
    setError("");
    if (editingCategory) {
      setName(editingCategory.name || "");
      setParentId(extractId(editingCategory.parentId));
    } else {
      setName("");
      setParentId(extractId(defaultParentId));
    }
  }, [isOpen, editingCategory, defaultParentId]);

  const pathMap = useMemo(() => buildCategoryPathMap(categories), [categories]);

  const availableParents = useMemo(() => {
    const editingId = extractId(editingCategory?._id);
    const blockedIds = new Set(editingId ? [editingId] : []);

    if (editingId) {
      let added = true;
      while (added) {
        added = false;
        for (const cat of categories) {
          const cid = extractId(cat._id);
          const pid = extractId(cat.parentId);
          if (pid && blockedIds.has(pid) && !blockedIds.has(cid)) {
            blockedIds.add(cid);
            added = true;
          }
        }
      }
    }

    return categories
      .filter((c) => !blockedIds.has(extractId(c._id)))
      .map((c) => {
        const id = extractId(c._id);
        const path = pathMap.get(id) || c.name;
        const depth = path.split(" / ").length - 1;
        return { _id: id, path, depth };
      })
      .sort((a, b) => a.path.localeCompare(b.path, "ar"));
  }, [categories, editingCategory, pathMap]);

  if (!isOpen) return null;

  function handleBackdropClose() {
    if (submitting) return;
    onClose?.();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("يرجى إدخال اسم القسم");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const payload = {
        name: trimmed,
        parentId: parentId || null,
      };

      if (isEdit) {
        await apiRequest(`/categories/${editingCategory._id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest("/categories", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      await onSuccess?.();
      onClose?.();
    } catch (err) {
      setError(err?.message || "حدث خطأ أثناء حفظ القسم");
    } finally {
      setSubmitting(false);
    }
  }

  const selectedParentPath = parentId ? pathMap.get(parentId) : "";

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 animate-dz-up"
      onClick={handleBackdropClose}
    >
      <div
        className="dz-card w-full max-w-md p-5 space-y-4 text-right"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#1b1b1b] pb-3">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400">
              {isEdit ? <Pencil size={15} /> : <FolderPlus size={16} />}
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">
                {isEdit ? "تعديل القسم" : "إضافة قسم جديد"}
              </h2>
              <p className="text-[11px] text-zinc-500">
                {isEdit
                  ? "تحديث اسم القسم أو القسم الأب"
                  : selectedParentPath
                  ? `إضافة قسم فرعي داخل: ${selectedParentPath}`
                  : "إنشاء قسم رئيسي أو فرعي بأي عمق في المخزن"}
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
          <div className="space-y-1.5">
            <label className="block text-zinc-300 font-medium">اسم القسم</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="مثال: قفاطين مغربية أو عبايات"
              autoFocus
              className="w-full rounded-xl border border-[#262626] bg-[#090909] px-3.5 py-2.5 text-white outline-none focus:border-sky-500 transition"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-zinc-300 font-medium">
              القسم الأب (اختياري)
            </label>
            <select
              value={parentId}
              onChange={(e) => setParentId(e.target.value)}
              className="w-full rounded-xl border border-[#262626] bg-[#090909] px-3.5 py-2.5 text-white outline-none focus:border-sky-500 transition"
            >
              <option value="">قسم رئيسي (بدون أب)</option>
              {availableParents.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.depth > 0
                    ? `${"— ".repeat(cat.depth)}${cat.path}`
                    : cat.path}
                </option>
              ))}
            </select>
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
              {submitting
                ? "جاري الحفظ..."
                : isEdit
                ? "حفظ التعديلات"
                : "إضافة القسم"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
