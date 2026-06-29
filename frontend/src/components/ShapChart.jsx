const labelMap = {
  sugars_100g: "Sugar",
  sugar: "Sugar",
  saturated_fat_100g: "Saturated Fat",
  saturated_fat: "Saturated Fat",
  fat_100g: "Fat",
  fat: "Fat",
  sodium_mg_100g: "Sodium",
  sodium: "Sodium",
  energy_100g: "Energy",
  energy: "Energy",
  fiber_100g: "Fiber",
  fiber: "Fiber",
  proteins_100g: "Protein",
  protein: "Protein",
};

function cleanFeatureName(name = "") {
  return labelMap[name] || String(name).replaceAll("_", " ");
}

function normalizeFactors(topFactors = [], featureContributions = {}) {
  if (Array.isArray(topFactors) && topFactors.length > 0) {
    return topFactors.map((factor) => {
      if (typeof factor === "string") {
        const match = factor.match(/^([+-])\s*([\w_]+)\s*\(([-\d.]+)\)$/);
        if (match) {
          const [, sign, feature, value] = match;
          return { feature, impact: Number(value) * (sign === "-" ? -1 : 1) };
        }
        return { feature: factor, impact: 0 };
      }
      return {
        feature: factor.feature || factor.name || "Unknown",
        impact: Number(factor.impact ?? factor.value ?? factor.val ?? 0),
        effect: factor.effect,
      };
    });
  }

  return Object.entries(featureContributions || {}).map(([feature, impact]) => ({
    feature,
    impact: Number(impact || 0),
  }));
}

export default function ShapChart({ topFactors = [], featureContributions = {} }) {
  const data = normalizeFactors(topFactors, featureContributions).slice(0, 7);
  const maxImpact = Math.max(...data.map((item) => Math.abs(item.impact)), 1);

  return (
    <div className="space-y-4">
      {data.length === 0 && (
        <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-5 text-center text-sm text-slate-400">
          No SHAP explanation available.
        </div>
      )}

      {data.map((item, index) => {
        const impact = Number(item.impact || 0);
        const positive = impact >= 0;
        const width = Math.max((Math.abs(impact) / maxImpact) * 100, 5);

        return (
          <div key={`${item.feature}-${index}`} className="rounded-2xl border border-white/10 bg-slate-950/40 p-4">
            <div className="mb-2 flex items-start justify-between gap-4">
              <div>
                <p className="font-black text-white">{cleanFeatureName(item.feature)}</p>
                <p className="text-xs text-slate-500">{item.effect || (positive ? "Pushes prediction toward higher risk" : "Pushes prediction toward lower risk")}</p>
              </div>
              <span className={`rounded-full px-2.5 py-1 text-xs font-black ${positive ? "bg-rose-400/10 text-rose-300" : "bg-emerald-400/10 text-emerald-300"}`}>
                {positive ? "+" : ""}{impact.toFixed(3)}
              </span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-slate-800">
              <div className={`h-full rounded-full ${positive ? "bg-rose-400" : "bg-emerald-400"}`} style={{ width: `${width}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
