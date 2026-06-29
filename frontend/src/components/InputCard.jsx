import OCRUpload from "./OCRUpload";
import InputField from "./InputField";

const fields = [
  { name: "energy", label: "Energy", unit: "kcal / 100g", placeholder: "250" },
  { name: "sugar", label: "Sugar", unit: "g / 100g", placeholder: "12" },
  { name: "fat", label: "Fat", unit: "g / 100g", placeholder: "8" },
  { name: "satFat", label: "Saturated Fat", unit: "g / 100g", placeholder: "3" },
  { name: "sodium", label: "Sodium", unit: "mg / 100g", placeholder: "420" },
  { name: "fiber", label: "Fiber", unit: "g / 100g", placeholder: "4" },
  { name: "protein", label: "Protein", unit: "g / 100g", placeholder: "6" },
];

export default function InputCard({
  form,
  setForm,
  loading,
  handleSubmit,
  error,
  mode,
  setMode,
  imagePreview,
  setImagePreview,
  setError,
}) {
  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <section className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-5 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.2em] text-emerald-300">Analyze product</p>
          <h2 className="mt-2 text-2xl font-black tracking-tight text-white">Nutrition Input</h2>
          <p className="mt-1 text-sm text-slate-400">Upload a label or enter values per 100g.</p>
        </div>
        <div className="rounded-full bg-emerald-400/10 px-3 py-1.5 text-xs font-bold text-emerald-300 ring-1 ring-emerald-400/20">
          Live API
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-950/70 p-1 ring-1 ring-white/10">
        <button
          type="button"
          onClick={() => setMode("upload")}
          className={`rounded-xl px-4 py-3 text-sm font-black transition ${
            mode === "upload" ? "bg-emerald-400 text-slate-950" : "text-slate-400 hover:bg-white/5 hover:text-white"
          }`}
        >
          Label Upload
        </button>
        <button
          type="button"
          onClick={() => setMode("manual")}
          className={`rounded-xl px-4 py-3 text-sm font-black transition ${
            mode === "manual" ? "bg-emerald-400 text-slate-950" : "text-slate-400 hover:bg-white/5 hover:text-white"
          }`}
        >
          Manual Entry
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-5">
        {mode === "upload" && (
          <div className="space-y-4">
            <OCRUpload setForm={setForm} setImagePreview={setImagePreview} onError={setError} />
            {imagePreview && (
              <div className="overflow-hidden rounded-3xl border border-white/10 bg-slate-950/40 p-3">
                <img src={imagePreview} alt="Nutrition label preview" className="max-h-52 w-full rounded-2xl object-cover" />
              </div>
            )}
            <p className="text-sm text-slate-400">
              After OCR fills the values, click analyze. You can switch to manual entry to correct extracted values.
            </p>
          </div>
        )}

        {mode === "manual" && (
          <div className="space-y-5">
            <label className="block rounded-2xl border border-white/10 bg-slate-950/45 p-4">
              <span className="mb-2 block text-sm font-bold text-slate-100">Product name</span>
              <input
                type="text"
                name="productName"
                value={form.productName || ""}
                onChange={updateField}
                placeholder="Example: Oats biscuit"
                className="w-full border-0 bg-transparent text-lg font-bold text-white outline-none placeholder:text-slate-700"
              />
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              {fields.map((field) => (
                <InputField
                  key={field.name}
                  name={field.name}
                  label={field.label}
                  unit={field.unit}
                  value={form[field.name] || ""}
                  onChange={updateField}
                  placeholder={field.placeholder}
                />
              ))}
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-3 text-sm font-medium text-rose-200">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-400 px-5 py-4 text-sm font-black text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:-translate-y-0.5 hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
        >
          {loading ? "Analyzing product..." : "Predict Health Risk"}
          <span className="transition group-hover:translate-x-1">→</span>
        </button>
      </form>
    </section>
  );
}
