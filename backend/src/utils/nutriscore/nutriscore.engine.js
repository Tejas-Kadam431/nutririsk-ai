function pointsByThreshold(value, thresholds) {
  // thresholds = [{ max, points }, ...] ascending max
  for (const t of thresholds) {
    if (value <= t.max) return t.points;
  }
  return thresholds[thresholds.length - 1].points;
}

// Negative points (0–10 each)
const ENERGY = [
  { max: 335, points: 0 }, { max: 670, points: 1 }, { max: 1005, points: 2 },
  { max: 1340, points: 3 }, { max: 1675, points: 4 }, { max: 2010, points: 5 },
  { max: 2345, points: 6 }, { max: 2680, points: 7 }, { max: 3015, points: 8 },
  { max: 3350, points: 9 }, { max: Infinity, points: 10 },
];

const SUGARS = [
  { max: 4.5, points: 0 }, { max: 9, points: 1 }, { max: 13.5, points: 2 },
  { max: 18, points: 3 }, { max: 22.5, points: 4 }, { max: 27, points: 5 },
  { max: 31, points: 6 }, { max: 36, points: 7 }, { max: 40, points: 8 },
  { max: 45, points: 9 }, { max: Infinity, points: 10 },
];

const SAT_FAT = [
  { max: 1, points: 0 }, { max: 2, points: 1 }, { max: 3, points: 2 },
  { max: 4, points: 3 }, { max: 5, points: 4 }, { max: 6, points: 5 },
  { max: 7, points: 6 }, { max: 8, points: 7 }, { max: 9, points: 8 },
  { max: 10, points: 9 }, { max: Infinity, points: 10 },
];

const SODIUM = [
  { max: 90, points: 0 }, { max: 180, points: 1 }, { max: 270, points: 2 },
  { max: 360, points: 3 }, { max: 450, points: 4 }, { max: 540, points: 5 },
  { max: 630, points: 6 }, { max: 720, points: 7 }, { max: 810, points: 8 },
  { max: 900, points: 9 }, { max: Infinity, points: 10 },
];

// Positive points (0–5 each)
function fruitVegPoints(percent) {
  // Common NutriScore thresholds: <=40 ->0, >40 ->1, >60 ->2, >80 ->5
  if (percent > 80) return 5;
  if (percent > 60) return 2;
  if (percent > 40) return 1;
  return 0;
}

const FIBER = [
  { max: 0.9, points: 0 }, { max: 1.9, points: 1 }, { max: 2.8, points: 2 },
  { max: 3.7, points: 3 }, { max: 4.7, points: 4 }, { max: Infinity, points: 5 },
];

const PROTEIN = [
  { max: 1.6, points: 0 }, { max: 3.2, points: 1 }, { max: 4.8, points: 2 },
  { max: 6.4, points: 3 }, { max: 8.0, points: 4 }, { max: Infinity, points: 5 },
];

function gradeForFood(score) {
  // General foods mapping
  if (score <= -1) return "A";
  if (score <= 2) return "B";
  if (score <= 10) return "C";
  if (score <= 18) return "D";
  return "E";
}

/**
 * NutriScore for general foods per 100g.
 * Inputs: energy(kJ), sugar(g), satFat(g), sodium(mg), fiber(g), protein(g), fruitPercent(%)
 */
function calculateNutriScore(input) {
  const energyPts = pointsByThreshold(input.energy, ENERGY);
  const sugarPts = pointsByThreshold(input.sugar, SUGARS);
  const satFatPts = pointsByThreshold(input.satFat, SAT_FAT);
  const sodiumPts = pointsByThreshold(input.sodium, SODIUM);

  const negativePoints = energyPts + sugarPts + satFatPts + sodiumPts;

  const fruitPts = fruitVegPoints(input.fruitPercent);
  const fiberPts = pointsByThreshold(input.fiber, FIBER);
  const proteinPts = pointsByThreshold(input.protein, PROTEIN);

  // Protein rule: If negative >= 11 and fruitPts < 5, do not count protein points
  const proteinAllowed = !(negativePoints >= 11 && fruitPts < 5);

  const positivePoints = fruitPts + fiberPts + (proteinAllowed ? proteinPts : 0);

  const finalScore = negativePoints - positivePoints;
  const nutriGrade = gradeForFood(finalScore);

  return {
    breakdown: {
      negative: { energyPts, sugarPts, satFatPts, sodiumPts },
      positive: { fruitPts, fiberPts, proteinPts: proteinAllowed ? proteinPts : 0, proteinAllowed },
    },
    negativePoints,
    positivePoints,
    finalScore,
    nutriGrade,
  };
}

module.exports = { calculateNutriScore };
