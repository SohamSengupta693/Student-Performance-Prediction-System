import json
import os
import joblib
import pandas as pd

from ml.train import FEATURE_COLUMNS, MODEL_PATH, METRICS_PATH, train_and_save_model

_MODEL = None
_METRICS = None

CATEGORY_EXPLANATIONS = {
    "Excellent": "Strong attendance and consistently high scores across exams, assignments, and internals.",
    "Good": "Solid academic standing with above-average attendance and assessment performance.",
    "Average": "Moderate performance; targeted improvement in weak areas or attendance can raise standing.",
    "At Risk": "Low attendance or assessment scores indicate high academic risk requiring early intervention.",
}


def _ensure_model_loaded():
    global _MODEL, _METRICS
    if _MODEL is None:
        if not os.path.exists(MODEL_PATH) or not os.path.exists(METRICS_PATH):
            _MODEL, _METRICS = train_and_save_model()
        else:
            _MODEL = joblib.load(MODEL_PATH)
            with open(METRICS_PATH, "r", encoding="utf-8") as f:
                _METRICS = json.load(f)
    return _MODEL, _METRICS


def get_model_metrics() -> dict:
    """Return evaluation metrics and model comparison for the saved ML model."""
    _, metrics = _ensure_model_loaded()
    return metrics


def _map_risk_level(category: str) -> str:
    if category == "At Risk":
        return "High"
    if category == "Average":
        return "Moderate"
    return "Low"


def generate_recommendations(
    attendance: float,
    exam_marks: float,
    assignment_marks: float,
    internal_marks: float,
    category: str,
) -> list[str]:
    """Generate personalized study and attendance recommendations."""
    recs = []

    if attendance < 75.0:
        recs.append(
            f"Attendance is {attendance:.1f}% (below 75%). Prioritize attending lectures and labs to avoid academic penalties."
        )
    elif attendance < 85.0:
        recs.append(
            f"Attendance is {attendance:.1f}%. Aim for 85%+ attendance to strengthen classroom continuity."
        )

    if exam_marks < 50.0:
        recs.append(
            f"Previous exam marks ({exam_marks:.1f}%) indicate foundational gaps. Schedule faculty mentoring and remedial practice."
        )
    elif exam_marks < 70.0:
        recs.append(
            f"Previous exam marks ({exam_marks:.1f}%) can be improved by solving past papers and weekly self-assessments."
        )

    if assignment_marks < 60.0 or internal_marks < 60.0:
        recs.append(
            "Focus on timely assignment submissions and internal assessment preparation to boost overall continuous evaluation."
        )

    if category == "At Risk":
        recs.append("Recommended study plan: 18–22 focused hours/week with structured daily revision.")
    elif category == "Average":
        recs.append("Recommended study plan: 14–16 hours/week focusing on weaker core subjects.")
    elif category == "Good":
        recs.append("Good standing. Maintain 12–14 hours/week of consistent study.")
    else:
        recs.append("Excellent performance! Maintain consistency and explore applied mini-projects.")

    return recs


def predict_performance(
    attendance: float,
    exam_marks: float,
    assignment_marks: float = 75.0,
    internal_marks: float = 75.0,
) -> dict:
    """Predict academic performance using the pre-trained Joblib model."""
    model, metrics = _ensure_model_loaded()
    features = pd.DataFrame(
        [
            {
                FEATURE_COLUMNS[0]: float(attendance),
                FEATURE_COLUMNS[1]: float(exam_marks),
                FEATURE_COLUMNS[2]: float(assignment_marks),
                FEATURE_COLUMNS[3]: float(internal_marks),
            }
        ]
    )
    predicted_category = str(model.predict(features)[0])
    probabilities = model.predict_proba(features)[0]
    confidence_score = float(max(probabilities))
    risk_level = _map_risk_level(predicted_category)

    return {
        "predicted_category": predicted_category,
        "category_explanation": CATEGORY_EXPLANATIONS.get(predicted_category, ""),
        "risk_level": risk_level,
        "confidence_score": round(confidence_score, 4),
        "model_version": metrics.get("model_version", "ml-v2.0"),
        "recommendations": generate_recommendations(
            attendance, exam_marks, assignment_marks, internal_marks, predicted_category
        ),
    }
