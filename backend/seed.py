from extensions import db
from ml import predict_performance
from models import Student, AcademicRecord, PredictionResult


SAMPLE_STUDENTS = [
    ("CSBS2024001", "Aarav Sharma", "aarav.sharma@college.edu", "CSBS", 5, 92.5, 88.0, 90.0, 86.0),
    ("CSBS2024002", "Priya Nair", "priya.nair@college.edu", "CSBS", 5, 84.0, 76.5, 80.0, 78.0),
    ("CSBS2024003", "Rohan Verma", "rohan.verma@college.edu", "CSBS", 5, 58.0, 42.0, 48.0, 45.0),
    ("CSE2024014", "Sneha Iyer", "sneha.iyer@college.edu", "CSE", 3, 74.0, 63.0, 68.0, 65.0),
    ("IT2023009", "Kabir Mehta", "kabir.mehta@college.edu", "IT", 7, 52.0, 48.5, 50.0, 46.0),
    ("CSBS2024006", "Ananya Das", "ananya.das@college.edu", "CSBS", 5, 89.0, 84.0, 88.0, 85.0),
    ("ECE2024021", "Vikram Singh", "vikram.singh@college.edu", "ECE", 3, 66.0, 58.0, 62.0, 60.0),
    ("CSBS2023018", "Meera Kulkarni", "meera.kulkarni@college.edu", "CSBS", 7, 79.0, 72.0, 75.0, 74.0),
]


def seed_initial_data():
    """Populate database with sample students if empty."""
    if Student.query.count() > 0:
        return 0

    for roll, name, email, dept, sem, att, exam, assign, internal in SAMPLE_STUDENTS:
        student = Student(
            roll_number=roll,
            student_name=name,
            email=email,
            department=dept,
            semester=sem,
        )
        db.session.add(student)
        db.session.flush()

        record = AcademicRecord(
            student_id=student.id,
            attendance_percentage=att,
            previous_exam_marks=exam,
            assignment_marks=assign,
            internal_marks=internal,
        )
        db.session.add(record)

        ml_out = predict_performance(att, exam)
        pred = PredictionResult(
            student_id=student.id,
            predicted_category=ml_out["predicted_category"],
            risk_level=ml_out["risk_level"],
            prediction_score=ml_out["confidence_score"],
            model_version="rf-v1.0",
        )
        db.session.add(pred)

    db.session.commit()
    return len(SAMPLE_STUDENTS)
