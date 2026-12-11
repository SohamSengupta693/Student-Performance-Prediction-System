from datetime import datetime, timezone
from extensions import db


class Student(db.Model):
    """Represents a student enrolled in the institution."""

    __tablename__ = "students"

    id = db.Column(db.Integer, primary_key=True)
    student_name = db.Column(db.String(120), nullable=False)
    roll_number = db.Column(db.String(50), unique=True, nullable=False, index=True)
    department = db.Column(db.String(80), nullable=False)
    semester = db.Column(db.Integer, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    created_at = db.Column(
        db.DateTime, default=lambda: datetime.now(timezone.utc), nullable=False
    )

    academic_records = db.relationship(
        "AcademicRecord",
        backref="student",
        lazy=True,
        cascade="all, delete-orphan",
        order_by="AcademicRecord.created_at.desc()",
    )
    predictions = db.relationship(
        "PredictionResult",
        backref="student",
        lazy=True,
        cascade="all, delete-orphan",
        order_by="PredictionResult.created_at.desc()",
    )

    def to_dict(self, include_history=False):
        latest_record = self.academic_records[0] if self.academic_records else None
        latest_prediction = self.predictions[0] if self.predictions else None

        data = {
            "id": self.id,
            "student_name": self.student_name,
            "roll_number": self.roll_number,
            "department": self.department,
            "semester": self.semester,
            "email": self.email,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "latest_record": latest_record.to_dict() if latest_record else None,
            "latest_prediction": latest_prediction.to_dict() if latest_prediction else None,
        }
        if include_history:
            data["academic_records"] = [r.to_dict() for r in self.academic_records]
            data["predictions"] = [p.to_dict() for p in self.predictions]
        return data
