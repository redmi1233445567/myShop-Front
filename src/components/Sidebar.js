"use client";

import {
  Diamond,
  LayoutGrid,
  Boxes,
  ReceiptText,
  Truck,
  FolderPlus,
  PackagePlus,
  ShoppingBag,
  FilePlus2,
} from "lucide-react";

export default function Sidebar({
  activeTab,
  setActiveTab,
  counts,
  onOpenCategory,
  onOpenProduct,
  onOpenSale,
  onOpenPurchase,
}) {
  const navItems = [
    { id: "dashboard", label: "لوحة التحكم والإحصائيات", icon: LayoutGrid },
    {
      id: "inventory",
      label: "المخزن والأقسام",
      icon: Boxes,
      badge: counts.products,
    },
    {
      id: "sales",
      label: "عمليات البيع",
      icon: ReceiptText,
      badge: counts.sales,
    },
    {
      id: "purchases",
      label: "الموردين والتوريدات",
      icon: Truck,
      badge: counts.debt > 0 ? counts.debt.toLocaleString() : null,
      badgeAmber: true,
    },
  ];

  const quickActions = [
    {
      label: "قسم رئيسي / فرعي جديد",
      icon: FolderPlus,
      onClick: onOpenCategory,
      color: "text-sky-400",
    },
    {
      label: "إضافة منتج جديد",
      icon: PackagePlus,
      onClick: onOpenProduct,
      color: "text-violet-400",
    },
    {
      label: "تسجيل عملية بيع",
      icon: ShoppingBag,
      onClick: onOpenSale,
      color: "text-emerald-400",
    },
    {
      label: "فاتورة توريد بضاعة",
      icon: FilePlus2,
      onClick: onOpenPurchase,
      color: "text-amber-400",
    },
  ];

  return (
    <aside className="w-64 shrink-0 border-l border-[#1c1c1c] bg-[#080808] flex flex-col justify-between p-4">
      <div className="space-y-6">
        {/* Brand */}
        <div className="flex items-center gap-3 px-1">
          <div className="h-9 w-9 rounded-xl border border-[#262626] bg-[#121212] flex items-center justify-center">
            <Diamond size={18} className="text-zinc-200" />
          </div>
          <div>
            <div className="text-sm font-bold leading-tight">دار الزين</div>
            <div className="text-[11px] text-zinc-500">
              Dar Al-Zain Inventory
            </div>
          </div>
        </div>

        {/* Main Nav */}
        <div className="space-y-1.5">
          <p className="px-2 text-[11px] text-zinc-500 mb-2">التنقل الرئيسي</p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition ${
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
                      item.badgeAmber
                        ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                        : "bg-[#1f1f1f] text-zinc-300"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Quick Actions */}
        <div className="space-y-1 pt-2 border-t border-[#181818]">
          <p className="px-2 text-[11px] text-zinc-500 mb-2">إجراءات سريعة</p>
          {quickActions.map((act) => {
            const Icon = act.icon;
            return (
              <button
                key={act.label}
                onClick={act.onClick}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-zinc-300 hover:bg-[#121212] transition text-right"
              >
                <Icon size={15} className={act.color} />
                {act.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer Status */}
      <div className="rounded-xl border border-[#1b1b1b] bg-[#0c0c0c] p-3 space-y-1">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-zinc-500">حالة التخزين</span>
          <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            متصل بـ MongoDB
          </span>
        </div>
        <p className="text-[10px] text-zinc-600">
          مزامنة فورية للمخزون والدفعات
        </p>
      </div>
    </aside>
  );
}
