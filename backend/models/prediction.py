from datetime import datetime, timezone
from extensions import db


class PredictionResult(db.Model):
    """Stores ML performance prediction results for a student."""

    __tablename__ = "prediction_results"

    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(
        db.Integer, db.ForeignKey("students.id"), nullable=False, index=True
    )
    predicted_category = db.Column(db.String(40), nullable=False)
    risk_level = db.Column(db.String(20), nullable=False)
    prediction_score = db.Column(db.Float, nullable=False)
    model_version = db.Column(db.String(40), default="v1.0", nullable=False)
    created_at = db.Column(
        db.DateTime, default=lambda: datetime.now(timezone.utc), nullable=False
    )

    def to_dict(self):
        return {
            "id": self.id,
            "student_id": self.student_id,
            "predicted_category": self.predicted_category,
            "risk_level": self.risk_level,
            "prediction_score": round(self.prediction_score, 4),
            "model_version": self.model_version,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
