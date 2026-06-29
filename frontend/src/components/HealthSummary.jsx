export default function HealthSummary({ summary }) {
  return (
    <section className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-6 shadow-2xl shadow-black/20 backdrop-blur-xl">
      <div className="mb-4 flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-400/10 text-xl ring-1 ring-emerald-400/20">✨</div>
        <div>
          <h3 className="text-xl font-black tracking-tight text-white">Health Summary</h3>
          <p className="text-sm text-slate-400">Plain-language interpretation</p>
        </div>
      </div>
      <p className="text-base leading-7 text-slate-300">{summary}</p>
    </section>
  );
}
