import React from "react";
import NutritionChart from "../components/NutritionChart";

const NutritionResult = ({ data }) => {
  const nutritionData = data ?? {
    energy: 250,
    sugar: 30,
    fat: 20,
    saturated_fat: 8,
    sodium: 400,
    fiber: 6,
    protein: 12,
  };

  return (
    <div style={{ maxWidth: "800px", margin: "0 auto", padding: "20px" }}>
      <h2>Analysis Result</h2>
      <NutritionChart data={nutritionData} />

      {/* Health Summary Card */}
      {data && data.summary && (
        <div className="card" style={{ marginTop: "24px", padding: "16px", border: "1px solid #e5e7eb", borderRadius: "8px", background: "#f9fafb" }}>
          <h3>Health Summary</h3>
          <p>{data.summary}</p>
        </div>
      )}

      {/* Recommendations Card */}
      {data && data.recommendations && (
        <div className="card" style={{ marginTop: "24px", padding: "16px", border: "1px solid #e5e7eb", borderRadius: "8px", background: "#f9fafb" }}>
          <h3>Recommendations</h3>
          <ul>
            {data.recommendations.map((rec, i) => (
              <li key={i}>{rec}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default NutritionResult;