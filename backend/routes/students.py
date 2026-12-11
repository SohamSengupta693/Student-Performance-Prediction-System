from flask import Blueprint, jsonify, request
from sqlalchemy import or_
from sqlalchemy.exc import IntegrityError, SQLAlchemyError

from extensions import db
from ml import predict_performance
from models import Student, AcademicRecord, PredictionResult

students_bp = Blueprint("students", __name__, url_prefix="/api")


def _validate_percentage(value, field_name, errors):
    try:
        num = float(value)
        if num < 0 or num > 100:
            errors.append(f"'{field_name}' must be between 0 and 100.")
        return num
    except (TypeError, ValueError):
        errors.append(f"'{field_name}' must be a valid number.")
        return None


def _validate_student_payload(data, is_update=False):
    errors = []
    if not is_update:
        for field in ("roll_number", "student_name", "email", "department", "semester"):
            if field not in data or str(data[field]).strip() == "":
                errors.append(f"'{field}' is required.")

    if "semester" in data:
        try:
            sem = int(data["semester"])
            if sem < 1 or sem > 8:
                errors.append("'semester' must be between 1 and 8.")
        except (TypeError, ValueError):
            errors.append("'semester' must be an integer.")

    if "attendance_percentage" in data:
        _validate_percentage(data["attendance_percentage"], "attendance_percentage", errors)
    elif not is_update:
        errors.append("'attendance_percentage' is required.")

    if "previous_exam_marks" in data:
        _validate_percentage(data["previous_exam_marks"], "previous_exam_marks", errors)
    elif not is_update:
        errors.append("'previous_exam_marks' is required.")

    if "assignment_marks" in data:
        _validate_percentage(data["assignment_marks"], "assignment_marks", errors)

    if "internal_marks" in data:
        _validate_percentage(data["internal_marks"], "internal_marks", errors)

    return errors


@students_bp.route("/students", methods=["GET"])
def list_students():
    search = request.args.get("search", "").strip()
    department = request.args.get("department", "").strip()
    category = request.args.get("category", "").strip()

    query = Student.query
    if search:
        like = f"%{search}%"
        query = query.filter(
            or_(
                Student.student_name.ilike(like),
                Student.roll_number.ilike(like),
                Student.email.ilike(like),
            )
        )
    if department:
        query = query.filter(Student.department == department)

    students = query.order_by(Student.created_at.desc()).all()
    results = [s.to_dict() for s in students]

    if category:
        results = [
            s
            for s in results
            if s["latest_prediction"]
            and s["latest_prediction"]["predicted_category"] == category
        ]

    return (
        jsonify(
            {
                "success": True,
                "message": "Students retrieved successfully.",
                "data": {"students": results, "total": len(results)},
            }
        ),
        200,
    )


@students_bp.route("/students", methods=["POST"])
def create_student():
    data = request.get_json(silent=True) or {}
    errors = _validate_student_payload(data, is_update=False)
    if errors:
        return jsonify({"success": False, "error": "Validation failed", "details": errors}), 400

    try:
        student = Student(
            roll_number=data["roll_number"].strip(),
            student_name=data["student_name"].strip(),
            email=data["email"].strip(),
            department=data["department"].strip(),
            semester=int(data["semester"]),
        )
        db.session.add(student)
        db.session.flush()

        attendance = float(data["attendance_percentage"])
        exam_marks = float(data["previous_exam_marks"])
        assignment_marks = float(data.get("assignment_marks", 0.0))
        internal_marks = float(data.get("internal_marks", 0.0))

        record = AcademicRecord(
            student_id=student.id,
            attendance_percentage=attendance,
            previous_exam_marks=exam_marks,
            assignment_marks=assignment_marks,
            internal_marks=internal_marks,
        )
        db.session.add(record)

        ml_out = predict_performance(attendance, exam_marks)
        prediction = PredictionResult(
            student_id=student.id,
            predicted_category=ml_out["predicted_category"],
            risk_level=ml_out["risk_level"],
            prediction_score=ml_out["confidence_score"],
            model_version="rf-v1.0",
        )
        db.session.add(prediction)
        db.session.commit()

        return (
            jsonify(
                {
                    "success": True,
                    "message": "Student created successfully.",
                    "data": {"student": student.to_dict(include_history=True)},
                }
            ),
            201,
        )
    except IntegrityError:
        db.session.rollback()
        return jsonify({"success": False, "error": "Roll number or email already exists."}), 409
    except SQLAlchemyError as err:
        db.session.rollback()
        return jsonify({"success": False, "error": "Database error.", "details": str(err)}), 500


@students_bp.route("/students/<int:student_id>", methods=["GET"])
def get_student(student_id):
    student = db.session.get(Student, student_id)
    if not student:
        return jsonify({"success": False, "error": "Student not found."}), 404
    return (
        jsonify(
            {
                "success": True,
                "message": "Student retrieved successfully.",
                "data": {"student": student.to_dict(include_history=True)},
            }
        ),
        200,
    )


@students_bp.route("/students/<int:student_id>", methods=["PUT"])
def update_student(student_id):
    student = db.session.get(Student, student_id)
    if not student:
        return jsonify({"success": False, "error": "Student not found."}), 404

    data = request.get_json(silent=True) or {}
    errors = _validate_student_payload(data, is_update=True)
    if errors:
        return jsonify({"success": False, "error": "Validation failed", "details": errors}), 400

    try:
        if "student_name" in data:
            student.student_name = data["student_name"].strip()
        if "email" in data:
            student.email = data["email"].strip()
        if "department" in data:
            student.department = data["department"].strip()
        if "semester" in data:
            student.semester = int(data["semester"])

        if "attendance_percentage" in data and "previous_exam_marks" in data:
            attendance = float(data["attendance_percentage"])
            exam_marks = float(data["previous_exam_marks"])
            assignment_marks = float(data.get("assignment_marks", 0.0))
            internal_marks = float(data.get("internal_marks", 0.0))

            record = AcademicRecord(
                student_id=student.id,
                attendance_percentage=attendance,
                previous_exam_marks=exam_marks,
                assignment_marks=assignment_marks,
                internal_marks=internal_marks,
            )
            db.session.add(record)

            ml_out = predict_performance(attendance, exam_marks)
            prediction = PredictionResult(
                student_id=student.id,
                predicted_category=ml_out["predicted_category"],
                risk_level=ml_out["risk_level"],
                prediction_score=ml_out["confidence_score"],
                model_version="rf-v1.0",
            )
            db.session.add(prediction)

        db.session.commit()
        return (
            jsonify(
                {
                    "success": True,
                    "message": "Student updated successfully.",
                    "data": {"student": student.to_dict(include_history=True)},
                }
            ),
            200,
        )
    except IntegrityError:
        db.session.rollback()
        return jsonify({"success": False, "error": "Email or roll number conflict."}), 409
    except SQLAlchemyError as err:
        db.session.rollback()
        return jsonify({"success": False, "error": "Database error.", "details": str(err)}), 500


@students_bp.route("/students/<int:student_id>", methods=["DELETE"])
def delete_student(student_id):
    student = db.session.get(Student, student_id)
    if not student:
        return jsonify({"success": False, "error": "Student not found."}), 404

    try:
        db.session.delete(student)
        db.session.commit()
        return jsonify({"success": True, "message": "Student deleted successfully."}), 200
    except SQLAlchemyError as err:
        db.session.rollback()
        return jsonify({"success": False, "error": "Database error.", "details": str(err)}), 500


@students_bp.route("/academic-records", methods=["GET"])
def list_academic_records():
    student_id = request.args.get("student_id", type=int)
    query = AcademicRecord.query
    if student_id is not None:
        query = query.filter(AcademicRecord.student_id == student_id)
    records = query.order_by(AcademicRecord.created_at.desc()).all()
    return (
        jsonify(
            {
                "success": True,
                "message": "Academic records retrieved successfully.",
                "data": {"records": [r.to_dict() for r in records], "total": len(records)},
            }
        ),
        200,
    )


@students_bp.route("/students/<int:student_id>/records", methods=["GET"])
def get_student_records(student_id):
    student = db.session.get(Student, student_id)
    if not student:
        return jsonify({"success": False, "error": "Student not found."}), 404
    return (
        jsonify(
            {
                "success": True,
                "message": "Student academic records retrieved successfully.",
                "data": {
                    "student_id": student.id,
                    "records": [r.to_dict() for r in student.academic_records],
                },
            }
        ),
        200,
    )
