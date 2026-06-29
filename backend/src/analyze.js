const express = require("express");
const router = express.Router();
const axios = require("axios");

function calculateNutriScore(data) {

    // simple placeholder
    if (data.sugar > 20 || data.saturated_fat > 8) {
        return "D";
    }

    if (data.sugar > 10) {
        return "C";
    }

    return "B";
}

// Function to get top contributing factors
function getTopFactors(data) {
    // Highest values represent higher risk (positive contributors)
    const riskNutrients = [
        { name: "Sugar", value: data.sugar },
        { name: "Saturated Fat", value: data.saturated_fat },
        { name: "Fat", value: data.fat },
        { name: "Sodium", value: data.sodium },
        { name: "Energy", value: data.energy }
    ];

    riskNutrients.sort((a, b) => b.value - a.value);

    const topRisks = riskNutrients
        .slice(0, 3)
        .map((n) => `+ ${n.name} (increases risk)`);

    // Fiber is treated as a beneficial factor (higher fiber reduces risk)
    const fiberFactor = `- Fiber (reduces risk)`;

    return [...topRisks, fiberFactor];
}

const DEFAULT_ML_SERVICE_URL = "http://127.0.0.1:8000/predict";

function getMlServiceUrl() {
  const raw = (process.env.ML_SERVICE_URL || "").trim();
  if (!raw) {
    return DEFAULT_ML_SERVICE_URL;
  }

  try {
    // Validate URL
    const url = new URL(raw);
    return url.toString();
  } catch (err) {
    // If ML_SERVICE_URL is invalid, fall back silently to the default.
    // You can set ML_SERVICE_URL in your .env to a valid URL (e.g. http://127.0.0.1:8000/predict).
    return DEFAULT_ML_SERVICE_URL;
  }
}

const ML_SERVICE_URL = getMlServiceUrl();

router.post("/", async (req, res) => {
  const nutrition = req.body;
  // NOTE: we intentionally do not log the request body to avoid printing input data in the terminal.

  try {
    const nutriScore = calculateNutriScore(nutrition);

    try {
      const response = await axios.post(ML_SERVICE_URL, nutrition);
      const mlResult = response.data;

      const top_factors = Array.isArray(mlResult.top_factors)
        ? mlResult.top_factors
        : getTopFactors(nutrition);

      // Ensure nutrition_analysis, summary, and recommendations are passed through
      res.json({
        nutriscore: nutriScore,
        risk_level: mlResult.risk_level,
        confidence: mlResult.confidence,
        top_factors: top_factors,
        feature_contributions: mlResult.feature_contributions,
        nutrition_analysis: mlResult.nutrition_analysis || [],
        summary: mlResult.summary || "",
        recommendations: mlResult.recommendations || [],
      });
    } catch (error) {
      console.error("/api/analyze error:", error.message, error.response?.data || "no response data");

      const errorDetails = error.response?.data || error.message || "Prediction failed";

      // If the ML service is unavailable, return a partial result so the UI can still work.
      res.json({
        nutriscore: nutriScore,
        risk_level: "unknown",
        confidence: 0,
        top_factors: getTopFactors(nutrition),
        error: errorDetails,
        mlServiceUrl: ML_SERVICE_URL,
        nutrition_analysis: [],
        summary: "",
        recommendations: [],
      });
    }
  } catch (err) {
    console.error("Unexpected error:", err);
    res.status(500).json({ error: "Internal server error" });
  }

});

module.exports = router;