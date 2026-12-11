from flask import Blueprint, jsonify, request
from sqlalchemy.exc import SQLAlchemyError

from extensions import db
from ml import predict_performance, get_model_metrics
from models import Student, PredictionResult

predictions_bp = Blueprint("predictions", __name__, url_prefix="/api")


@predictions_bp.route("/predictions", methods=["GET"])
def list_predictions():
    student_id = request.args.get("student_id", type=int)
    query = PredictionResult.query
    if student_id is not None:
        query = query.filter(PredictionResult.student_id == student_id)
    results = query.order_by(PredictionResult.created_at.desc()).all()
    return (
        jsonify(
            {
                "success": True,
                "message": "Prediction results retrieved successfully.",
                "data": {"predictions": [p.to_dict() for p in results], "total": len(results)},
            }
        ),
        200,
    )


@predictions_bp.route("/predictions", methods=["POST"])
def save_prediction():
    data = request.get_json(silent=True) or {}
    required = ("student_id", "predicted_category", "risk_level", "prediction_score")
    missing = [f for f in required if f not in data]
    if missing:
        return (
            jsonify({"success": False, "error": f"Missing required fields: {', '.join(missing)}"}),
            400,
        )

    student = db.session.get(Student, int(data["student_id"]))
    if not student:
        return jsonify({"success": False, "error": "Student not found."}), 404

    try:
        score = float(data["prediction_score"])
        if score < 0 or score > 1:
            return jsonify({"success": False, "error": "'prediction_score' must be between 0 and 1."}), 400

        pred = PredictionResult(
            student_id=student.id,
            predicted_category=str(data["predicted_category"]).strip(),
            risk_level=str(data["risk_level"]).strip(),
            prediction_score=score,
            model_version=str(data.get("model_version", "rf-v1.0")).strip(),
        )
        db.session.add(pred)
        db.session.commit()
        return (
            jsonify(
                {
                    "success": True,
                    "message": "Prediction result saved successfully.",
                    "data": {"prediction": pred.to_dict()},
                }
            ),
            201,
        )
    except (TypeError, ValueError):
        return jsonify({"success": False, "error": "'prediction_score' must be numeric."}), 400
    except SQLAlchemyError as err:
        db.session.rollback()
        return jsonify({"success": False, "error": "Database error.", "details": str(err)}), 500


@predictions_bp.route("/predict", methods=["POST"])
def run_prediction():
    data = request.get_json(silent=True) or {}
    marks_val = data.get("previous_exam_marks", data.get("previous_marks"))

    try:
        attendance = float(data["attendance_percentage"])
        exam_marks = float(marks_val)
        assignment_marks = float(data.get("assignment_marks", exam_marks))
        internal_marks = float(data.get("internal_marks", exam_marks))
    except (KeyError, TypeError, ValueError):
        return (
            jsonify(
                {
                    "success": False,
                    "error": "Valid numeric 'attendance_percentage' and 'previous_exam_marks' are required.",
                }
            ),
            400,
        )

    for val, name in (
        (attendance, "attendance_percentage"),
        (exam_marks, "previous_exam_marks"),
        (assignment_marks, "assignment_marks"),
        (internal_marks, "internal_marks"),
    ):
        if not (0 <= val <= 100):
            return (
                jsonify({"success": False, "error": f"'{name}' must be between 0 and 100."}),
                400,
            )

    result = predict_performance(attendance, exam_marks, assignment_marks, internal_marks)
    student_id = data.get("student_id")

    if student_id is not None:
        student = db.session.get(Student, int(student_id))
        if not student:
            return jsonify({"success": False, "error": "Student not found."}), 404

        pred = PredictionResult(
            student_id=student.id,
            predicted_category=result["predicted_category"],
            risk_level=result["risk_level"],
            prediction_score=result["confidence_score"],
            model_version=result.get("model_version", "ml-v2.0"),
        )
        db.session.add(pred)
        db.session.commit()
        result["saved_prediction_id"] = pred.id

    return (
        jsonify(
            {
                "success": True,
                "message": "Prediction completed.",
                "data": result,
            }
        ),
        200,
    )


@predictions_bp.route("/ml/metrics", methods=["GET"])
def ml_metrics():
    return jsonify({"success": True, "data": get_model_metrics()}), 200
