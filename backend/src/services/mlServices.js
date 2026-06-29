const axios = require("axios");

async function getRiskPrediction(nutrition) {
  const response = await axios.post("http://127.0.0.1:8000/predict", {
    energy: nutrition.energy,
    sugar: nutrition.sugar,
    fat: nutrition.fat,
    saturated_fat: nutrition.saturated_fat,
    sodium: nutrition.sodium,
    fiber: nutrition.fiber,
    protein: nutrition.protein,
  });

  return response.data;
}

module.exports = { getRiskPrediction };