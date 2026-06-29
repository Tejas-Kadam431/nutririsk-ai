const Product = require("../models/Product");
const { calculateNutriScore } = require("../utils/nutriscore/nutriscore.engine");

async function createProduct(data) {
  const computed = calculateNutriScore({
    energy: data.energy,
    sugar: data.sugar,
    satFat: data.satFat,
    sodium: data.sodium,
    fiber: data.fiber,
    protein: data.protein,
    fruitPercent: data.fruitPercent,
  });

  const doc = await Product.create({
    name: data.name,
    energy: data.energy,
    sugar: data.sugar,
    satFat: data.satFat,
    sodium: data.sodium,
    fiber: data.fiber,
    protein: data.protein,
    fruitPercent: data.fruitPercent,
    negativePoints: computed.negativePoints,
    positivePoints: computed.positivePoints,
    finalScore: computed.finalScore,
    nutriGrade: computed.nutriGrade,
  });

  return { product: doc, computed };
}

async function listProducts(query) {
  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 10;
  const skip = (page - 1) * limit;

  const filter = {};
  if (query.grade) {
    filter.nutriGrade = query.grade;
  }

  let sort = { createdAt: -1 };

  if (query.sort === "score_asc") sort = { finalScore: 1 };
  if (query.sort === "score_desc") sort = { finalScore: -1 };

  const [products, total] = await Promise.all([
    Product.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    Product.countDocuments(filter),
  ]);

  return {
    data: products,
    pagination: {
      total,
      page,
      pages: Math.ceil(total / limit),
    },
  };
}


async function getAnalytics() {
  const distribution = await Product.aggregate([
    {
      $group: {
        _id: "$nutriGrade",
        count: { $sum: 1 },
      },
    },
  ]);

  return distribution;
}

module.exports = { createProduct, listProducts, getAnalytics };
