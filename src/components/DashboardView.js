'use client';

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  Layers,
  TrendingUp,
  Wallet,
  Landmark,
  AlertTriangle,
  Flame,
} from 'lucide-react';

export default function DashboardView({
  stats,
  products,
  chartData = [],
  onOpenSale,
  onOpenPurchase,
  onNavigate,
}) {
  if (!stats) return null;

  const womenQty = stats.rootBreakdown?.women ?? 0;
  const menQty = stats.rootBreakdown?.men ?? 0;
  const totalRoot = Math.max(1, womenQty + menQty);
  const womenPct = Math.round((womenQty / totalRoot) * 100);
  const menPct = 100 - womenPct;

  const maxRevenue = Math.max(
    ...(stats.topProducts || []).map((p) => p.revenue || 0),
    1
  );

  return (
    <div className="space-y-5">
      {/* Row 1: 5 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3.5">
        <div className="dz-card p-4 flex flex-col justify-between min-h-[118px]">
          <div className="flex items-center justify-between text-zinc-400 text-xs">
            <span>قيمة المخزون</span>
            <Layers size={15} className="text-zinc-500" />
          </div>
          <div>
            <div className="text-2xl font-bold text-white">
              {(stats.inventoryValue || 0).toLocaleString()}
            </div>
            <div className="text-[11px] text-zinc-500 mt-1">
              {stats.totalStockUnits} قطعة في {stats.totalProducts} موديل
            </div>
          </div>
        </div>

        <div className="dz-card p-4 flex flex-col justify-between min-h-[118px]">
          <div className="flex items-center justify-between text-zinc-400 text-xs">
            <span>إجمالي المبيعات</span>
            <TrendingUp size={15} className="text-sky-400" />
          </div>
          <div>
            <div className="text-2xl font-bold text-sky-400">
              {(stats.totalSales || 0).toLocaleString()}
            </div>
            <div className="text-[11px] text-emerald-400 mt-1">
              {stats.salesCount || 0} فاتورة بيع
            </div>
          </div>
        </div>

        <div className="dz-card p-4 flex flex-col justify-between min-h-[118px]">
          <div className="flex items-center justify-between text-zinc-400 text-xs">
            <span>صافي الأرباح</span>
            <Wallet size={15} className="text-emerald-400" />
          </div>
          <div>
            <div className="text-2xl font-bold text-emerald-400">
              {(stats.totalProfit || 0).toLocaleString()}
            </div>
            <div className="text-[11px] text-zinc-500 mt-1">
              المبيعات - التكلفة - الخصم
            </div>
          </div>
        </div>

        <div className="dz-card p-4 flex flex-col justify-between min-h-[118px]">
          <div className="flex items-center justify-between text-zinc-400 text-xs">
            <span>مستحقات الموردين</span>
            <Landmark size={15} className="text-amber-400" />
          </div>
          <div>
            <div className="text-2xl font-bold text-amber-400">
              {(stats.totalSupplierDebt || 0).toLocaleString()}
            </div>
            <button
              onClick={() => onNavigate('purchases')}
              className="text-[11px] text-amber-500/90 hover:underline mt-1 block text-right"
            >
              سداد / مراجعة الحسابات ←
            </button>
          </div>
        </div>

        <div className="dz-card-alert p-4 flex flex-col justify-between min-h-[118px]">
          <div className="flex items-center justify-between text-red-300/90 text-xs">
            <span>تنبيهات النواقص</span>
            <AlertTriangle size={15} className="text-red-400" />
          </div>
          <div>
            <div className="text-2xl font-bold text-red-400">
              {stats.lowStockCount || 0}
            </div>
            <button
              onClick={() => onNavigate('inventory')}
              className="text-[11px] text-red-400 hover:underline mt-1 block text-right"
            >
              عرض النواقص ←
            </button>
          </div>
        </div>
      </div>

      {/* Row 2: Distribution + Monthly Line Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="dz-card p-5 lg:col-span-4 flex flex-col justify-between min-h-[340px]">
          <div>
            <h3 className="text-sm font-bold text-white">توزيع المخزون حسب الأقسام الرئيسية</h3>
            <p className="text-[11px] text-zinc-500 mt-0.5">إجمالي القطع داخل كل قسم وفروعه</p>
          </div>

          <div className="space-y-4 my-auto">
            <div className="h-3 w-full rounded-full overflow-hidden bg-[#171717] flex">
              <div style={{ width: `${womenPct}%` }} className="bg-sky-500 h-full" />
              <div style={{ width: `${menPct}%` }} className="bg-emerald-500 h-full" />
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="flex items-center justify-between rounded-lg border border-[#1f1f1f] bg-[#111] px-3 py-2">
                <span className="flex items-center gap-2 text-zinc-300">
                  <span className="h-2 w-2 rounded-full bg-sky-500" />
                  حريمي
                </span>
                <span className="font-bold text-white">{womenQty}</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-[#1f1f1f] bg-[#111] px-3 py-2">
                <span className="flex items-center gap-2 text-zinc-300">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  رجالي
                </span>
                <span className="font-bold text-white">{menQty}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="dz-card p-5 lg:col-span-8 flex flex-col justify-between min-h-[340px]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-sm font-bold text-white">المبيعات والأرباح والتوريدات</h3>
              <p className="text-[11px] text-zinc-500">مقارنة الأداء الشهري بناءً على بيانات النظام</p>
            </div>
            <div className="flex items-center gap-4 text-[11px] text-zinc-300">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-sky-500" /> المبيعات
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500" /> الأرباح
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-amber-500" /> التوريدات
              </span>
            </div>
          </div>

          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid stroke="#1c1c1c" strokeDasharray="3 3" />
                <XAxis dataKey="month" stroke="#666" fontSize={11} />
                <YAxis stroke="#666" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0e0e0e',
                    border: '1px solid #262626',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
                <Line type="monotone" dataKey="sales" name="المبيعات" stroke="#0ea5e9" strokeWidth={2.2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="profit" name="الأرباح" stroke="#10b981" strokeWidth={2.2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="purchases" name="التوريدات" stroke="#f59e0b" strokeWidth={2} strokeDasharray="4 4" dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 3: Quick Low Stock + Top Selling */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="dz-card p-5 lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Flame size={15} className="text-red-400" />
                تنبيهات نفاد المخزون السريع
              </h3>
              <p className="text-[11px] text-zinc-500">موديلات تحتاج فاتورة توريد جديدة</p>
            </div>
          </div>

          <div className="space-y-2.5">
            {(stats.lowStockProducts || []).slice(0, 3).map((item) => (
              <div
                key={item._id}
                className="flex items-center justify-between rounded-xl border border-[#1f1f1f] bg-[#111] px-3.5 py-2.5"
              >
                <div>
                  <div className="text-xs font-semibold text-white">{item.name}</div>
                  <div className="text-[11px] text-amber-400 mt-0.5">
                    المتبقي: {item.stock} قطعة • {item.categoryId?.name || 'مخزن'}
                  </div>
                </div>
                <button
                  onClick={onOpenPurchase}
                  className="rounded-lg bg-sky-600 hover:bg-sky-500 px-3 py-1.5 text-xs font-medium text-white transition"
                >
                  توريد
                </button>
              </div>
            ))}
            {(!stats.lowStockProducts || stats.lowStockProducts.length === 0) && (
              <p className="text-xs text-zinc-500 py-4 text-center">لا توجد نواقص حالياً.</p>
            )}
          </div>
        </div>

        <div className="dz-card p-5 lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Flame size={15} className="text-orange-400" />
                الأكثر مبيعاً في دار الزين
              </h3>
              <p className="text-[11px] text-zinc-500">أعلى المنتجات إيراداً وحركة</p>
            </div>
            <button
              onClick={() => onNavigate('inventory')}
              className="text-xs text-sky-400 hover:underline"
            >
              إدارة المخزن ←
            </button>
          </div>

          <div className="space-y-3.5">
            {(stats.topProducts || []).slice(0, 3).map((item, i) => {
              const pct = Math.max(12, Math.round((item.revenue / maxRevenue) * 100));
              return (
                <div key={item.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">
                      {i + 1}. {item.name}
                    </span>
                    <span className="font-bold text-sky-400">
                      {Number(item.revenue || 0).toLocaleString()} ج.م
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-zinc-500">
                    <span>{item.qty} قطعة مباعة</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#1a1a1a] overflow-hidden">
                    <div
                      style={{ width: `${pct}%` }}
                      className="h-full rounded-full bg-gradient-to-l from-sky-500 to-emerald-400"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}