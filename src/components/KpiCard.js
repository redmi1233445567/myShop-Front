"use client";

export default function KpiCard({
  label,
  value,
  sub,
  badge,
  accent = "blue",
  progress = 65,
}) {
  const accentMap = {
    blue: "text-sky-400 border-sky-500/30 bg-sky-500/10",
    emerald: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
    amber: "text-amber-400 border-amber-500/30 bg-amber-500/10",
    neutral: "text-zinc-200 border-zinc-700 bg-zinc-800/70",
  };

  return (
    <div className="nx-card p-5 animate-fade-up flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs text-zinc-400 font-medium">{label}</p>
          <p className="text-2xl font-bold tracking-tight mt-1.5 text-white">
            {value}
          </p>
        </div>
        {badge && (
          <span
            className={`text-[11px] px-2.5 py-0.5 rounded-full border ${
              accentMap[accent] || accentMap.neutral
            }`}
          >
            {badge}
          </span>
        )}
      </div>

      <div className="space-y-2">
        <div className="nx-progress-track">
          <div
            className="nx-progress-fill"
            style={{ width: `${Math.min(100, Math.max(8, progress))}%` }}
          />
        </div>
        {sub && <p className="text-[11px] text-zinc-500">{sub}</p>}
      </div>
    </div>
  );
}
