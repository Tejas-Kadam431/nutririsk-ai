import React, { useEffect, useMemo, useState } from "react";

const riskLevels = {
  low: 0,
  medium: 0.5,
  high: 1,
};

const getRiskValue = (level) => {
  if (!level || typeof level !== "string") return 0.5;
  const normalized = level.trim().toLowerCase();
  return riskLevels[normalized] ?? 0.5;
};

const getColorClass = (levelValue) => {
  if (levelValue <= 0.33) return "text-emerald-700";
  if (levelValue <= 0.66) return "text-amber-700";
  return "text-rose-700";
};

export default function RiskGauge({ level }) {
  const value = useMemo(() => getRiskValue(level), [level]);
  const targetDegrees = useMemo(() => -90 + value * 180, [value]);
  const colorClass = useMemo(() => getColorClass(value), [value]);

  const [degrees, setDegrees] = useState(-90);

  useEffect(() => {
    // Animate needle movement when risk value changes
    const animation = requestAnimationFrame(() => setDegrees(targetDegrees));
    return () => cancelAnimationFrame(animation);
  }, [targetDegrees]);

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-64 h-28">
        {/* Gauge background */}
        <div className="absolute inset-x-0 bottom-0 h-14 overflow-hidden rounded-t-full border border-slate-200 bg-slate-50 shadow-inner">
          <div className="w-full h-full bg-gradient-to-r from-emerald-400 via-amber-300 to-rose-500" />
        </div>

        {/* Tick marks */}
        <div className="absolute inset-x-0 bottom-0 h-14">
          {Array.from({ length: 7 }).map((_, i) => {
            const pos = (i / 6) * 100;
            return (
              <div
                key={i}
                className="absolute bottom-0 h-4 w-[2px] bg-slate-500/50"
                style={{ left: `${pos}%`, transform: "translateX(-50%)" }}
              />
            );
          })}
        </div>

        {/* Needle */}
        <div
          className="absolute left-1/2 bottom-0 h-16 w-0.5 bg-slate-800 origin-bottom transition-transform duration-700 ease-out"
          style={{ transform: `translateX(-50%) rotate(${degrees}deg)` }}
        >
          <div className="absolute -bottom-1 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-slate-900 shadow" />
        </div>

        {/* Labels */}
        <div className="absolute inset-x-0 bottom-0 flex justify-between text-xs font-semibold">
          <span className="text-emerald-700">Low</span>
          <span className="text-amber-700">Medium</span>
          <span className="text-rose-700">High</span>
        </div>
      </div>

      <div className="flex items-baseline gap-2">
        <span className="text-sm text-slate-500">Risk:</span>
        <span className={`text-lg font-bold ${colorClass}`}>{level ?? "Unknown"}</span>
      </div>
    </div>
  );
}
