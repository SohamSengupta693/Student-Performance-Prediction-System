import csv
import io
from collections import defaultdict
from flask import Blueprint, Response, jsonify
from fpdf import FPDF

from models import Student

analytics_bp = Blueprint("analytics", __name__, url_prefix="/api")


@analytics_bp.route("/analytics/dashboard", methods=["GET"])
def dashboard_analytics():
    students = Student.query.all()
    total_students = len(students)

    category_counts = {"Excellent": 0, "Good": 0, "Average": 0, "At Risk": 0}
    attendance_bands = {"90-100%": 0, "75-89%": 0, "60-74%": 0, "<60%": 0}
    semester_buckets = defaultdict(lambda: {"marks": [], "attendance": []})

    attendance_values = []
    marks_values = []
    scatter_points = []
    at_risk_count = 0

    for s in students:
        latest_rec = s.academic_records[0] if s.academic_records else None
        latest_pred = s.predictions[0] if s.predictions else None

        if latest_rec:
            att = latest_rec.attendance_percentage
            marks = latest_rec.previous_exam_marks
            attendance_values.append(att)
            marks_values.append(marks)
            semester_buckets[s.semester]["marks"].append(marks)
            semester_buckets[s.semester]["attendance"].append(att)

            if att >= 90:
                attendance_bands["90-100%"] += 1
            elif att >= 75:
                attendance_bands["75-89%"] += 1
            elif att >= 60:
                attendance_bands["60-74%"] += 1
            else:
                attendance_bands["<60%"] += 1

            scatter_points.append(
                {
                    "id": s.id,
                    "student_name": s.student_name,
                    "roll_number": s.roll_number,
                    "attendance": round(att, 2),
                    "marks": round(marks, 2),
                    "category": (
                        latest_pred.predicted_category if latest_pred else "Unknown"
                    ),
                }
            )

        if latest_pred:
            cat = latest_pred.predicted_category
            if cat in category_counts:
                category_counts[cat] += 1
            if cat == "At Risk" or latest_pred.risk_level == "High":
                at_risk_count += 1

    semester_comparison = []
    for sem in sorted(semester_buckets.keys()):
        m_list = semester_buckets[sem]["marks"]
        a_list = semester_buckets[sem]["attendance"]
        semester_comparison.append(
            {
                "semester": f"Sem {sem}",
                "average_marks": round(sum(m_list) / len(m_list), 2) if m_list else 0.0,
                "average_attendance": round(sum(a_list) / len(a_list), 2) if a_list else 0.0,
                "student_count": len(m_list),
            }
        )

    avg_attendance = (
        round(sum(attendance_values) / len(attendance_values), 2)
        if attendance_values
        else 0.0
    )
    avg_marks = (
        round(sum(marks_values) / len(marks_values), 2) if marks_values else 0.0
    )

    return (
        jsonify(
            {
                "success": True,
                "message": "Dashboard statistics retrieved successfully.",
                "data": {
                    "total_students": total_students,
                    "average_marks": avg_marks,
                    "average_attendance": avg_attendance,
                    "at_risk_count": at_risk_count,
                    "category_distribution": category_counts,
                    "attendance_bands": attendance_bands,
                    "semester_comparison": semester_comparison,
                    "attendance_vs_marks": scatter_points,
                },
            }
        ),
        200,
    )


@analytics_bp.route("/analytics/at-risk", methods=["GET"])
def at_risk_students():
    students = Student.query.all()
    flagged = []

    for s in students:
        latest_rec = s.academic_records[0] if s.academic_records else None
        prev_rec = s.academic_records[1] if len(s.academic_records) > 1 else None
        latest_pred = s.predictions[0] if s.predictions else None

        reasons = []
        if latest_pred and (
            latest_pred.predicted_category == "At Risk"
            or latest_pred.risk_level == "High"
        ):
            reasons.append("Classified as At Risk by ML model")

        if latest_rec:
            if latest_rec.attendance_percentage < 75.0:
                reasons.append(f"Poor attendance ({latest_rec.attendance_percentage:.1f}% < 75%)")
            if latest_rec.previous_exam_marks < 50.0:
                reasons.append(f"Low exam marks ({latest_rec.previous_exam_marks:.1f}% < 50%)")
            if prev_rec and latest_rec.previous_exam_marks < prev_rec.previous_exam_marks:
                drop = prev_rec.previous_exam_marks - latest_rec.previous_exam_marks
                reasons.append(f"Declining exam marks (-{drop:.1f}% from previous record)")

        if reasons:
            item = s.to_dict()
            item["risk_reasons"] = reasons
            flagged.append(item)

    return (
        jsonify(
            {
                "success": True,
                "message": "At-risk students retrieved successfully.",
                "data": {"at_risk_students": flagged, "total": len(flagged)},
            }
        ),
        200,
    )


@analytics_bp.route("/reports/export", methods=["GET"])
def export_csv_report():
    students = Student.query.order_by(Student.roll_number.asc()).all()

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(
        [
            "Roll Number",
            "Student Name",
            "Email",
            "Department",
            "Semester",
            "Attendance (%)",
            "Previous Exam Marks (%)",
            "Assignment Marks (%)",
            "Internal Marks (%)",
            "Predicted Category",
            "Risk Level",
            "Prediction Score",
        ]
    )

    for s in students:
        rec = s.academic_records[0] if s.academic_records else None
        pred = s.predictions[0] if s.predictions else None
        writer.writerow(
            [
                s.roll_number,
                s.student_name,
                s.email,
                s.department,
                s.semester,
                round(rec.attendance_percentage, 2) if rec else "",
                round(rec.previous_exam_marks, 2) if rec else "",
                round(rec.assignment_marks, 2) if rec else "",
                round(rec.internal_marks, 2) if rec else "",
                pred.predicted_category if pred else "",
                pred.risk_level if pred else "",
                round(pred.prediction_score, 4) if pred else "",
            ]
        )

    csv_data = output.getvalue()
    output.close()

    return Response(
        csv_data,
        mimetype="text/csv",
        headers={
            "Content-Disposition": "attachment; filename=student_performance_report.csv"
        },
    )


@analytics_bp.route("/reports/export-pdf", methods=["GET"])
def export_pdf_report():
    students = Student.query.order_by(Student.roll_number.asc()).all()

    pdf = FPDF(orientation="L", unit="mm", format="A4")
    pdf.set_auto_page_break(auto=True, margin=12)
    pdf.add_page()

    pdf.set_font("Helvetica", "B", 15)
    pdf.cell(0, 10, "Student Performance Prediction System - Academic Report", ln=True)
    pdf.set_font("Helvetica", "", 9)
    pdf.cell(0, 6, f"Total Students: {len(students)}", ln=True)
    pdf.ln(3)

    headers = [
        ("Roll No", 30),
        ("Student Name", 48),
        ("Dept", 18),
        ("Sem", 14),
        ("Attendance", 26),
        ("Exam Marks", 26),
        ("Assignment", 26),
        ("Internal", 24),
        ("Category", 30),
        ("Risk", 22),
    ]

    pdf.set_font("Helvetica", "B", 9)
    pdf.set_fill_color(241, 245, 249)
    for title, width in headers:
        pdf.cell(width, 8, title, border=1, fill=True)
    pdf.ln()

    pdf.set_font("Helvetica", "", 8.5)
    for s in students:
        rec = s.academic_records[0] if s.academic_records else None
        pred = s.predictions[0] if s.predictions else None
        row = [
            s.roll_number,
            s.student_name[:26],
            s.department,
            str(s.semester),
            f"{rec.attendance_percentage:.1f}%" if rec else "-",
            f"{rec.previous_exam_marks:.1f}%" if rec else "-",
            f"{rec.assignment_marks:.1f}%" if rec else "-",
            f"{rec.internal_marks:.1f}%" if rec else "-",
            pred.predicted_category if pred else "-",
            pred.risk_level if pred else "-",
        ]
        for (_, width), val in zip(headers, row):
            pdf.cell(width, 7, val, border=1)
        pdf.ln()

    pdf_bytes = bytes(pdf.output())
    return Response(
        pdf_bytes,
        mimetype="application/pdf",
        headers={
            "Content-Disposition": "attachment; filename=student_performance_report.pdf"
        },
    )
