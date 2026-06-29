function statusClasses(status = "") {
  const value = String(status).toLowerCase();
  if (value.includes("high")) return "bg-rose-400/10 text-rose-300 ring-rose-400/20";
  if (value.includes("moderate") || value.includes("medium")) return "bg-amber-400/10 text-amber-300 ring-amber-400/20";
  if (value.includes("good") || value.includes("low") || value.includes("normal")) return "bg-emerald-400/10 text-emerald-300 ring-emerald-400/20";
  return "bg-slate-400/10 text-slate-300 ring-slate-400/20";
}

function valueText(item) {
  if (item.display) return item.display;
  if (item.value == null) return "-";
  return String(item.value);
}

function limitText(item) {
  return item.limit || item.threshold || "-";
}

export default function NutritionAnalysis({ analysis = [] }) {
  return (
    <section className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-6 shadow-2xl shadow-black/20 backdrop-blur-xl">
      <div className="mb-5 flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-400/10 text-xl ring-1 ring-emerald-400/20">🥗</div>
        <div>
          <h3 className="text-xl font-black tracking-tight text-white">Nutrition Analysis</h3>
          <p className="text-sm text-slate-400">Rule-based nutrient interpretation</p>
        </div>
      </div>

      {analysis.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-5 text-center text-sm text-slate-400">
          No nutrition analysis returned.
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-white/10">
          <div className="hidden grid-cols-[1fr_0.8fr_0.9fr_0.8fr_1.2fr] gap-4 bg-white/5 px-4 py-3 text-xs font-black uppercase tracking-wide text-slate-500 md:grid">
            <span>Nutrient</span>
            <span>Value</span>
            <span>Limit</span>
            <span>Status</span>
            <span>Effect</span>
          </div>

          <div className="divide-y divide-white/10 bg-slate-950/35">
            {analysis.map((item, index) => (
              <div key={`${item.nutrient}-${index}`} className="grid gap-3 px-4 py-4 text-sm md:grid-cols-[1fr_0.8fr_0.9fr_0.8fr_1.2fr] md:items-center">
                <div>
                  <p className="font-black text-white">{item.nutrient || "Nutrient"}</p>
                  <p className="mt-1 text-xs text-slate-500 md:hidden">{item.effect || "-"}</p>
                </div>
                <p className="font-bold text-slate-200">{valueText(item)}</p>
                <p className="text-slate-400">{limitText(item)}</p>
                <span className={`w-fit rounded-full px-3 py-1 text-xs font-black ring-1 ${statusClasses(item.status)}`}>
                  {item.status || "Info"}
                </span>
                <p className="hidden text-slate-400 md:block">{item.effect || "-"}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
