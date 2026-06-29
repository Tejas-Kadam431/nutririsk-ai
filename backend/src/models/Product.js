const mongoose = require("mongoose");

const ProductSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },

    // per 100g inputs
    energy: { type: Number, required: true, min: 0 }, // kJ
    sugar: { type: Number, required: true, min: 0 }, // g
    satFat: { type: Number, required: true, min: 0 }, // g
    sodium: { type: Number, required: true, min: 0 }, // mg
    fiber: { type: Number, required: true, min: 0 }, // g
    protein: { type: Number, required: true, min: 0 }, // g
    fruitPercent: { type: Number, required: true, min: 0, max: 100 }, // %

    // computed
    negativePoints: { type: Number, required: true },
    positivePoints: { type: Number, required: true },
    finalScore: { type: Number, required: true },
    nutriGrade: { type: String, required: true, enum: ["A", "B", "C", "D", "E"] },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", ProductSchema);
