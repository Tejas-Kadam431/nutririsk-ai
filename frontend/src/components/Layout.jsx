import { Link } from "react-router-dom";

export default function Layout({ children }) {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#07120f] text-slate-100">
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute -left-24 top-12 h-72 w-72 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="absolute right-0 top-20 h-96 w-96 rounded-full bg-teal-400/10 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-lime-400/10 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,197,94,0.08),transparent_35%),linear-gradient(to_bottom,rgba(7,18,15,0.2),#07120f)]" />
      </div>

      <header className="relative z-10 border-b border-white/10 bg-slate-950/35 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex min-w-0 items-center gap-3">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/20">
              <span className="text-xl font-black">N</span>
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-lg font-black tracking-tight text-white">NutriRisk AI</h1>
              <p className="truncate text-xs text-slate-400">Packaged food health-risk analyzer</p>
            </div>
          </Link>

          <div className="hidden rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-xs font-bold text-emerald-300 sm:block">
            OCR + XGBoost + SHAP
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto min-h-[calc(100vh-80px)] max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
