import { useMemo, useState } from "react";
import { analyzeFood } from "../api/productApi";
import InputCard from "../components/InputCard";
import PredictionCard from "../components/PredictionCard";
import HealthSummary from "../components/HealthSummary";
import ShapChartContainer from "../components/ShapChartContainer";
import NutritionAnalysis from "../components/NutritionAnalysis";
import Recommendations from "../components/Recommendations";

const initialForm = {
  productName: "",
  energy: "",
  sugar: "",
  fat: "",
  satFat: "",
  sodium: "",
  fiber: "",
  protein: "",
};

function buildNutritionAnalysis(nutritionInput) {
  if (!nutritionInput) return [];

  const statusFor = (key, value) => {
    const numeric = Number(value) || 0;

    if (key === "Sugar") {
      if (numeric > 15) return { status: "High", effect: "Above high-risk sugar threshold" };
      if (numeric > 5) return { status: "Moderate", effect: "Moderate sugar level" };
      return { status: "Low", effect: "Lower sugar contribution" };
    }

    if (key === "Sodium") {
      if (numeric > 600) return { status: "High", effect: "Above high-risk sodium threshold" };
      if (numeric > 120) return { status: "Moderate", effect: "Moderate sodium level" };
      return { status: "Low", effect: "Lower sodium contribution" };
    }

    if (key === "Saturated Fat") {
      if (numeric > 5) return { status: "High", effect: "Above high-risk saturated fat threshold" };
      if (numeric > 2) return { status: "Moderate", effect: "Moderate saturated fat level" };
      return { status: "Low", effect: "Lower saturated fat contribution" };
    }

    if (key === "Fiber") {
      if (numeric >= 5) return { status: "Good", effect: "Strong protective nutrient" };
      if (numeric >= 3) return { status: "Moderate", effect: "Adequate fiber level" };
      return { status: "Low", effect: "Fiber could be improved" };
    }

    return { status: "Informational", effect: "Contextual nutrition value" };
  };

  return [
    {
      nutrient: "Sugar",
      value: nutritionInput.sugar,
      display: `${nutritionInput.sugar} g`,
      threshold: "5–15 g per 100g",
      ...statusFor("Sugar", nutritionInput.sugar),
    },
    {
      nutrient: "Sodium",
      value: nutritionInput.sodium,
      display: `${nutritionInput.sodium} mg`,
      threshold: "120–600 mg per 100g",
      ...statusFor("Sodium", nutritionInput.sodium),
    },
    {
      nutrient: "Saturated Fat",
      value: nutritionInput.saturated_fat,
      display: `${nutritionInput.saturated_fat} g`,
      threshold: "2–5 g per 100g",
      ...statusFor("Saturated Fat", nutritionInput.saturated_fat),
    },
    {
      nutrient: "Fiber",
      value: nutritionInput.fiber,
      display: `${nutritionInput.fiber} g`,
      threshold: "3 g minimum",
      ...statusFor("Fiber", nutritionInput.fiber),
    },
    {
      nutrient: "Protein",
      value: nutritionInput.protein,
      display: `${nutritionInput.protein} g`,
      threshold: "Informational",
      ...statusFor("Protein", nutritionInput.protein),
    },
    {
      nutrient: "Energy",
      value: nutritionInput.energy,
      display: `${nutritionInput.energy} kcal`,
      threshold: "Contextual",
      ...statusFor("Energy", nutritionInput.energy),
    },
  ];
}

function fallbackRecommendations(result) {
  if (!result) return [];

  const risk = result.risk_level || "";
  if (Array.isArray(result.recommendations) && result.recommendations.length > 0) {
    return result.recommendations;
  }

  if (risk.includes("High")) {
    return [
      "Compare with alternatives lower in sugar, sodium, and saturated fat.",
      "Use the SHAP contributors to identify which nutrient is driving the risk.",
      "Prefer products with more fiber and simpler nutrition profiles.",
    ];
  }

  if (risk.includes("Medium")) {
    return [
      "This product is acceptable occasionally, but check the main risk drivers.",
      "Choose lower sodium or lower sugar alternatives when possible.",
      "Higher fiber content can improve the overall nutrition profile.",
    ];
  }

  return [
    "This product appears comparatively safer based on the entered nutrition values.",
    "Still compare serving size and ingredients before regular consumption.",
    "Higher fiber and controlled sugar/sodium are positive indicators.",
  ];
}

export default function AddProduct() {
  const [form, setForm] = useState(initialForm);
  const [mode, setMode] = useState("upload");
  const [imagePreview, setImagePreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const nutritionAnalysis = useMemo(() => {
    if (!result) return [];
    if (Array.isArray(result.nutrition_analysis) && result.nutrition_analysis.length > 0) {
      return result.nutrition_analysis;
    }
    return buildNutritionAnalysis(result.nutritionInput);
  }, [result]);

  const recommendations = useMemo(() => fallbackRecommendations(result), [result]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const payload = {
        productName: form.productName,
        energy: Number(form.energy) || 0,
        sugar: Number(form.sugar) || 0,
        fat: Number(form.fat) || 0,
        saturated_fat: Number(form.satFat) || 0,
        sodium: Number(form.sodium) || 0,
        fiber: Number(form.fiber) || 0,
        protein: Number(form.protein) || 0,
      };

      const res = await analyzeFood(payload);
      setResult({ ...res.data, nutritionInput: payload });
    } catch (err) {
      const apiError = err.response?.data;
      const message = apiError
        ? typeof apiError === "string"
          ? apiError
          : JSON.stringify(apiError, null, 2)
        : err.message;
      setError(message || "Something went wrong while analyzing the product.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <section className="grid gap-6 rounded-[2rem] border border-white/10 bg-white/[0.04] p-5 shadow-2xl shadow-black/20 backdrop-blur-xl lg:grid-cols-[1.2fr_0.8fr] lg:p-8">
        <div>
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-sm font-bold text-emerald-300">
            <span>●</span> AI-powered nutrition risk prediction
          </div>
          <h1 className="max-w-4xl text-4xl font-black leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
            Decode packaged food labels into clear health-risk insights.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-slate-400">
            Upload a nutrition label or enter values manually. NutriRisk AI predicts risk level,
            explains the top nutrient drivers with SHAP, and shows rule-based nutrition analysis.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
          <HeroMetric label="Input" value="Manual + OCR" />
          <HeroMetric label="Model" value="XGBoost" />
          <HeroMetric label="Explainability" value="SHAP" />
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
        <InputCard
          form={form}
          setForm={setForm}
          loading={loading}
          handleSubmit={handleSubmit}
          error={error}
          mode={mode}
          setMode={setMode}
          imagePreview={imagePreview}
          setImagePreview={setImagePreview}
          setError={setError}
        />

        {result ? (
          <div className="space-y-6">
            <PredictionCard result={result} />
            {result.summary && <HealthSummary summary={result.summary} />}
          </div>
        ) : (
          <HomeEmptyState loading={loading} />
        )}
      </section>

      {result && (
        <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <ShapChartContainer
            topFactors={result.top_factors}
            featureContributions={result.feature_contributions}
          />
          <NutritionAnalysis analysis={nutritionAnalysis} />
        </section>
      )}

      {result && <Recommendations recommendations={recommendations} />}
    </div>
  );
}

function HeroMetric({ label, value }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-slate-950/35 p-5">
      <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">{label}</p>
      <p className="mt-2 text-xl font-black text-white">{value}</p>
    </div>
  );
}

function HomeEmptyState({ loading }) {
  return (
    <section className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-6 shadow-2xl shadow-black/20 backdrop-blur-xl">
      <div className="grid min-h-[520px] place-items-center text-center">
        <div className="max-w-lg">
          <div className="mx-auto grid h-20 w-20 place-items-center rounded-[2rem] bg-emerald-400 text-4xl text-slate-950 shadow-lg shadow-emerald-500/20">
            {loading ? "⏳" : "🥫"}
          </div>

          <h2 className="mt-6 text-3xl font-black tracking-tight text-white">
            {loading ? "Building your risk dashboard" : "Ready for analysis"}
          </h2>

          <p className="mt-3 text-sm leading-6 text-slate-400">
            Select one input method from the panel on the left. After analysis, this space will show
            the risk level, confidence score, explanation factors, and nutrition breakdown.
          </p>

          <div className="mt-7 grid gap-3 sm:grid-cols-3">
            {[
              ["1", "Input", "Upload label or enter values"],
              ["2", "Predict", "XGBoost classifies risk"],
              ["3", "Explain", "SHAP shows key drivers"],
            ].map(([step, title, text]) => (
              <div key={title} className="rounded-2xl border border-white/10 bg-slate-950/35 p-4">
                <div className="mx-auto grid h-8 w-8 place-items-center rounded-full bg-emerald-400/10 text-sm font-black text-emerald-300 ring-1 ring-emerald-400/20">
                  {step}
                </div>
                <p className="mt-3 font-black text-white">{title}</p>
                <p className="mt-1 text-xs leading-5 text-slate-500">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
