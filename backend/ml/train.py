import json
import os
import joblib
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

from ml.dataset import generate_synthetic_dataset

ARTIFACTS_DIR = os.path.join(os.path.dirname(__file__), "model_artifacts")
MODEL_PATH = os.path.join(ARTIFACTS_DIR, "performance_model.joblib")
METRICS_PATH = os.path.join(ARTIFACTS_DIR, "metrics.json")

FEATURE_COLUMNS = [
    "attendance_percentage",
    "previous_exam_marks",
    "assignment_marks",
    "internal_marks",
]


def train_and_save_model():
    """
    Split synthetic dataset (80/20 stratified, random_state=42),
    train and compare 3 classification algorithms, and persist the best model.
    """
    os.makedirs(ARTIFACTS_DIR, exist_ok=True)

    df = generate_synthetic_dataset(n_samples=1000, random_state=42)
    X = df[FEATURE_COLUMNS]
    y = df["performance_category"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    candidates = {
        "LogisticRegression": Pipeline(
            [
                ("scaler", StandardScaler()),
                ("clf", LogisticRegression(max_iter=1000, random_state=42)),
            ]
        ),
        "RandomForestClassifier": RandomForestClassifier(
            n_estimators=150, max_depth=10, random_state=42
        ),
        "GradientBoostingClassifier": GradientBoostingClassifier(
            n_estimators=120, learning_rate=0.1, random_state=42
        ),
    }

    comparison = {}
    best_name = None
    best_model = None
    best_f1 = -1.0
    best_cm = None
    labels = sorted(y.unique().tolist())

    for name, model in candidates.items():
        model.fit(X_train, y_train)
        y_pred = model.predict(X_test)

        acc = float(accuracy_score(y_test, y_pred))
        prec = float(precision_score(y_test, y_pred, average="weighted", zero_division=0))
        rec = float(recall_score(y_test, y_pred, average="weighted", zero_division=0))
        f1 = float(f1_score(y_test, y_pred, average="weighted", zero_division=0))
        cm = confusion_matrix(y_test, y_pred, labels=labels).tolist()

        comparison[name] = {
            "accuracy": round(acc, 4),
            "precision_weighted": round(prec, 4),
            "recall_weighted": round(rec, 4),
            "f1_weighted": round(f1, 4),
        }

        if f1 > best_f1:
            best_f1 = f1
            best_name = name
            best_model = model
            best_cm = cm

    metrics = {
        "selected_model": best_name,
        "model_version": "ml-v2.0",
        "dataset_type": "Synthetic (development & testing only)",
        "features": FEATURE_COLUMNS,
        "train_samples": int(len(X_train)),
        "test_samples": int(len(X_test)),
        "accuracy": comparison[best_name]["accuracy"],
        "precision_weighted": comparison[best_name]["precision_weighted"],
        "recall_weighted": comparison[best_name]["recall_weighted"],
        "f1_weighted": comparison[best_name]["f1_weighted"],
        "classes": labels,
        "confusion_matrix": best_cm,
        "model_comparison": comparison,
    }

    joblib.dump(best_model, MODEL_PATH)
    with open(METRICS_PATH, "w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2)

    return best_model, metrics


if __name__ == "__main__":
    _, saved_metrics = train_and_save_model()
    print("Model comparison & selection:", json.dumps(saved_metrics, indent=2))
