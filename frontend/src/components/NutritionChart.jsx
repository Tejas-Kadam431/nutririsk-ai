import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Cell,
} from "recharts";

const NutritionChart = ({ data }) => {
  if (!data) {
    return (
      <div style={{ width: "100%", padding: "20px", textAlign: "center" }}>
        <p>No nutrition chart data available.</p>
      </div>
    );
  }

  // 🔥 Step 1: Define reference values (per 100g context)
  const reference = {
    Energy: 500,      // typical high per 100g
    Sugar: 50,
    Fat: 50,
    "Sat Fat": 20,
    Sodium: 1000,
    Fiber: 10,
    Protein: 30,
  };

  // ✅ Classification logic (ADD HERE)
  const classify = (name, value) => {
    if (name === "Sugar") {
      if (value < 5) return "Low";
      if (value < 15) return "Medium";
      return "High";
    }

    if (name === "Fat") {
      if (value < 3) return "Low";
      if (value < 17) return "Medium";
      return "High";
    }

    if (name === "Sodium") {
      if (value < 120) return "Low";
      if (value < 600) return "Medium";
      return "High";
    }

    if (name === "Fiber") {
      if (value < 2) return "Low";
      if (value < 5) return "Medium";
      return "High";
    }

    if (name === "Protein") {
      if (value < 5) return "Low";
      if (value < 10) return "Medium";
      return "High";
    }

    return "Normal";
  };

  // 🔥 Step 2: Normalize your data
  const chartData = [
    {
      name: "Energy",
      value: (Number(data.energy) || 0) / reference.Energy * 100,
      actual: Number(data.energy) || 0,
      unit: "kcal",
      category: "neutral",
    },
    {
      name: "Sugar",
      value: (Number(data.sugar) || 0) / reference.Sugar * 100,
      actual: Number(data.sugar) || 0,
      unit: "g",
      category: "unhealthy",
    },
    {
      name: "Fat",
      value: (Number(data.fat) || 0) / reference.Fat * 100,
      actual: Number(data.fat) || 0,
      unit: "g",
      category: "unhealthy",
    },
    {
      name: "Sat Fat",
      value: (Number(data.saturated_fat) || 0) / reference["Sat Fat"] * 100,
      actual: Number(data.saturated_fat) || 0,
      unit: "g",
      category: "unhealthy",
    },
    {
      name: "Sodium",
      value: (Number(data.sodium) || 0) / reference.Sodium * 100,
      actual: Number(data.sodium) || 0,
      unit: "mg",
      category: "unhealthy",
    },
    {
      name: "Fiber",
      value: (Number(data.fiber) || 0) / reference.Fiber * 100,
      actual: Number(data.fiber) || 0,
      unit: "g",
      category: "healthy",
    },
    {
      name: "Protein",
      value: (Number(data.protein) || 0) / reference.Protein * 100,
      actual: Number(data.protein) || 0,
      unit: "g",
      category: "healthy",
    },
  ];


  const getColor = (name, value) => {
  const level = classify(name, value);

  // GOOD cases
  if (
    (["Sugar", "Fat", "Sodium", "Sat Fat"].includes(name) && level === "Low") ||
    (["Fiber", "Protein"].includes(name) && level === "High")
  ) {
    return "#22c55e"; // green
  }

  // WARNING cases
  if (level === "Medium") {
    return "#f59e0b"; // orange
  }

  // BAD cases
  return "#ef4444"; // red
};

  // ✅ Updated Tooltip (ADD classification + per 100g)
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;

      const level = classify(item.name, item.actual); // 👈 IMPORTANT LINE

      return (
        <div
          style={{
            background: "#fff",
            border: "1px solid #ccc",
            padding: "10px",
            borderRadius: "8px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
          }}
        >
          <p style={{ margin: 0, fontWeight: "bold" }}>{item.name}</p>

          <p style={{ margin: 0 }}>
            {item.actual} {item.unit} (per 100g)
          </p>

          {/* ✅ Classification shown here */}
          <p style={{ marginTop: "5px", fontWeight: "bold" }}>
            {level}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div style={{ width: "100%", maxWidth: 760, margin: "0 auto" }}>
      <h3 style={{ textAlign: "center", marginBottom: "10px" }}>
        Nutrient Distribution
      </h3>

      <div style={{ width: "100%", overflowX: "auto" }}>
        <BarChart
          width={760}
          height={350}
          data={chartData}
          margin={{ top: 10, right: 20, left: 0, bottom: 5 }}
          barCategoryGap="20%"
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
          <YAxis label={{ value: '% of Reference', angle: -90, position: 'insideLeft' }} />

          <Tooltip content={<CustomTooltip />} />

          <Bar dataKey="value" radius={[8, 8, 0, 0]}>
            {chartData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={getColor(entry.name, entry.actual || entry.value)}
              />
            ))}
          </Bar>
        </BarChart>
      </div>
    </div>
  );
};

export default NutritionChart;