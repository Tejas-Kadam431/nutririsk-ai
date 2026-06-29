export default function InputField({ label, unit, name, value, onChange, placeholder = "0" }) {
  return (
    <label className="group block rounded-2xl border border-white/10 bg-slate-950/45 p-4 transition focus-within:border-emerald-400/70 focus-within:bg-slate-950/70 focus-within:ring-4 focus-within:ring-emerald-400/10">
      <div className="mb-2 flex items-start justify-between gap-3">
        <span className="text-sm font-bold text-slate-100">{label}</span>
        {unit && (
          <span className="rounded-full bg-white/5 px-2.5 py-1 text-[11px] font-bold text-slate-400 ring-1 ring-white/10">
            {unit}
          </span>
        )}
      </div>
      <input
        id={name}
        type="number"
        min="0"
        step="any"
        name={name}
        value={value}
        onChange={onChange}
        required
        placeholder={placeholder}
        autoComplete="off"
        className="w-full border-0 bg-transparent text-2xl font-black text-white outline-none placeholder:text-slate-700"
      />
    </label>
  );
}
