from datetime import datetime, timezone
from extensions import db


class AcademicRecord(db.Model):
    """Stores attendance, exam, assignment, and internal marks for a student."""

    __tablename__ = "academic_records"

    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(
        db.Integer, db.ForeignKey("students.id"), nullable=False, index=True
    )
    attendance_percentage = db.Column(db.Float, nullable=False)
    previous_exam_marks = db.Column(db.Float, nullable=False)
    assignment_marks = db.Column(db.Float, default=0.0, nullable=False)
    internal_marks = db.Column(db.Float, default=0.0, nullable=False)
    created_at = db.Column(
        db.DateTime, default=lambda: datetime.now(timezone.utc), nullable=False
    )

    def to_dict(self):
        return {
            "id": self.id,
            "student_id": self.student_id,
            "attendance_percentage": round(self.attendance_percentage, 2),
            "previous_exam_marks": round(self.previous_exam_marks, 2),
            "assignment_marks": round(self.assignment_marks, 2),
            "internal_marks": round(self.internal_marks, 2),
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
