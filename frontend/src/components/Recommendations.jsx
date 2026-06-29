export default function Recommendations({ recommendations = [] }) {
  if (!recommendations.length) return null;

  return (
    <section className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-6 shadow-2xl shadow-black/20 backdrop-blur-xl">
      <div className="mb-4 flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-400/10 text-xl ring-1 ring-emerald-400/20">✅</div>
        <div>
          <h3 className="text-xl font-black tracking-tight text-white">Recommendations</h3>
          <p className="text-sm text-slate-400">Actionable food-choice guidance</p>
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {recommendations.slice(0, 3).map((rec, index) => (
          <div key={index} className="rounded-2xl border border-white/10 bg-slate-950/40 p-4 text-sm leading-6 text-slate-300">
            <span className="mb-2 inline-grid h-7 w-7 place-items-center rounded-full bg-emerald-400 text-xs font-black text-slate-950">{index + 1}</span>
            <p>{rec}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
