"use client";

import { useEffect, useMemo, useState } from "react";
import Footer from "@/components/Footer";
import GuideSection from "@/components/GuideSection";
import {
  Bell,
  BookOpen,
  Menu,
  X,
  Plus,
  Wallet,
  FolderPlus,
  PackagePlus,
  ShoppingBag,
  FilePlus2,
  Diamond,
  LayoutGrid,
  Boxes,
  ReceiptText,
  Truck,
  Layers,
  TrendingUp,
  Landmark,
  AlertTriangle,
  Flame,
} from "lucide-react";
import SalesSection from "@/components/SalesSection";
import PurchasesSection from "@/components/PurchasesSection";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { apiRequest } from "@/lib/api";
import AnimatedNumber from "@/components/AnimatedNumber";
import InventorySection from "@/components/InventorySection";
import CategoryModal from "@/components/CategoryModal";
import ConfirmDeleteModal from "@/components/ConfirmDeleteModal";
import EditProductModal from "@/components/EditProductModal";
import ProductModal from "@/components/ProductModal";
import SupplierModal from "@/components/SupplierModal";
import PurchaseModal from "@/components/PurchaseModal";
import PaymentModal from "@/components/PaymentModal";
import SaleModal from "@/components/SaleModal";

const ARABIC_MONTHS = [
  "يناير",
  "فبراير",
  "مارس",
  "أبريل",
  "مايو",
  "يونيو",
  "يوليو",
  "أغسطس",
  "سبتمبر",
  "أكتوبر",
  "نوفمبر",
  "ديسمبر",
];

const CATEGORY_COLORS = [
  "#0ea5e9",
  "#10b981",
  "#f59e0b",
  "#a855f7",
  "#ec4899",
  "#06b6d4",
];

function extractId(value) {
  if (!value) return "";
  if (typeof value === "object") {
    return String(value._id || value.id || "").trim();
  }
  const str = String(value).trim();
  return str === "null" || str === "undefined" ? "" : str;
}

function normalizeSalesResponse(data) {
  if (Array.isArray(data)) {
    return { sales: data, summary: {} };
  }
  if (data && typeof data === "object") {
    return {
      sales: Array.isArray(data.sales) ? data.sales : [],
      summary: data.summary || {},
    };
  }
  return { sales: [], summary: {} };
}

export default function HomePage() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [stats, setStats] = useState(null);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [allSales, setAllSales] = useState([]);
  const [salesData, setSalesData] = useState({ sales: [], summary: {} });
  const [salesPeriod, setSalesPeriod] = useState("day");
  const [salesValue, setSalesValue] = useState("");
  const [currentMonthKey, setCurrentMonthKey] = useState("");
  const [showAlertsDrawer, setShowAlertsDrawer] = useState(false);

  const [openCategoryModal, setOpenCategoryModal] = useState(false);
  const [categoryParentId, setCategoryParentId] = useState(null);
  const [editingCategory, setEditingCategory] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [openProductModal, setOpenProductModal] = useState(false);
  const [openSupplierModal, setOpenSupplierModal] = useState(false);
  const [openPurchaseModal, setOpenPurchaseModal] = useState(false);
  const [openSaleModal, setOpenSaleModal] = useState(false);
  const [selectedPurchase, setSelectedPurchase] = useState(null);

  async function loadAll() {
    const results = await Promise.allSettled([
      apiRequest("/dashboard/stats"),
      apiRequest("/categories"),
      apiRequest("/products"),
      apiRequest("/suppliers"),
      apiRequest("/purchases"),
      apiRequest("/sales?period=all"),
    ]);

    const [stRes, catsRes, prodsRes, supsRes, pursRes, salesRes] = results;

    if (stRes.status === "fulfilled") setStats(stRes.value);
    if (catsRes.status === "fulfilled") {
      setCategories(Array.isArray(catsRes.value) ? catsRes.value : []);
    }
    if (prodsRes.status === "fulfilled") {
      setProducts(Array.isArray(prodsRes.value) ? prodsRes.value : []);
    }
    if (supsRes.status === "fulfilled") {
      setSuppliers(Array.isArray(supsRes.value) ? supsRes.value : []);
    }
    if (pursRes.status === "fulfilled") {
      setPurchases(Array.isArray(pursRes.value) ? pursRes.value : []);
    }
    if (salesRes.status === "fulfilled") {
      const normalizedSales = normalizeSalesResponse(salesRes.value);
      setAllSales(normalizedSales.sales);
    }
  }

  async function loadSales(period = salesPeriod, value = salesValue) {
    try {
      const now = new Date();
      const fallbackValue = `${now.getFullYear()}-${String(
        now.getMonth() + 1
      ).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
      const queryValue = value || fallbackValue;
      const data = await apiRequest(
        `/sales?period=${period}&value=${queryValue}`
      );
      setSalesData(normalizeSalesResponse(data));
    } catch {
      setSalesData({ sales: [], summary: {} });
    }
  }

  async function refreshAll() {
    await Promise.all([loadAll(), loadSales(salesPeriod, salesValue)]);
  }

  useEffect(() => {
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
      2,
      "0"
    )}-${String(now.getDate()).padStart(2, "0")}`;
    const monthKey = `${now.getFullYear()}-${String(
      now.getMonth() + 1
    ).padStart(2, "0")}`;
    setSalesValue(today);
    setCurrentMonthKey(monthKey);
    loadAll();
    loadSales("day", today);
  }, []);

  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === "Escape") setSidebarOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const inventoryValue = useMemo(() => {
    return products.reduce(
      (sum, p) => sum + Number(p.costPrice || 0) * Number(p.stock || 0),
      0
    );
  }, [products]);

  const categoryBreakdown = useMemo(() => {
    const roots = [];
    const rootMap = new Map();
    const parentById = new Map();

    for (const c of categories) {
      const cid = extractId(c._id);
      const pid = extractId(c.parentId);
      if (!cid) continue;
      parentById.set(cid, pid || null);
    }

    for (const c of categories) {
      const cid = extractId(c._id);
      const pid = extractId(c.parentId);
      if (!cid) continue;
      if (!pid || !parentById.has(pid)) {
        const entry = {
          id: cid,
          name: c.name || "قسم رئيسي",
          qty: 0,
          color: CATEGORY_COLORS[roots.length % CATEGORY_COLORS.length],
        };
        roots.push(entry);
        rootMap.set(cid, entry);
      }
    }

    let uncategorizedQty = 0;

    for (const p of products) {
      const qty = Number(p.stock || 0);
      let currentId = extractId(p.categoryId);
      const visited = new Set();

      while (
        currentId &&
        parentById.has(currentId) &&
        !visited.has(currentId)
      ) {
        visited.add(currentId);
        const nextParent = parentById.get(currentId);
        if (!nextParent || !parentById.has(nextParent)) break;
        currentId = nextParent;
      }

      if (currentId && rootMap.has(currentId)) {
        rootMap.get(currentId).qty += qty;
      } else {
        uncategorizedQty += qty;
      }
    }

    if (uncategorizedQty > 0) {
      roots.push({
        id: "uncategorized",
        name: "غير مصنف",
        qty: uncategorizedQty,
        color: "#71717a",
      });
    }

    return roots;
  }, [categories, products]);

  const totalRootUnits = useMemo(
    () => categoryBreakdown.reduce((sum, r) => sum + Number(r.qty || 0), 0),
    [categoryBreakdown]
  );

  const pieData = useMemo(() => {
    const nonZero = categoryBreakdown.filter((r) => Number(r.qty || 0) > 0);
    if (nonZero.length === 0) {
      return [
        {
          id: "empty",
          name: "فارغ",
          value: 1,
          color: "#1d1d1d",
          empty: true,
        },
      ];
    }
    return nonZero.map((r) => ({
      id: r.id,
      name: r.name,
      value: r.qty,
      color: r.color,
      empty: false,
    }));
  }, [categoryBreakdown]);

  const chartData = useMemo(() => {
    if (!currentMonthKey) return [];
    const [baseYear, baseMonth] = currentMonthKey.split("-").map(Number);
    const buckets = [];

    for (let i = 5; i >= 0; i--) {
      const d = new Date(baseYear, baseMonth - 1 - i, 1);
      buckets.push({
        key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
        month: ARABIC_MONTHS[d.getMonth()],
        sales: 0,
        profit: 0,
        purchases: 0,
      });
    }

    const bucketMap = Object.fromEntries(buckets.map((b) => [b.key, b]));

    for (const s of allSales) {
      const dt = new Date(s.saleDate || s.createdAt);
      if (Number.isNaN(dt.getTime())) continue;
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(
        2,
        "0"
      )}`;
      if (bucketMap[key]) {
        bucketMap[key].sales += Number(s.totalAmount || 0);
        bucketMap[key].profit += Number(s.profit ?? s.totalProfit ?? 0);
      }
    }

    for (const p of purchases) {
      const dt = new Date(p.purchaseDate || p.createdAt);
      if (Number.isNaN(dt.getTime())) continue;
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(
        2,
        "0"
      )}`;
      if (bucketMap[key]) {
        bucketMap[key].purchases += Number(p.totalAmount || 0);
      }
    }

    return buckets;
  }, [currentMonthKey, allSales, purchases]);

  const totalDebt = stats?.totalSupplierDebt || 0;
  const lowStockList = stats?.lowStockProducts || [];
  const topProducts = stats?.topProducts || [];

  const groupedTopProducts = useMemo(() => {
    const map = new Map();

    for (let idx = 0; idx < topProducts.length; idx += 1) {
      const item = topProducts[idx] || {};
      const id = extractId(item.productId || item.id || item._id);
      const name = String(
        item.name || item.productName || "صنف غير مسمى"
      ).trim();
      const key = id ? `id:${id}` : `name:${name || idx}`;

      const prev = map.get(key);
      if (prev) {
        prev.qty =
          Number(prev.qty || 0) + Number(item.qty ?? item.quantity ?? 0);
        prev.revenue = Number(prev.revenue || 0) + Number(item.revenue || 0);
        prev.profit = Number(prev.profit || 0) + Number(item.profit || 0);
      } else {
        map.set(key, {
          ...item,
          _key: key,
          name,
          qty: Number(item.qty ?? item.quantity ?? 0),
          revenue: Number(item.revenue || 0),
          profit: Number(item.profit || 0),
        });
      }
    }

    return Array.from(map.values()).sort(
      (a, b) => Number(b.revenue || 0) - Number(a.revenue || 0)
    );
  }, [topProducts]);

  const maxRevenue = Math.max(
    ...groupedTopProducts.map((p) => Number(p.revenue || 0)),
    1
  );

  const navItems = [
    { id: "dashboard", label: "لوحة التحكم والإحصائيات", icon: LayoutGrid },
    {
      id: "inventory",
      label: "المخزن والأقسام",
      icon: Boxes,
      badge: products.length,
    },
    {
      id: "sales",
      label: "عمليات البيع",
      icon: ReceiptText,
      badge: allSales.length,
    },
    {
      id: "purchases",
      label: "الموردين والتوريدات",
      icon: Truck,
      badge: totalDebt > 0 ? totalDebt.toLocaleString() : null,
      amber: true,
    },
    { id: "guide", label: "دليل الاستخدام", icon: BookOpen },
  ];

  const headerMeta = {
    dashboard: {
      title: "لوحة التحكم والإحصائيات",
      sub: "مؤشرات الأداء، صافي الأرباح، مستحقات الموردين، وحالة المخزون",
    },
    inventory: {
      title: "المخزن والأقسام",
      sub: "إدارة الأقسام الرئيسية والفرعية والمنتجات وحركة الكميات",
    },
    sales: {
      title: "عمليات البيع",
      sub: "تقارير وفواتير المبيعات منظمة يومياً وشهرياً وسنوياً",
    },
    purchases: {
      title: "الموردين والتوريدات",
      sub: "حسابات الموردين، فواتير التوريد، وتسجيل الدفعات الجزئية",
    },
    guide: {
      title: "دليل الاستخدام",
      sub: "شرح تفصيلي مدعوم بالصور لكل أقسام النظام والفواتير",
    },
  }[activeTab];

  return (
    <div dir="rtl" className="min-h-screen flex flex-row text-white">
      {/* Backdrop on small screens */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-xs lg:hidden"
          aria-hidden="true"
        />
      )}

      {/* Responsive Sidebar (Drawer on small screens, static on lg+) */}
      <aside
        className={`fixed inset-y-0 right-0 z-50 w-64 shrink-0 border-l border-[#1a1a1a] bg-[#080808]/95 p-4 flex flex-col justify-between text-right transition-transform duration-300 ease-out lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between px-1">
            <div>
              <div className="text-sm font-bold leading-tight">دار الزين</div>
              <div className="text-[11px] text-zinc-500">
                Dar Al-Zain Inventory
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="h-9 w-9 rounded-xl border border-[#242424] bg-[#111] flex items-center justify-center text-zinc-400 hover:text-white lg:hidden"
                aria-label="إغلاق القائمة"
              >
                <X size={17} />
              </button>
              <div className="h-9 w-9 rounded-xl border border-[#242424] bg-[#111] flex items-center justify-center">
                <Diamond size={17} className="text-zinc-200" />
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <p className="px-2 text-[11px] text-zinc-500 mb-2">
              التنقل الرئيسي
            </p>
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs transition ${
                    active
                      ? "bg-[#161616] text-white border border-[#2a2a2a]"
                      : "text-zinc-400 hover:bg-[#111] hover:text-zinc-200 border border-transparent"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      size={16}
                      className={active ? "text-sky-400" : "text-zinc-500"}
                    />
                    {item.label}
                  </span>
                  {item.badge !== null && item.badge !== undefined && (
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-md font-semibold ${
                        item.amber
                          ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                          : "bg-[#1e1e1e] text-zinc-300"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="space-y-1 pt-2 border-t border-[#161616]">
            <p className="px-2 text-[11px] text-zinc-500 mb-2">إجراءات سريعة</p>
            <button
              onClick={() => {
                setEditingCategory(null);
                setCategoryParentId(null);
                setOpenCategoryModal(true);
                setSidebarOpen(false);
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-zinc-300 hover:bg-[#111] transition text-right"
            >
              <FolderPlus size={15} className="text-sky-400" /> قسم رئيسي / فرعي
              جديد
            </button>
            <button
              onClick={() => {
                setOpenProductModal(true);
                setSidebarOpen(false);
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-zinc-300 hover:bg-[#111] transition text-right"
            >
              <PackagePlus size={15} className="text-violet-400" /> إضافة منتج
              جديد
            </button>
            <button
              onClick={() => {
                setOpenSaleModal(true);
                setSidebarOpen(false);
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-zinc-300 hover:bg-[#111] transition text-right"
            >
              <ShoppingBag size={15} className="text-emerald-400" /> تسجيل عملية
              بيع
            </button>
            <button
              onClick={() => {
                setOpenPurchaseModal(true);
                setSidebarOpen(false);
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-zinc-300 hover:bg-[#111] transition text-right"
            >
              <FilePlus2 size={15} className="text-amber-400" /> فاتورة توريد
              بضاعة
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-[#1a1a1a] bg-[#0c0c0c] p-3 space-y-1">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-zinc-500">حالة التخزين</span>
            <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 dz-pulse-dot" />
              متصل بـ MongoDB
            </span>
          </div>
          <p className="text-[10px] text-zinc-600">
            مزامنة فورية للمخزون والدفعات
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-h-screen flex flex-col p-5 md:p-6 overflow-y-auto text-right">
        <div className="space-y-5 flex-1">
          {/* Top Bar */}
          <header className="flex flex-wrap items-center justify-between gap-4 animate-dz-up">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="inline-flex items-center justify-center h-9 w-9 rounded-lg border border-[#222] bg-[#0c0c0c] text-zinc-300 hover:bg-[#141414] transition lg:hidden"
                aria-label="فتح القائمة"
                title="القائمة"
              >
                <Menu size={17} />
              </button>
              <div>
                <h1 className="text-xl font-bold tracking-tight">
                  {headerMeta.title}
                </h1>
                <p className="text-xs text-zinc-500">{headerMeta.sub}</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setShowAlertsDrawer((v) => !v)}
                className="relative inline-flex items-center justify-center h-9 w-9 rounded-lg border border-[#222] bg-[#0c0c0c] text-zinc-300 hover:bg-[#141414] transition"
                title="تنبيهات النواقص"
              >
                <Bell size={16} />
                {lowStockList.length > 0 && (
                  <span className="absolute -top-1.5 -left-1.5 h-4 min-w-4 px-1 rounded-full bg-red-600 text-[10px] font-bold text-white flex items-center justify-center">
                    {lowStockList.length}
                  </span>
                )}
              </button>

              <button
                onClick={() => setOpenSaleModal(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0070f3] hover:bg-blue-500 px-3.5 py-2 text-xs font-semibold text-white transition"
              >
                <Plus size={15} /> بيع جديد
              </button>
            </div>
          </header>

          {showAlertsDrawer && (
            <div className="dz-card-alert p-4 flex flex-wrap items-center justify-between gap-3 animate-dz-up">
              <div className="text-xs text-red-200">
                يوجد <strong>{lowStockList.length}</strong> موديل وصل لحد
                التنبيه في المخزون.
              </div>
              <button
                onClick={() => {
                  setShowAlertsDrawer(false);
                  setOpenPurchaseModal(true);
                }}
                className="rounded-lg bg-red-600 hover:bg-red-500 px-3 py-1.5 text-xs font-medium text-white"
              >
                إصدار فاتورة توريد
              </button>
            </div>
          )}

          {/* DASHBOARD TAB */}
          {activeTab === "dashboard" && stats && (
            <div key="dashboard" className="space-y-4">
              {/* 5 KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3.5">
                <div className="dz-card p-4 flex flex-col justify-between min-h-[116px] animate-dz-up delay-1">
                  <div className="flex items-center justify-between text-zinc-400 text-xs">
                    <span>قيمة المخزون</span>
                    <Layers size={15} className="text-zinc-500" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-white">
                      <AnimatedNumber value={inventoryValue} />
                    </div>
                    <div className="text-[11px] text-zinc-500 mt-1">
                      {stats.totalStockUnits} قطعة في {stats.totalProducts}{" "}
                      موديل
                    </div>
                  </div>
                </div>

                <div className="dz-card p-4 flex flex-col justify-between min-h-[116px] animate-dz-up delay-2">
                  <div className="flex items-center justify-between text-zinc-400 text-xs">
                    <span>إجمالي المبيعات</span>
                    <TrendingUp size={15} className="text-sky-400" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-sky-400">
                      <AnimatedNumber value={stats.totalSales || 0} />
                    </div>
                    <div className="text-[11px] text-emerald-400 mt-1">
                      {allSales.length} فاتورة بيع
                    </div>
                  </div>
                </div>

                <div className="dz-card p-4 flex flex-col justify-between min-h-[116px] animate-dz-up delay-3">
                  <div className="flex items-center justify-between text-zinc-400 text-xs">
                    <span>صافي الأرباح</span>
                    <Wallet size={15} className="text-emerald-400" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-emerald-400">
                      <AnimatedNumber value={stats.totalProfit || 0} />
                    </div>
                    <div className="text-[11px] text-zinc-500 mt-1">
                      المبيعات - التكلفة - الخصم
                    </div>
                  </div>
                </div>

                <div className="dz-card p-4 flex flex-col justify-between min-h-[116px] animate-dz-up delay-4">
                  <div className="flex items-center justify-between text-zinc-400 text-xs">
                    <span>مستحقات الموردين</span>
                    <Landmark size={15} className="text-amber-400" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-amber-400">
                      <AnimatedNumber value={totalDebt} />
                    </div>
                    <button
                      onClick={() => setActiveTab("purchases")}
                      className="text-[11px] text-amber-500/90 hover:underline mt-1 block text-right"
                    >
                      سداد / مراجعة الحسابات ←
                    </button>
                  </div>
                </div>

                <div className="dz-card-alert p-4 flex flex-col justify-between min-h-[116px] animate-dz-up delay-5">
                  <div className="flex items-center justify-between text-red-300/90 text-xs">
                    <span>تنبيهات النواقص</span>
                    <AlertTriangle size={15} className="text-red-400" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-red-400">
                      <AnimatedNumber value={lowStockList.length} />
                    </div>
                    <button
                      onClick={() => setActiveTab("inventory")}
                      className="text-[11px] text-red-400 hover:underline mt-1 block text-right"
                    >
                      عرض النواقص ←
                    </button>
                  </div>
                </div>
              </div>

              {/* Middle Row: Donut Category Breakdown + Line Chart */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="dz-card p-5 lg:col-span-4 flex flex-col justify-between min-h-[330px] animate-dz-up delay-3">
                  <div>
                    <h2 className="text-sm font-bold text-white">
                      توزيع المخزون حسب الأقسام الرئيسية
                    </h2>
                    <p className="text-[11px] text-zinc-500 mt-0.5">
                      إجمالي القطع داخل كل قسم وفروعه
                    </p>
                  </div>

                  <div dir="ltr" className="relative h-[195px] w-full my-auto">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={56}
                          outerRadius={78}
                          paddingAngle={totalRootUnits > 0 ? 3 : 0}
                          stroke="none"
                        >
                          {pieData.map((entry) => (
                            <Cell
                              key={entry.id || entry.name}
                              fill={entry.color}
                            />
                          ))}
                        </Pie>
                        {totalRootUnits > 0 && (
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "#0e0e0e",
                              border: "1px solid #262626",
                              borderRadius: "10px",
                              fontSize: "12px",
                            }}
                          />
                        )}
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-xl font-bold text-white">
                        <AnimatedNumber value={totalRootUnits} />
                      </span>
                      <span className="text-[10px] text-zinc-500">
                        إجمالي القطع
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 text-xs max-h-[116px] overflow-y-auto pl-0.5">
                    {categoryBreakdown.length > 0 ? (
                      categoryBreakdown.map((cat) => (
                        <div
                          key={cat.id}
                          className="flex items-center justify-between gap-2 rounded-lg border border-[#1f1f1f] bg-[#111] px-3 py-2"
                        >
                          <span className="flex items-center gap-2 text-zinc-300 min-w-0">
                            <span
                              className="h-2 w-2 rounded-full shrink-0"
                              style={{ backgroundColor: cat.color }}
                            />
                            <span className="truncate">{cat.name}</span>
                          </span>
                          <span className="font-bold text-white shrink-0">
                            {cat.qty}
                          </span>
                        </div>
                      ))
                    ) : (
                      <div className="col-span-2 text-center text-zinc-500 py-2">
                        لا توجد أقسام رئيسية بعد
                      </div>
                    )}
                  </div>
                </div>

                <div className="dz-card p-5 lg:col-span-8 flex flex-col justify-between min-h-[330px] animate-dz-up delay-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div>
                      <h2 className="text-sm font-bold text-white">
                        المبيعات والأرباح والتوريدات
                      </h2>
                      <p className="text-[11px] text-zinc-500">
                        مقارنة الأداء الشهري بناءً على بيانات النظام
                      </p>
                    </div>
                    <div className="flex items-center gap-4 text-[11px] text-zinc-300">
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-sky-500" />{" "}
                        المبيعات
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />{" "}
                        الأرباح
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-amber-500" />{" "}
                        التوريدات
                      </span>
                    </div>
                  </div>

                  <div dir="ltr" className="h-[245px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData}>
                        <CartesianGrid stroke="#1a1a1a" strokeDasharray="3 3" />
                        <XAxis dataKey="month" stroke="#666" fontSize={11} />
                        <YAxis stroke="#666" fontSize={11} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#0e0e0e",
                            border: "1px solid #262626",
                            borderRadius: "10px",
                            fontSize: "12px",
                          }}
                        />
                        <Line
                          type="monotone"
                          dataKey="sales"
                          name="المبيعات"
                          stroke="#0ea5e9"
                          strokeWidth={2.2}
                          dot={{ r: 3 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="profit"
                          name="الأرباح"
                          stroke="#10b981"
                          strokeWidth={2.2}
                          dot={{ r: 3 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="purchases"
                          name="التوريدات"
                          stroke="#f59e0b"
                          strokeWidth={2}
                          strokeDasharray="4 4"
                          dot={{ r: 3 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Bottom Row: Low Stock + Top Products */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="dz-card p-5 lg:col-span-5 space-y-3 animate-dz-up delay-5">
                  <div>
                    <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
                      <Flame size={15} className="text-red-400" />
                      تنبيهات نفاد المخزون السريع
                    </h2>
                    <p className="text-[11px] text-zinc-500">
                      موديلات تحتاج فاتورة توريد جديدة
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    {lowStockList.slice(0, 3).map((item) => (
                      <div
                        key={extractId(item._id) || item.name}
                        className="flex items-center justify-between rounded-xl border border-[#1f1f1f] bg-[#111] px-3.5 py-2.5 transition hover:border-[#2e2e2e]"
                      >
                        <div>
                          <div className="text-xs font-semibold text-white">
                            {item.name}
                          </div>
                          <div className="text-[11px] text-amber-400 mt-0.5">
                            المتبقي: {item.stock} قطعة •{" "}
                            {item.categoryId?.name || "مخزن"}
                          </div>
                        </div>
                        <button
                          onClick={() => setOpenPurchaseModal(true)}
                          className="rounded-lg bg-sky-600 hover:bg-sky-500 px-3 py-1.5 text-xs font-medium text-white transition"
                        >
                          توريد
                        </button>
                      </div>
                    ))}
                    {lowStockList.length === 0 && (
                      <p className="text-xs text-zinc-500 py-5 text-center">
                        لا توجد نواقص حالياً.
                      </p>
                    )}
                  </div>
                </div>

                <div className="dz-card p-5 lg:col-span-7 space-y-4 animate-dz-up delay-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
                        <Flame size={15} className="text-orange-400" />
                        الأكثر مبيعاً في دار الزين
                      </h2>
                      <p className="text-[11px] text-zinc-500">
                        أعلى المنتجات إيراداً وحركة
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab("inventory")}
                      className="text-xs text-sky-400 hover:underline"
                    >
                      إدارة المخزن ←
                    </button>
                  </div>

                  <div className="space-y-3.5">
                    {groupedTopProducts.slice(0, 3).map((item, i) => {
                      const pct = Math.max(
                        12,
                        Math.round(
                          (Number(item.revenue || 0) / maxRevenue) * 100
                        )
                      );
                      return (
                        <div key={`${item._key}-${i}`} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-white">
                              {i + 1}. {item.name}
                            </span>
                            <span className="font-bold text-sky-400 num-ltr">
                              {Number(item.revenue || 0).toLocaleString()} ج.م
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-zinc-500">
                            <span>{item.qty} قطعة مباعة</span>
                            <span>{pct}%</span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-[#1a1a1a] overflow-hidden">
                            <div
                              style={{
                                width: `${pct}%`,
                                animationDelay: `${i * 0.12}s`,
                              }}
                              className="h-full rounded-full bg-gradient-to-l from-sky-500 to-emerald-400 dz-bar-fill"
                            />
                          </div>
                        </div>
                      );
                    })}
                    {groupedTopProducts.length === 0 && (
                      <p className="text-xs text-zinc-500 py-5 text-center">
                        لا توجد مبيعات مسجلة بعد.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* INVENTORY & CATEGORIES TAB */}
          {activeTab === "inventory" && (
            <InventorySection
              categories={categories}
              products={products}
              onOpenCategoryModal={(parentId = null) => {
                setEditingCategory(null);
                setCategoryParentId(parentId);
                setOpenCategoryModal(true);
              }}
              onAddSubCategory={(parentCat) => {
                setEditingCategory(null);
                setCategoryParentId(parentCat._id);
                setOpenCategoryModal(true);
              }}
              onEditCategory={(cat) => {
                setEditingCategory(cat);
                setCategoryParentId(cat.parentId || null);
                setOpenCategoryModal(true);
              }}
              onDeleteCategory={(cat) => {
                const subCount = categories.filter(
                  (c) => extractId(c.parentId) === extractId(cat._id)
                ).length;
                const prodCount = products.filter(
                  (p) => extractId(p.categoryId) === extractId(cat._id)
                ).length;

                const warnings = [];
                if (subCount > 0) warnings.push(`${subCount} قسم فرعي`);
                if (prodCount > 0) warnings.push(`${prodCount} منتج`);

                setDeleteTarget({
                  type: "category",
                  item: cat,
                  title: "حذف القسم",
                  name: cat.name,
                  warning: warnings.length
                    ? `تنبيه: هذا القسم مرتبط بـ ${warnings.join(
                        " و "
                      )} — قد يتأثر التصنيف بعد الحذف.`
                    : "لا يمكن التراجع عن هذا الإجراء بعد التنفيذ.",
                });
              }}
              onOpenProductModal={() => setOpenProductModal(true)}
              onEditProduct={(product) => {
                setEditingProduct(product);
              }}
              onDeleteProduct={(product) => {
                setDeleteTarget({
                  type: "product",
                  item: product,
                  title: "حذف المنتج",
                  name: product.name,
                  warning:
                    "سيتم إزالة المنتج نهائياً من المخزن ولا يمكن التراجع.",
                });
              }}
              onAdjustStock={async (product, delta) => {
                const nextStock = Math.max(
                  0,
                  Number(product.stock || 0) + delta
                );
                await apiRequest(`/products/${product._id}`, {
                  method: "PUT",
                  body: JSON.stringify({ stock: nextStock }),
                });
                await refreshAll();
              }}
            />
          )}

          {/* PURCHASES TAB */}
          {activeTab === "purchases" && (
            <PurchasesSection
              suppliers={suppliers}
              purchases={purchases}
              onOpenSupplierModal={() => setOpenSupplierModal(true)}
              onOpenPurchaseModal={() => setOpenPurchaseModal(true)}
              onSelectPurchasePayment={(p) => setSelectedPurchase(p)}
              onDeleteSupplier={(sup) => {
                setDeleteTarget({
                  type: "supplier",
                  item: sup,
                  title: "حذف المورد",
                  name: sup.name,
                  warning:
                    Number(sup.totalRemaining || 0) > 0
                      ? `تنبيه: هذا المورد عليه متبقي ${Number(
                          sup.totalRemaining
                        ).toLocaleString()} ج.م.`
                      : "لا يمكن التراجع عن هذا الإجراء بعد التنفيذ.",
                });
              }}
              onExportBackup={() => {
                const payload = {
                  exportedAt: new Date().toISOString(),
                  categories,
                  products,
                  suppliers,
                  purchases,
                  sales: allSales,
                };
                const blob = new Blob([JSON.stringify(payload, null, 2)], {
                  type: "application/json",
                });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `dar-alzain-backup-${new Date()
                  .toISOString()
                  .slice(0, 10)}.json`;
                a.click();
                URL.revokeObjectURL(url);
              }}
              onImportBackup={async (data) => {
                await apiRequest("/backup/import", {
                  method: "POST",
                  body: JSON.stringify(data),
                });
                await refreshAll();
              }}
              onResetAllData={async () => {
                const ok = window.confirm(
                  "هل أنت متأكد من إعادة ضبط البيانات؟ لا يمكن التراجع."
                );
                if (!ok) return;
                await apiRequest("/backup/reset", { method: "POST" });
                await refreshAll();
              }}
            />
          )}

          {/* SALES TAB */}
          {activeTab === "sales" && (
            <SalesSection
              sales={salesData.sales.length ? salesData.sales : allSales}
              period={salesPeriod}
              value={salesValue}
              summary={salesData.summary || {}}
              onPeriodChange={(nextPeriod, nextVal) => {
                setSalesPeriod(nextPeriod);
                setSalesValue(nextVal);
                loadSales(nextPeriod, nextVal);
              }}
              onValueChange={(nextVal) => {
                setSalesValue(nextVal);
                loadSales(salesPeriod, nextVal);
              }}
              onOpenSaleModal={() => setOpenSaleModal(true)}
            />
          )}

          {/* GUIDE TAB */}
          {activeTab === "guide" && (
            <GuideSection
              onNavigateTab={(tab) => {
                setActiveTab(tab);
                setSidebarOpen(false);
              }}
            />
          )}
        </div>

        <Footer brandName="دار الزين" handle="HmadaRedmi" className="mt-8" />
      </main>

      {/* Modals */}
      <CategoryModal
        isOpen={openCategoryModal}
        defaultParentId={categoryParentId}
        editingCategory={editingCategory}
        onClose={() => {
          setOpenCategoryModal(false);
          setCategoryParentId(null);
          setEditingCategory(null);
        }}
        categories={categories}
        onSuccess={refreshAll}
      />
      <EditProductModal
        isOpen={!!editingProduct}
        product={editingProduct}
        categories={categories}
        onClose={() => setEditingProduct(null)}
        onSuccess={refreshAll}
      />
      <ConfirmDeleteModal
        isOpen={!!deleteTarget}
        title={deleteTarget?.title}
        itemName={deleteTarget?.name}
        warningText={deleteTarget?.warning}
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget?.item?._id) return;

          const { type, item } = deleteTarget;
          const endpoints = {
            category: `/categories/${item._id}`,
            product: `/products/${item._id}`,
            supplier: `/suppliers/${item._id}`,
          };

          const endpoint = endpoints[type];
          if (!endpoint) return;

          await apiRequest(endpoint, { method: "DELETE" });

          if (type === "category" && editingCategory?._id === item._id) {
            setEditingCategory(null);
          }
          if (type === "product" && editingProduct?._id === item._id) {
            setEditingProduct(null);
          }
          if (
            type === "supplier" &&
            extractId(selectedPurchase?.supplierId) === extractId(item._id)
          ) {
            setSelectedPurchase(null);
          }

          await refreshAll();
        }}
      />
      <ProductModal
        isOpen={openProductModal}
        onClose={() => setOpenProductModal(false)}
        categories={categories}
        onSuccess={refreshAll}
      />
      <SupplierModal
        isOpen={openSupplierModal}
        onClose={() => setOpenSupplierModal(false)}
        onSuccess={refreshAll}
      />
      <PurchaseModal
        isOpen={openPurchaseModal}
        onClose={() => setOpenPurchaseModal(false)}
        suppliers={suppliers}
        products={products}
        onSuccess={refreshAll}
      />
      <PaymentModal
        isOpen={!!selectedPurchase}
        onClose={() => setSelectedPurchase(null)}
        purchase={selectedPurchase}
        onSuccess={refreshAll}
      />
      <SaleModal
        isOpen={openSaleModal}
        onClose={() => setOpenSaleModal(false)}
        products={products}
        onSuccess={refreshAll}
      />
    </div>
  );
}
