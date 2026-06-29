import re
import numpy as np
import pandas as pd
from pathlib import Path

# =========================
# USER SETTINGS
# =========================
INPUT_FILE = "openfoodfacts_cleaned.csv"
OUTPUT_FILE = "solid_food_clean.csv"
DELIMITER = ","   # Change to "\t" if your file is TSV

# =========================
# BEVERAGE KEYWORDS
# =========================
BEVERAGE_KEYWORDS = [
    "beverage", "beverages", "drink", "drinks",
    "water", "sparkling", "mineral water", "still water",
    "juice", "juices", "nectar",
    "soda", "soft drink", "cola", "lemonade",
    "coffee", "espresso", "latte", "cappuccino",
    "tea", "iced tea",
    "energy drink", "sports drink",
    "milkshake", "smoothie", "shake", "lassi",
    "beer", "wine", "vodka", "whiskey", "rum", "gin", "alcohol",
    "syrup", "cordial", "concentrate",
]

# =========================
# HELPERS
# =========================
def normalize_colname(c):
    c = c.strip().lower()
    c = c.replace(" ", "_")
    c = c.replace("-", "_")
    c = re.sub(r"__+", "_", c)
    return c

def guess_column(colset, candidates):
    for cand in candidates:
        if cand in colset:
            return cand
    return None

def contains_any_keyword(series, keywords):
    pattern = "|".join(re.escape(k) for k in keywords)
    return series.fillna("").astype(str).str.lower().str.contains(pattern, regex=True)

def coerce_numeric(df, cols):
    for c in cols:
        if c in df.columns:
            df[c] = pd.to_numeric(df[c], errors="coerce")
    return df

def print_stage(df, stage_name, required_cols=None, cat_col=None):
    print("\n" + "="*80)
    print(stage_name)
    print("="*80)
    print("Rows:", len(df))
    print("Columns:", len(df.columns))

    if required_cols:
        existing = [c for c in required_cols if c in df.columns]
        if existing:
            print("\nMissing values in required nutrition columns:")
            print(df[existing].isna().sum().sort_values(ascending=False))

    if cat_col and cat_col in df.columns:
        print("\nTop 15 categories:")
        print(df[cat_col].astype(str).value_counts().head(15))

# =========================
# STEP 0: LOAD + INSPECT
# =========================
print("\nSTEP 0: Loading file...")

path = Path(INPUT_FILE)
if not path.exists():
    raise FileNotFoundError("File not found: " + INPUT_FILE)

df_raw = pd.read_csv(INPUT_FILE, sep=DELIMITER, low_memory=False)
print("File loaded successfully.")
print("\nPreview:")
print(df_raw.head(3))

df = df_raw.copy()
df.columns = [normalize_colname(c) for c in df.columns]
colset = set(df.columns)

print("\nColumns detected:", len(df.columns))

# Detect nutrition columns
energy_col = guess_column(colset, ["energy_100g", "energy_kcal_100g", "energykcal_100g"])
sugars_col = guess_column(colset, ["sugars_100g", "sugar_100g"])
fat_col = guess_column(colset, ["fat_100g", "total_fat_100g"])
satfat_col = guess_column(colset, ["saturated_fat_100g", "saturated_fatty_acids_100g"])
fiber_col = guess_column(colset, ["fiber_100g", "fibre_100g"])
protein_col = guess_column(colset, ["proteins_100g", "protein_100g"])
sodium_col = guess_column(colset, ["sodium_100g"])
salt_col = guess_column(colset, ["salt_100g"])

cat_col = guess_column(colset, ["categories_en", "categories", "pnns_groups_1"])
name_col = guess_column(colset, ["product_name", "product_name_en"])
nutriscore_col = guess_column(colset, ["nutrition_score_fr_100g"])

print("\nDetected columns:")
print("energy:", energy_col)
print("sugars:", sugars_col)
print("fat:", fat_col)
print("saturated fat:", satfat_col)
print("fiber:", fiber_col)
print("protein:", protein_col)
print("sodium:", sodium_col)
print("salt:", salt_col)
print("category:", cat_col)
print("name:", name_col)
print("nutriscore:", nutriscore_col)

print_stage(df, "After Step 0 (Loaded file)", cat_col=cat_col)

# =========================
# STEP 1: REMOVE BEVERAGES
# =========================
print("\nSTEP 1: Removing beverages...")

df1 = df.copy()
bev_mask = pd.Series(False, index=df1.index)

if cat_col:
    bev_mask |= contains_any_keyword(df1[cat_col], BEVERAGE_KEYWORDS)

if name_col:
    bev_mask |= contains_any_keyword(df1[name_col], BEVERAGE_KEYWORDS)

df1 = df1.loc[~bev_mask].copy()

print_stage(df1, "After Step 1 (Beverages removed)", cat_col=cat_col)

# =========================
# STEP 2: STANDARDIZE NUTRITION
# =========================
print("\nSTEP 2: Standardizing nutrition columns...")

df2 = df1.copy()

def create_col(std_name, source):
    if source and source in df2.columns:
        df2[std_name] = df2[source]
    else:
        df2[std_name] = np.nan

create_col("energy_100g", energy_col)
create_col("sugars_100g", sugars_col)
create_col("fat_100g", fat_col)
create_col("saturated_fat_100g", satfat_col)
create_col("fiber_100g", fiber_col)
create_col("proteins_100g", protein_col)

create_col("sodium_100g_raw", sodium_col)
create_col("salt_100g_raw", salt_col)

df2 = coerce_numeric(df2, [
    "energy_100g", "sugars_100g", "fat_100g",
    "saturated_fat_100g", "fiber_100g",
    "proteins_100g", "sodium_100g_raw",
    "salt_100g_raw"
])

df2["sodium_100g"] = df2["sodium_100g_raw"]

salt_mask = df2["sodium_100g"].isna() & df2["salt_100g_raw"].notna()
df2.loc[salt_mask, "sodium_100g"] = df2.loc[salt_mask, "salt_100g_raw"] / 2.5

required_cols = [
    "energy_100g", "sugars_100g", "fat_100g",
    "saturated_fat_100g", "fiber_100g",
    "proteins_100g", "sodium_100g"
]

print_stage(df2, "After Step 2 (Nutrition standardized)", required_cols, cat_col)

# =========================
# STEP 3: DROP MISSING
# =========================
print("\nSTEP 3: Dropping rows with missing required nutrition...")

before = len(df2)
df3 = df2.dropna(subset=required_cols).copy()
after = len(df3)

print("Rows removed due to missing values:", before - after)
print_stage(df3, "After Step 3 (Missing removed)", required_cols, cat_col)

# =========================
# STEP 4: REMOVE OUTLIERS
# =========================
print("\nSTEP 4: Removing invalid/outlier values...")

df4 = df3.copy()

mask = (
    (df4["energy_100g"] > 0) &
    (df4["sodium_100g"] >= 0)
)

bounded = ["sugars_100g", "fat_100g", "saturated_fat_100g", "fiber_100g", "proteins_100g"]
for c in bounded:
    mask &= (df4[c] >= 0) & (df4[c] <= 100)

before = len(df4)
df4 = df4.loc[mask].copy()
after = len(df4)

print("Rows removed due to invalid values:", before - after)
print_stage(df4, "After Step 4 (Outliers removed)", required_cols, cat_col)

# =========================
# STEP 5: CONVERT SODIUM TO mg
# =========================
print("\nSTEP 5: Converting sodium to mg (OpenFoodFacts uses grams)...")

df5 = df4.copy()
df5["sodium_mg_100g"] = df5["sodium_100g"] * 1000

# =========================
# STEP 6: EXPORT FINAL FILE
# =========================
print("\nSTEP 6: Exporting final dataset...")

final_cols = [
    name_col,
    cat_col,
    nutriscore_col,
    "energy_100g",
    "sugars_100g",
    "fat_100g",
    "saturated_fat_100g",
    "fiber_100g",
    "proteins_100g",
    "sodium_mg_100g"
]

# Remove None values
final_cols = [c for c in final_cols if c and c in df5.columns]

final_df = df5[final_cols].copy()
final_df.to_csv(OUTPUT_FILE, index=False)

print("\nExport completed successfully.")
print("Final dataset rows:", len(final_df))
print("Saved as:", OUTPUT_FILE)

print("\nFINAL REPORT")
print("Original rows:", len(df))
print("After beverage removal:", len(df1))
print("After missing removal:", len(df3))
print("After outlier removal:", len(df4))
print("Final rows:", len(final_df))
