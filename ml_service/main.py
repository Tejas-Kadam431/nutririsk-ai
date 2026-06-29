def generate_recommendations(nutrition_analysis):
    recs = []

    for item in nutrition_analysis:
        name = item["nutrient"].lower()
        status = item["status"].lower()

        if "sugar" in name and "high" in status:
            recs.append("Reduce sugar intake")
        elif "sodium" in name and "high" in status:
            recs.append("Choose low-sodium alternatives")
        elif "saturated fat" in name and "high" in status:
            recs.append("Limit saturated fat consumption")
        elif "fiber" in name and "low" in status:
            recs.append("Increase fiber intake (fruits, vegetables)")

    if not recs:
        recs.append("This product has balanced nutritional values")

    return recs


import ssl
import certifi

# Fix SSL for EasyOCR
ssl_context = ssl.create_default_context(cafile=certifi.where())
ssl._create_default_https_context = lambda: ssl_context

from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Any, Optional
import pandas as pd
import joblib
import xgboost as xgb
import os
import logging
import easyocr
import re

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("ml_service")

app = FastAPI(title="Nutrition Risk Prediction API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# OCR
reader = easyocr.Reader(["en"])


# -------------------------
# OCR HELPERS
# -------------------------
NUTRIENT_WORDS = [
    "energy",
    "calorie",
    "protein",
    "sugar",
    "sugars",
    "fat",
    "saturated",
    "sat fat",
    "trans fat",
    "fiber",
    "fibre",
    "sodium",
    "carbohydrate",
    "carbohydrates",
    "salt",
]


def _clean_text(text: str) -> str:
    text = str(text).lower()
    text = text.replace("|", " ").replace(":", " ").replace(";", " ")
    text = text.replace(",", ".")
    text = re.sub(r"\s+", " ", text).strip()
    return text


def _is_header_or_rda_line(line: str) -> bool:
    """Return True only for header-only lines.

    Do not reject every line containing %, because OCR often returns
    rows like "Sodium 130 3.3%". The number parser itself ignores
    percentage values, so keeping the row lets us extract 130.
    """
    line = _clean_text(line)
    header_words = [
        "per 100",
        "per100",
        "per serve",
        "per serving",
        "serving size",
        "serving",
        "rda",
        "daily value",
        "approx",
        "nutritional",
        "nutrition",
        "quantity",
        "amount",
        "value per",
        "unit",
    ]

    has_nutrient = any(word in line for word in NUTRIENT_WORDS)
    if has_nutrient:
        return False

    return any(word in line for word in header_words)


def _has_nutrient_word(line: str) -> bool:
    line = _clean_text(line)
    return any(word in line for word in NUTRIENT_WORDS)


def _numbers_from_text(text: str) -> list[float]:
    numbers: list[float] = []
    for match in re.finditer(r"(\d+(?:\.\d+)?)\s*([a-zA-Z%]*)", str(text)):
        raw = match.group(1)
        suffix = (match.group(2) or "").lower()
        if "%" in suffix:
            continue
        try:
            numbers.append(float(raw))
        except ValueError:
            continue
    return numbers


def _first_value_near(
    lines: list[str], start_idx: int, max_lookahead: int = 4
) -> Optional[float]:
    for j in range(start_idx, min(start_idx + max_lookahead + 1, len(lines))):
        line = _clean_text(lines[j])
        if j > start_idx and _has_nutrient_word(line):
            break
        if _is_header_or_rda_line(line):
            continue
        nums = _numbers_from_text(line)
        if nums:
            return nums[0]
    return None


def _line_words(line: str) -> str:
    """Normalize OCR line to words only for safer row classification."""
    line = _clean_text(line)
    line = re.sub(r"[^a-z\s]", " ", line)
    line = re.sub(r"\s+", " ", line).strip()
    return line


def _is_total_fat_line(line: str) -> bool:
    words = _line_words(line)

    # Never use sub-fat rows as total fat.
    if "saturated" in words or "trans" in words or "sat fat" in words:
        return False

    # Common OCR variants.
    if "total fat" in words:
        return True

    # If OCR reads just "Fat (g)" / "Fat g", allow it.
    return words in {"fat", "fat g"}


def _is_saturated_fat_line(line: str) -> bool:
    words = _line_words(line)
    return (
        ("saturated fat" in words)
        or ("saturated" in words and "fat" in words)
        or ("sat fat" in words)
    )


def _is_total_sugar_line(line: str) -> bool:
    words = _line_words(line)

    # Added sugar is not the main model input when total sugar exists.
    if "added" in words or "includes" in words or "include" in words:
        return False

    return (
        "total sugar" in words
        or "total sugars" in words
        or words in {"sugar", "sugars", "sugar g", "sugars g"}
    )


def _is_added_sugar_line(line: str) -> bool:
    words = _line_words(line)
    return "added" in words and "sugar" in words


def _energy_value_near(lines: list[str], start_idx: int) -> Optional[float]:
    nums: list[float] = []
    for j in range(start_idx, min(start_idx + 5, len(lines))):
        line = _clean_text(lines[j])
        if j > start_idx and _has_nutrient_word(line):
            break
        if _is_header_or_rda_line(line):
            continue
        nums.extend(_numbers_from_text(line))
        if nums:
            break

    if not nums:
        return None

    # Nutrition labels sometimes show kJ and kcal. Model expects kcal.
    reasonable_kcal = [n for n in nums if 20 <= n <= 900]
    if reasonable_kcal:
        return (
            reasonable_kcal[-1]
            if nums[0] > 900 and len(reasonable_kcal) > 1
            else reasonable_kcal[0]
        )
    return nums[0]


def parse_nutrition(text_list: list[str]) -> dict[str, Optional[float]]:
    """
    Stable parser for common OCR output from nutrition labels.

    Rules used here:
    - Use Total Sugar / Sugars for the model input.
    - Use Added Sugar only as a fallback if total sugar is unavailable.
    - Use Total Fat only for fat; never use Saturated Fat or Trans Fat rows.
    - Ignore percentage / RDA values while keeping useful values from the same row.
    """
    lines = [_clean_text(x) for x in text_list if str(x).strip()]

    data: dict[str, Optional[float]] = {
        "energy": None,
        "protein": None,
        "sugar": None,
        "fat": None,
        "saturated_fat": None,
        "fiber": None,
        "sodium": None,
    }

    # First pass: direct nutrients except sugar, because sugar needs priority handling.
    for i, line in enumerate(lines):
        if data["energy"] is None and ("energy" in line or "calorie" in line):
            data["energy"] = _energy_value_near(lines, i)

        if data["protein"] is None and "protein" in line:
            data["protein"] = _first_value_near(lines, i)

        if data["fiber"] is None and ("fiber" in line or "fibre" in line):
            data["fiber"] = _first_value_near(lines, i)

        if data["sodium"] is None and ("sodium" in line or re.search(r"\bna\b", line)):
            data["sodium"] = _first_value_near(lines, i)

        # Saturated Fat is separate from Total Fat.
        if data["saturated_fat"] is None and _is_saturated_fat_line(line):
            data["saturated_fat"] = _first_value_near(lines, i)

        # Total Fat only. This avoids Trans Fat = 0 becoming Total Fat = 0.
        if data["fat"] is None and _is_total_fat_line(line):
            data["fat"] = _first_value_near(lines, i)

    # Sugar pass 1: prefer Total Sugar / Sugars.
    for i, line in enumerate(lines):
        if data["sugar"] is None and _is_total_sugar_line(line):
            data["sugar"] = _first_value_near(lines, i)

    # Sugar pass 2: use Added Sugar only if total sugar was not found.
    for i, line in enumerate(lines):
        if data["sugar"] is None and _is_added_sugar_line(line):
            data["sugar"] = _first_value_near(lines, i)

    # Final safety: if a field is still None, leave it as None.
    # Frontend can ask the user to review/fill missing values.
    return data


# -------------------------
# LOAD MODEL
# -------------------------
bundle_path = "best_model.pkl"
model: Any = None
label_encoder: Any = None
feature_columns: Optional[list[str]] = None

if not os.path.exists(bundle_path):
    logger.error("Model file not found")
else:
    bundle = joblib.load(bundle_path)
    model = bundle["model"]
    label_encoder = bundle["label_encoder"]
    feature_columns = bundle["feature_columns"]


# -------------------------
# INPUT SCHEMA
# -------------------------
class NutritionInput(BaseModel):
    energy: float
    sugar: float
    fat: float
    saturated_fat: float
    sodium: float
    fiber: float
    protein: float


# -------------------------
# ROUTES
# -------------------------
@app.get("/")
def home():
    return {"message": "ML service is running"}


@app.post("/ocr")
async def ocr_image(file: UploadFile = File(...)):
    try:
        image_bytes = await file.read()
        results = reader.readtext(
            image_bytes,
            detail=0,
            paragraph=False,
            rotation_info=[90, 180, 270],
        )
        raw_text = [str(item) for item in results]
        parsed = parse_nutrition(raw_text)
        missing_fields = [key for key, value in parsed.items() if value is None]
        return {
            "raw_text": raw_text,
            "nutrition": parsed,
            "missing_fields": missing_fields,
        }
    except Exception as e:
        logger.exception("OCR failed")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/predict")
def predict(data: NutritionInput):

    if model is None or label_encoder is None or feature_columns is None:
        raise HTTPException(status_code=500, detail="Model not loaded")

    # -------------------------
    # INPUT → DATAFRAME
    # -------------------------
    input_dict = {
        "energy_100g": data.energy,
        "sugars_100g": data.sugar,
        "saturated_fat_100g": data.saturated_fat,
        "fat_100g": data.fat,
        "sodium_mg_100g": data.sodium,
        "fiber_100g": data.fiber,
        "proteins_100g": data.protein,
    }

    X = pd.DataFrame([input_dict], columns=feature_columns)

    # -------------------------
    # PREDICTION
    # -------------------------
    pred_encoded = model.predict(X)
    risk_level = label_encoder.inverse_transform(pred_encoded)[0]

    # -------------------------
    # CONFIDENCE
    # -------------------------
    confidence = 0

    try:
        probs = model.predict_proba(X)[0]
        idx = int(pred_encoded[0])

        confidence = float(probs[idx]) * 100

        if confidence >= 99.5:
            confidence = 99.5
        else:
            confidence = round(confidence, 2)

    except Exception:
        logger.warning("Confidence calculation failed")
        confidence = 0

    # -------------------------
    # SHAP (XGBOOST)
    # -------------------------
    top_factors = []
    feature_contributions = {}

    try:
        if hasattr(model, "named_steps"):
            transformer = model[:-1]
            clf = model.named_steps["clf"]
            X_trans = transformer.transform(X)
        else:
            clf = model
            X_trans = X.values

        dmat = xgb.DMatrix(X_trans, feature_names=feature_columns)

        contribs = clf.get_booster().predict(dmat, pred_contribs=True)

        if len(contribs.shape) == 3:
            class_idx = int(pred_encoded[0])
            vals = contribs[0, class_idx, :-1]
        else:
            vals = contribs[0][:-1]

        feature_contributions = {
            feature_columns[i]: float(vals[i]) for i in range(len(feature_columns))
        }

        sorted_feats = sorted(
            feature_contributions.items(), key=lambda x: abs(x[1]), reverse=True
        )

        positive = [f for f in sorted_feats if f[1] > 0][:2]
        negative = [f for f in sorted_feats if f[1] < 0][:2]

        selected = positive + negative

        for name, val in selected:

            if val > 0:
                effect = f"increases likelihood of {risk_level}"
            else:
                effect = f"reduces likelihood of {risk_level}"

            clean = name.replace("_100g", "").replace("_mg", "").replace("_", " ")

            top_factors.append(
                {
                    "feature": clean.title(),
                    "impact": round(abs(val), 3),
                    "effect": effect,
                }
            )

    except Exception as e:
        logger.warning(f"SHAP failed: {e}")

    # -------------------------
    # NUTRITION LIMIT ANALYSIS
    # -------------------------
    limits = {
        "Sugar": 10,  # g
        "Sodium": 600,  # mg
        "Saturated Fat": 5,  # g
        "Total Fat": 17,  # g
        "Fiber": 3,  # g (min recommended)
        "Protein": 5,  # g (basic reference)
    }

    nutrition_analysis = []

    input_map = {
        "Sugar": data.sugar,
        "Sodium": data.sodium,
        "Saturated Fat": data.saturated_fat,
        "Total Fat": data.fat,
        "Fiber": data.fiber,
        "Protein": data.protein,
    }

    for key in input_map:
        value = input_map[key]
        limit = limits[key]

        if key in ["Fiber", "Protein"]:
            status = "Good" if value >= limit else "Low"
            effect = "protective" if value >= limit else "needs improvement"
        else:
            status = "High" if value > limit else "Normal"
            effect = "increases risk" if value > limit else "within safe limit"

        nutrition_analysis.append(
            {
                "nutrient": key,
                "value": value,
                "limit": limit,
                "status": status,
                "effect": effect,
            }
        )

    # -------------------------
    # HEALTH SUMMARY (NEW LOGIC)
    # -------------------------
    def generate_summary(risk_level, top_factors):
        if not top_factors:
            return f"This product is classified as {risk_level.lower()}."

        # Take top 2 features
        important = top_factors[:2]

        supporting = []
        opposing = []

        for f in important:
            if f["impact"] > 0:
                supporting.append(f["feature"])
            else:
                opposing.append(f["feature"])

        summary = ""

        if risk_level == "Low Risk":
            summary = "This product appears relatively healthy"
        elif risk_level == "Medium Risk":
            summary = "This product has moderate health risk"
        else:
            summary = "This product poses a higher health risk"

        # Add feature reasoning
        if supporting:
            summary += f", supported by {', '.join(supporting)}"
        if opposing:
            summary += f", but affected by {', '.join(opposing)}"

        summary += "."

        return summary

    summary = generate_summary(risk_level, top_factors)

    # Generate recommendations
    recommendations = generate_recommendations(nutrition_analysis)

    # -------------------------
    # RESPONSE
    # -------------------------
    return {
        "risk_level": risk_level,
        "confidence": confidence,
        "top_factors": top_factors,
        "nutrition_analysis": nutrition_analysis,
        "summary": summary,
        "recommendations": recommendations,
    }
