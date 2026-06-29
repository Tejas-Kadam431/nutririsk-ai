import ShapChart from "./ShapChart";

export default function ShapChartContainer({ topFactors, featureContributions }) {
  return (
    <section className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-6 shadow-2xl shadow-black/20 backdrop-blur-xl">
      <div className="mb-5 flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-400/10 text-xl ring-1 ring-emerald-400/20">📊</div>
        <div>
          <h3 className="text-xl font-black tracking-tight text-white">SHAP Contributors</h3>
          <p className="text-sm text-slate-400">Top nutrients influencing prediction</p>
        </div>
      </div>
      <ShapChart topFactors={topFactors} featureContributions={featureContributions} />
    </section>
  );
}
