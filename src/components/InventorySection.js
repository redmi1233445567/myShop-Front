"use client";

import { useEffect, useMemo, useState } from "react";
import {
  FolderPlus,
  Folder,
  ChevronLeft,
  ChevronDown,
  Layers,
  Plus,
  Download,
  LayoutGrid,
  List,
  Search,
  Pencil,
  Trash2,
  Minus,
  X,
} from "lucide-react";

function extractId(value) {
  if (!value) return "";
  if (typeof value === "object") {
    return String(value._id || value.id || "").trim();
  }
  const str = String(value).trim();
  return str === "null" || str === "undefined" ? "" : str;
}

function CategoryTreeNode({
  node,
  level = 0,
  childrenByParent,
  expandedMap,
  onToggleExpand,
  selectedCategoryId,
  onSelectCategory,
  countProductsInCategory,
  onAddSubCategory,
  onEditCategory,
  onDeleteCategory,
}) {
  const nodeId = extractId(node._id);
  const subs = childrenByParent[nodeId] || [];
  const hasSubs = subs.length > 0;
  const isOpen = expandedMap[nodeId] ?? true;
  const isSelected = extractId(selectedCategoryId) === nodeId;
  const count = countProductsInCategory(nodeId);

  const isRoot = level === 0;

  return (
    <div className="space-y-1">
      <div
        className={`group flex items-center justify-between gap-2 px-2.5 ${
          isRoot ? "py-2.5 rounded-xl text-xs" : "py-2 rounded-lg text-xs"
        } transition cursor-pointer ${
          isSelected
            ? isRoot
              ? "bg-[#161616] text-white border border-[#2c2c2c]"
              : "bg-sky-500/15 text-sky-300 border border-sky-500/30"
            : isRoot
            ? "text-zinc-300 hover:bg-[#111] border border-transparent"
            : "text-zinc-400 hover:bg-[#111] hover:text-zinc-200 border border-transparent"
        }`}
        onClick={() => {
          onSelectCategory(nodeId);
          if (hasSubs && !isOpen) {
            onToggleExpand(nodeId, true);
          } else if (hasSubs && isRoot) {
            onToggleExpand(nodeId);
          }
        }}
      >
        <span className="flex items-center gap-1.5 min-w-0 font-semibold">
          {hasSubs ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleExpand(nodeId);
              }}
              className="h-5 w-5 -mr-1 rounded flex items-center justify-center text-zinc-500 hover:text-white hover:bg-white/5 shrink-0"
              title={isOpen ? "طي" : "توسيع"}
            >
              {isOpen ? <ChevronDown size={14} /> : <ChevronLeft size={14} />}
            </button>
          ) : (
            <span className={isRoot ? "w-3.5 shrink-0" : "w-2.5 shrink-0"} />
          )}

          <Folder
            size={isRoot ? 14 : 13}
            className={`${isRoot ? "text-zinc-400" : "text-zinc-500"} shrink-0`}
          />
          <span className="truncate">{node.name}</span>
        </span>

        <div
          className="flex items-center gap-1 shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-150">
            <button
              type="button"
              onClick={() => onAddSubCategory?.(node)}
              className={`${
                isRoot ? "h-6 w-6" : "h-5 w-5"
              } rounded-md flex items-center justify-center text-zinc-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition`}
              title="إضافة قسم فرعي"
            >
              <Plus size={isRoot ? 13 : 12} />
            </button>
            <button
              type="button"
              onClick={() => onEditCategory?.(node)}
              className={`${
                isRoot ? "h-6 w-6" : "h-5 w-5"
              } rounded-md flex items-center justify-center text-zinc-400 hover:text-sky-400 hover:bg-sky-500/10 transition`}
              title="تعديل القسم"
            >
              <Pencil size={isRoot ? 13 : 12} />
            </button>
            <button
              type="button"
              onClick={() => onDeleteCategory?.(node)}
              className={`${
                isRoot ? "h-6 w-6" : "h-5 w-5"
              } rounded-md flex items-center justify-center text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition`}
              title="حذف القسم"
            >
              <Trash2 size={isRoot ? 13 : 12} />
            </button>
          </div>

          <span
            className={`${
              isRoot
                ? "px-2 py-0.5 bg-[#1a1a1a] text-zinc-300 text-[11px] font-semibold"
                : "px-1.5 py-0.5 bg-[#161616] text-zinc-400 text-[10px]"
            } rounded-md`}
          >
            {count}
          </span>
        </div>
      </div>

      {hasSubs && isOpen && (
        <div className="mr-3.5 pr-2.5 space-y-1 border-r border-dashed border-[#262626]">
          {subs.map((child) => (
            <CategoryTreeNode
              key={extractId(child._id)}
              node={child}
              level={level + 1}
              childrenByParent={childrenByParent}
              expandedMap={expandedMap}
              onToggleExpand={onToggleExpand}
              selectedCategoryId={selectedCategoryId}
              onSelectCategory={onSelectCategory}
              countProductsInCategory={countProductsInCategory}
              onAddSubCategory={onAddSubCategory}
              onEditCategory={onEditCategory}
              onDeleteCategory={onDeleteCategory}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function InventorySection({
  categories = [],
  products = [],
  onOpenCategoryModal,
  onAddSubCategory,
  onEditCategory,
  onDeleteCategory,
  onOpenProductModal,
  onEditProduct,
  onDeleteProduct,
  onAdjustStock,
}) {
  const [selectedCategoryId, setSelectedCategoryId] = useState("all");
  const [expandedNodes, setExpandedNodes] = useState({});
  const [stockFilter, setStockFilter] = useState("all"); // all | low | out | ok
  const [viewMode, setViewMode] = useState("grid"); // grid | list
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (!categories.length) return;
    setExpandedNodes((prev) => {
      const next = { ...prev };
      for (const c of categories) {
        const pid = extractId(c.parentId);
        if (pid && next[pid] === undefined) {
          next[pid] = true;
        }
      }
      return next;
    });
  }, [categories]);

  const categoryById = useMemo(() => {
    const map = new Map();
    for (const c of categories) {
      map.set(extractId(c._id), c);
    }
    return map;
  }, [categories]);

  const rootCategories = useMemo(() => {
    return categories.filter((c) => {
      const pid = extractId(c.parentId);
      return !pid || !categoryById.has(pid);
    });
  }, [categories, categoryById]);

  const childrenByParent = useMemo(() => {
    const map = {};
    for (const c of categories) {
      const pid = extractId(c.parentId);
      if (pid && categoryById.has(pid)) {
        if (!map[pid]) map[pid] = [];
        map[pid].push(c);
      }
    }
    return map;
  }, [categories, categoryById]);

  function getCategoryTreeIds(catId) {
    const start = extractId(catId);
    const ids = new Set([start]);
    const queue = [start];
    while (queue.length) {
      const current = queue.shift();
      const subs = childrenByParent[current] || [];
      for (const sub of subs) {
        const sid = extractId(sub._id);
        if (!ids.has(sid)) {
          ids.add(sid);
          queue.push(sid);
        }
      }
    }
    return ids;
  }

  function getCategoryPath(cat) {
    if (!cat) return "غير مصنف";
    const startId = extractId(cat);
    const parts = [];
    const visited = new Set();
    let current = categoryById.get(startId);

    if (!current && typeof cat === "object" && cat.name) {
      return cat.name;
    }

    while (current && !visited.has(extractId(current._id))) {
      const cid = extractId(current._id);
      visited.add(cid);
      parts.unshift(current.name);
      const pid = extractId(current.parentId);
      current = pid ? categoryById.get(pid) : null;
    }

    return parts.length ? parts.join(" / ") : "غير مصنف";
  }

  function countProductsInCategory(catId) {
    const ids = getCategoryTreeIds(catId);
    return products.filter((p) => {
      const pid = extractId(p.categoryId);
      return ids.has(pid);
    }).length;
  }

  const selectedCategoryName = useMemo(() => {
    if (selectedCategoryId === "all") return null;
    const found = categoryById.get(extractId(selectedCategoryId));
    return found ? getCategoryPath(found) : null;
  }, [categoryById, selectedCategoryId]);

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const allowedIds =
      selectedCategoryId === "all"
        ? null
        : getCategoryTreeIds(selectedCategoryId);

    return products.filter((p) => {
      const pid = extractId(p.categoryId);
      if (allowedIds && !allowedIds.has(pid)) return false;

      const stock = Number(p.stock || 0);
      const minStock = Number(p.minStock ?? 5);
      if (stockFilter === "out" && stock > 0) return false;
      if (stockFilter === "low" && (stock === 0 || stock > minStock))
        return false;
      if (stockFilter === "ok" && stock <= minStock) return false;

      if (q) {
        const colorsText = Array.isArray(p.colors) ? p.colors.join(" ") : "";
        const sizesText = Array.isArray(p.sizes) ? p.sizes.join(" ") : "";
        const hay = `${p.name || ""} ${
          p.sku || ""
        } ${colorsText} ${sizesText}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    products,
    categoryById,
    childrenByParent,
    selectedCategoryId,
    stockFilter,
    searchTerm,
  ]);

  function exportCSV() {
    const headers = [
      "SKU",
      "الاسم",
      "القسم",
      "التكلفة",
      "البيع",
      "الكمية",
      "الألوان",
      "المقاسات",
    ];
    const rows = filteredProducts.map((p) => [
      p.sku || "",
      p.name || "",
      getCategoryPath(p.categoryId),
      p.costPrice || 0,
      p.sellPrice || 0,
      p.stock || 0,
      (p.colors || []).join(" / "),
      (p.sizes || []).join(" / "),
    ]);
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
    a.download = "dar-alzain-inventory.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleToggleExpand(nodeId, forceValue) {
    const id = extractId(nodeId);
    setExpandedNodes((prev) => ({
      ...prev,
      [id]: typeof forceValue === "boolean" ? forceValue : !prev[id],
    }));
  }

  return (
    <div
      key="inventory-section"
      dir="rtl"
      className="grid grid-cols-1 xl:grid-cols-12 gap-4 animate-dz-up"
    >
      {/* Main Inventory Column (Left in RTL on XL) */}
      <div className="xl:col-span-9 xl:order-2 space-y-4">
        <div className="dz-card p-4 space-y-3.5 animate-dz-up delay-1">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenProductModal}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0070f3] hover:bg-blue-500 px-3.5 py-2 text-xs font-semibold text-white transition"
              >
                <Plus size={15} /> منتج جديد
              </button>
              <button
                type="button"
                onClick={exportCSV}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#262626] bg-[#111] hover:bg-[#191919] px-3 py-2 text-xs text-zinc-200 transition"
              >
                <Download size={14} /> CSV
              </button>
            </div>

            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <span>جميع المنتجات ({filteredProducts.length})</span>
              <Layers size={16} className="text-sky-400" />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center rounded-lg border border-[#242424] bg-[#090909] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`p-1.5 rounded-md transition ${
                  viewMode === "list"
                    ? "bg-[#1c1c1c] text-white"
                    : "text-zinc-500 hover:text-zinc-200"
                }`}
                title="عرض قائمة عصرية"
              >
                <List size={15} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`p-1.5 rounded-md transition ${
                  viewMode === "grid"
                    ? "bg-[#1c1c1c] text-white"
                    : "text-zinc-500 hover:text-zinc-200"
                }`}
                title="عرض شبكة"
              >
                <LayoutGrid size={15} />
              </button>
            </div>

            <select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
              className="rounded-lg border border-[#242424] bg-[#090909] px-3 py-2 text-xs text-zinc-200 outline-none focus:border-sky-500"
            >
              <option value="all">كل الحالات</option>
              <option value="low">منخفض</option>
              <option value="out">نافد</option>
              <option value="ok">متوفر</option>
            </select>

            <div className="relative flex-1 min-w-[210px]">
              <Search
                size={15}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500"
              />
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="ابحث بالاسم، الكود (SKU)، أو اللون..."
                className="w-full rounded-lg border border-[#242424] bg-[#090909] pr-9 pl-3 py-2 text-xs text-white outline-none focus:border-sky-500"
              />
            </div>

            {selectedCategoryName && (
              <button
                type="button"
                onClick={() => setSelectedCategoryId("all")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/35 bg-sky-500/10 px-2.5 py-1.5 text-xs text-sky-300 hover:bg-sky-500/20 transition"
              >
                <span>فلتر: {selectedCategoryName}</span>
                <X size={13} />
              </button>
            )}
          </div>
        </div>

        {viewMode === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4">
            {filteredProducts.map((p, idx) => {
              const stock = Number(p.stock || 0);
              const minStock = Number(p.minStock ?? 5);
              const isOut = stock === 0;
              const isLow = stock > 0 && stock <= minStock;

              const cost = Number(p.costPrice || 0);
              const sell = Number(p.sellPrice || 0);
              const profit = sell - cost;
              const margin = sell > 0 ? Math.round((profit / sell) * 100) : 0;

              const colorsText = (p.colors || []).join(" / ");
              const sizesText = (p.sizes || []).join(", ");
              const metaLine = [colorsText, sizesText]
                .filter(Boolean)
                .join(" • ");

              return (
                <div
                  key={p._id}
                  style={{ animationDelay: `${Math.min(idx, 6) * 0.05}s` }}
                  className="dz-card p-4 flex flex-col justify-between gap-4 animate-dz-up"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[11px] px-2.5 py-0.5 rounded-md font-semibold border ${
                          isOut
                            ? "bg-red-500/15 text-red-400 border-red-500/30"
                            : isLow
                            ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
                            : "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                        }`}
                      >
                        {isOut ? "نافد" : isLow ? "منخفض" : "متوفر"}
                      </span>
                      <span className="font-mono text-[11px] text-sky-400">
                        {p.sku}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-white leading-snug">
                      {p.name}
                    </h3>
                    <p className="text-xs text-sky-400/90">
                      {getCategoryPath(p.categoryId)}
                    </p>
                    {metaLine && (
                      <p className="text-[11px] text-zinc-500 truncate">
                        {metaLine}
                      </p>
                    )}
                  </div>

                  <div className="rounded-xl border border-[#1d1d1d] bg-[#080808] px-3.5 py-2.5 flex items-center justify-between text-xs">
                    <span className="text-zinc-500">هامش الربح</span>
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

                  <div className="space-y-3 pt-1 border-t border-[#171717]">
                    <div className="flex items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-2 rounded-lg border border-[#242424] bg-[#090909] px-1.5 py-1">
                        <button
                          type="button"
                          onClick={() => onAdjustStock?.(p, -1)}
                          disabled={stock <= 0}
                          className="h-6 w-6 rounded-md flex items-center justify-center text-zinc-300 hover:bg-[#1a1a1a] disabled:opacity-35 transition"
                          title="إنقاص قطعة"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="min-w-[24px] text-center text-xs font-bold text-white">
                          {stock}
                        </span>
                        <button
                          type="button"
                          onClick={() => onAdjustStock?.(p, 1)}
                          className="h-6 w-6 rounded-md flex items-center justify-center text-zinc-300 hover:bg-[#1a1a1a] transition"
                          title="زيادة قطعة"
                        >
                          <Plus size={13} />
                        </button>
                      </div>

                      <div className="text-left">
                        <div className="text-[10px] text-zinc-500">
                          البيع / التكلفة
                        </div>
                        <div dir="ltr" className="text-xs font-bold text-white">
                          <span className="text-zinc-500 font-normal">
                            {cost.toLocaleString()}
                          </span>
                          <span className="mx-1 text-zinc-600">/</span>
                          <span>{sell.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1">
                      <button
                        type="button"
                        onClick={() => onDeleteProduct?.(p)}
                        className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-red-400 transition"
                      >
                        <Trash2 size={13} /> حذف
                      </button>
                      <button
                        type="button"
                        onClick={() => onEditProduct?.(p)}
                        className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-sky-400 transition"
                      >
                        <Pencil size={13} /> تعديل
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredProducts.length === 0 && (
              <div className="dz-card p-8 col-span-full text-center text-xs text-zinc-500">
                لا توجد منتجات مطابقة للفلتر الحالي.
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-2.5 animate-dz-up">
            {filteredProducts.map((p, idx) => {
              const stock = Number(p.stock || 0);
              const minStock = Number(p.minStock ?? 5);
              const isOut = stock === 0;
              const isLow = stock > 0 && stock <= minStock;

              const cost = Number(p.costPrice || 0);
              const sell = Number(p.sellPrice || 0);
              const profit = sell - cost;
              const margin = sell > 0 ? Math.round((profit / sell) * 100) : 0;

              const colorsText = (p.colors || []).join(" / ");
              const sizesText = (p.sizes || []).join(", ");
              const metaLine = [colorsText, sizesText]
                .filter(Boolean)
                .join(" • ");

              return (
                <div
                  key={p._id}
                  style={{ animationDelay: `${Math.min(idx, 6) * 0.04}s` }}
                  className="dz-card group px-4 py-3.5 flex flex-col xl:flex-row xl:items-center justify-between gap-4 hover:-translate-y-0.5 hover:border-[#2e2e2e] transition animate-dz-up"
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] text-sky-400 bg-sky-500/10 border border-sky-500/20 px-2 py-0.5 rounded-md">
                        {p.sku}
                      </span>
                      <span
                        className={`text-[11px] px-2.5 py-0.5 rounded-md font-semibold border ${
                          isOut
                            ? "bg-red-500/15 text-red-400 border-red-500/30"
                            : isLow
                            ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
                            : "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                        }`}
                      >
                        {isOut ? "نافد" : isLow ? "منخفض" : "متوفر"}
                      </span>
                      <h3 className="text-sm font-bold text-white truncate">
                        {p.name}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
                      <span className="text-sky-400/90">
                        {getCategoryPath(p.categoryId)}
                      </span>
                      {metaLine && (
                        <span className="text-zinc-500 truncate">
                          {metaLine}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between xl:justify-end gap-3 pt-2.5 xl:pt-0 border-t xl:border-t-0 border-[#171717]">
                    <div className="inline-flex items-center gap-2 rounded-lg border border-[#242424] bg-[#090909] px-1.5 py-1">
                      <button
                        type="button"
                        onClick={() => onAdjustStock?.(p, -1)}
                        disabled={stock <= 0}
                        className="h-6 w-6 rounded-md flex items-center justify-center text-zinc-300 hover:bg-[#1a1a1a] disabled:opacity-35 transition"
                        title="إنقاص قطعة"
                      >
                        <Minus size={13} />
                      </button>
                      <span className="min-w-[24px] text-center text-xs font-bold text-white">
                        {stock}
                      </span>
                      <button
                        type="button"
                        onClick={() => onAdjustStock?.(p, 1)}
                        className="h-6 w-6 rounded-md flex items-center justify-center text-zinc-300 hover:bg-[#1a1a1a] transition"
                        title="زيادة قطعة"
                      >
                        <Plus size={13} />
                      </button>
                    </div>

                    <div className="rounded-lg border border-[#1d1d1d] bg-[#080808] px-3 py-1.5 text-xs">
                      <span className="text-zinc-500 ml-1.5">الربح:</span>
                      <span
                        dir="ltr"
                        className={`font-semibold ${
                          profit >= 0 ? "text-emerald-400" : "text-red-400"
                        }`}
                      >
                        {profit >= 0
                          ? `+${profit.toLocaleString()}`
                          : profit.toLocaleString()}{" "}
                        ({margin}%)
                      </span>
                    </div>

                    <div className="text-left min-w-[84px]">
                      <div className="text-[10px] text-zinc-500">
                        البيع / التكلفة
                      </div>
                      <div dir="ltr" className="text-xs font-bold text-white">
                        <span className="text-zinc-500 font-normal">
                          {cost.toLocaleString()}
                        </span>
                        <span className="mx-1 text-zinc-600">/</span>
                        <span>{sell.toLocaleString()}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 xl:border-r xl:border-[#1c1c1c] xl:pr-3">
                      <button
                        type="button"
                        onClick={() => onEditProduct?.(p)}
                        className="h-8 px-2.5 rounded-lg border border-[#242424] bg-[#101010] text-zinc-300 hover:text-sky-400 hover:border-sky-500/40 inline-flex items-center gap-1 text-xs transition"
                        title="تعديل"
                      >
                        <Pencil size={13} />
                        <span className="hidden sm:inline">تعديل</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteProduct?.(p)}
                        className="h-8 px-2.5 rounded-lg border border-[#242424] bg-[#101010] text-zinc-400 hover:text-red-400 hover:border-red-500/40 inline-flex items-center gap-1 text-xs transition"
                        title="حذف"
                      >
                        <Trash2 size={13} />
                        <span className="hidden sm:inline">حذف</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredProducts.length === 0 && (
              <div className="dz-card p-8 text-center text-xs text-zinc-500">
                لا توجد منتجات مطابقة للفلتر الحالي.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right Categories Tree Column (Recursive up to any depth) */}
      <aside className="xl:col-span-3 xl:order-1 dz-card p-4 space-y-3 h-fit animate-dz-up delay-2">
        <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-[#181818]">
          <div className="text-right">
            <h2 className="text-sm font-bold text-white">أقسام المخزن</h2>
            <p className="text-[11px] text-zinc-500">
              أقسام رئيسية وفرعية متداخلة
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenCategoryModal?.(null)}
            className="h-9 w-9 shrink-0 rounded-xl bg-[#0070f3] hover:bg-blue-500 flex items-center justify-center text-white transition shadow-sm shadow-blue-600/20"
            title="إضافة قسم رئيسي"
          >
            <FolderPlus size={17} />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setSelectedCategoryId("all")}
          className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition ${
            selectedCategoryId === "all"
              ? "bg-white text-black shadow-sm"
              : "bg-[#111] text-zinc-200 hover:bg-[#171717]"
          }`}
        >
          <span className="flex items-center gap-2">
            <Layers size={15} />
            جميع المنتجات والأقسام
          </span>
          <span
            className={`px-2 py-0.5 rounded-md text-[11px] ${
              selectedCategoryId === "all"
                ? "bg-black/10 text-black"
                : "bg-[#1d1d1d] text-zinc-400"
            }`}
          >
            {products.length}
          </span>
        </button>

        <div className="space-y-1.5">
          {rootCategories.map((root) => (
            <CategoryTreeNode
              key={extractId(root._id)}
              node={root}
              level={0}
              childrenByParent={childrenByParent}
              expandedMap={expandedNodes}
              onToggleExpand={handleToggleExpand}
              selectedCategoryId={selectedCategoryId}
              onSelectCategory={setSelectedCategoryId}
              countProductsInCategory={countProductsInCategory}
              onAddSubCategory={onAddSubCategory}
              onEditCategory={onEditCategory}
              onDeleteCategory={onDeleteCategory}
            />
          ))}
        </div>
      </aside>
    </div>
  );
}
