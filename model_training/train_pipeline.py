import warnings

warnings.filterwarnings("ignore")

import numpy as np
import pandas as pd
import joblib

from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.impute import SimpleImputer

from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.tree import DecisionTreeClassifier
from sklearn.svm import LinearSVC
from sklearn.neighbors import KNeighborsClassifier

from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix,
)

from xgboost import XGBClassifier


# =========================================================
# SCORE-BASED RISK LABELING
# =========================================================
def calculate_risk_score(row):
    score = 0.0

    sugar = row["sugars_100g"]
    sodium = row["sodium_mg_100g"]
    sat_fat = row["saturated_fat_100g"]
    fiber = row["fiber_100g"]

    if sugar > 15:
        score += 2.0
    elif sugar > 5:
        score += 1.0

    if sodium > 600:
        score += 2.0
    elif sodium > 120:
        score += 1.0

    if sat_fat > 5:
        score += 2.0
    elif sat_fat > 2:
        score += 1.0

    if fiber > 5:
        score -= 1.0
    elif fiber >= 2:
        score -= 0.5

    return score


def assign_risk_from_score(score):
    if score >= 3.0:
        return "High Risk"
    elif score >= 1.5:
        return "Medium Risk"
    else:
        return "Low Risk"


# =========================================================
# MAIN
# =========================================================
def main():

    # -----------------------------
    # LOAD DATA
    # -----------------------------
    df = pd.read_csv("solid_food_clean.csv")
    print("Dataset shape:", df.shape)

    if len(df) > 40000:
        df = df.sample(n=40000, random_state=42)

    df.columns = (
        df.columns.str.strip().str.lower().str.replace(" ", "_").str.replace("-", "_")
    )

    # -----------------------------
    # FEATURES
    # -----------------------------
    feature_cols = [
        "energy_100g",
        "sugars_100g",
        "saturated_fat_100g",
        "fat_100g",
        "sodium_mg_100g",
        "fiber_100g",
        "proteins_100g",
    ]

    for col in feature_cols:
        df[col] = pd.to_numeric(df[col], errors="coerce")

    df = df.dropna(
        subset=["sugars_100g", "sodium_mg_100g", "saturated_fat_100g", "fiber_100g"]
    )

    # -----------------------------
    # LABELING
    # -----------------------------
    df["risk_score"] = df.apply(calculate_risk_score, axis=1)
    df["risk_class"] = df["risk_score"].apply(assign_risk_from_score)

    print("\nRisk Distribution:")
    print(df["risk_class"].value_counts())

    # -----------------------------
    # X & y
    # -----------------------------
    X = df[feature_cols]
    y = df["risk_class"]

    le = LabelEncoder()
    y_enc = le.fit_transform(y)

    print("\nClasses:", list(le.classes_))

    # -----------------------------
    # SPLIT
    # -----------------------------
    X_train, X_test, y_train, y_test = train_test_split(
        X, y_enc, test_size=0.2, random_state=42, stratify=y_enc
    )

    # -----------------------------
    # MODELS
    # -----------------------------
    models = [
        (
            "LogisticRegression",
            Pipeline(
                [
                    ("imputer", SimpleImputer()),
                    ("scaler", StandardScaler()),
                    ("clf", LogisticRegression(max_iter=2000)),
                ]
            ),
        ),
        (
            "RandomForest",
            Pipeline(
                [
                    ("imputer", SimpleImputer()),
                    ("clf", RandomForestClassifier(n_estimators=200)),
                ]
            ),
        ),
        (
            "DecisionTree",
            Pipeline([("imputer", SimpleImputer()), ("clf", DecisionTreeClassifier())]),
        ),
        (
            "SVM",
            Pipeline(
                [
                    ("imputer", SimpleImputer()),
                    ("scaler", StandardScaler()),
                    ("clf", LinearSVC(max_iter=5000)),
                ]
            ),
        ),
        (
            "KNN",
            Pipeline(
                [
                    ("imputer", SimpleImputer()),
                    ("scaler", StandardScaler()),
                    ("clf", KNeighborsClassifier(n_neighbors=7)),
                ]
            ),
        ),
    ]

    print("\n================ MODEL EVALUATION ================\n")

    results = []

    for name, model in models:
        print(f"\nTraining {name}...")
        model.fit(X_train, y_train)

        y_pred = model.predict(X_test)

        acc = accuracy_score(y_test, y_pred)
        prec = precision_score(y_test, y_pred, average="macro")
        rec = recall_score(y_test, y_pred, average="macro")
        f1 = f1_score(y_test, y_pred, average="macro")
        cm = confusion_matrix(y_test, y_pred)

        print(f"\n{name} Results:")
        print(f"Accuracy  : {acc:.4f}")
        print(f"Precision : {prec:.4f}")
        print(f"Recall    : {rec:.4f}")
        print(f"F1 Score  : {f1:.4f}")
        print("Confusion Matrix:\n", cm)

        results.append((name, f1))

    # -----------------------------
    # FINAL MODEL (XGBOOST)
    # -----------------------------
    print("\n================ FINAL MODEL =================\n")

    xgb_model = Pipeline(
        [
            ("imputer", SimpleImputer()),
            (
                "clf",
                XGBClassifier(
                    n_estimators=400,
                    learning_rate=0.05,
                    max_depth=5,
                    objective="multi:softprob",
                    eval_metric="mlogloss",
                    random_state=42,
                ),
            ),
        ]
    )

    print("Training XGBoost...")
    xgb_model.fit(X_train, y_train)

    y_pred = xgb_model.predict(X_test)

    acc = accuracy_score(y_test, y_pred)
    prec = precision_score(y_test, y_pred, average="macro")
    rec = recall_score(y_test, y_pred, average="macro")
    f1 = f1_score(y_test, y_pred, average="macro")
    cm = confusion_matrix(y_test, y_pred)

    print("\nXGBoost Final Results:")
    print(f"Accuracy  : {acc:.4f}")
    print(f"Precision : {prec:.4f}")
    print(f"Recall    : {rec:.4f}")
    print(f"F1 Score  : {f1:.4f}")
    print("Confusion Matrix:\n", cm)

    # -----------------------------
    # SAVE MODEL
    # -----------------------------
    joblib.dump(
        {"model": xgb_model, "label_encoder": le, "feature_columns": feature_cols},
        "best_model.pkl",
    )

    print("\nModel saved as best_model.pkl (XGBoost)")


if __name__ == "__main__":
    main()
