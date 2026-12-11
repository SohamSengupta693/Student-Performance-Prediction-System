# Student Performance Prediction System

A full-stack academic analytics and Machine Learning web application built for a **B.Tech Computer Science and Business Systems (CSBS)** project demonstration. The system analyzes student attendance and assessment records, predicts academic performance categories, flags at-risk students early, and provides personalized study recommendations.

---

## 1. Problem Statement & Objectives

### Problem Statement
Educational institutions often identify academically struggling students only after final examination results are published, leaving little time for timely intervention. Manual tracking across attendance registers and internal assessment sheets is slow and error-prone.

### Objectives
- Centralize student profiles, attendance, and assessment marks in a relational SQLite database.
- Predict student performance categories (**Excellent**, **Good**, **Average**, **At Risk**) using a trained Scikit-learn classification model.
- Automatically flag at-risk students based on ML predictions, low attendance, or declining marks.
- Provide actionable, personalized study recommendations.
- Deliver an intuitive, pure-CSS academic dashboard with interactive Chart.js visualizations and downloadable CSV/PDF reports.

---

## 2. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18 (Vite), React Router DOM, HTML5, Pure CSS3 (CSS Grid & Flexbox, no CSS frameworks), Chart.js (`react-chartjs-2`), Lucide React |
| **Backend** | Python, Flask, Flask-SQLAlchemy, Flask-Migrate, Flask-CORS, FPDF2 |
| **Database** | SQLite with SQLAlchemy ORM |
| **Machine Learning** | Pandas, NumPy, Scikit-learn, Joblib |

---

## 3. System Architecture

```text
React (Vite) Frontend  <-- REST JSON APIs (/api/*) -->  Flask Backend
                                                           ├── SQLAlchemy ORM  --> SQLite (student_performance.db)
                                                           └── Joblib ML Model --> RandomForestClassifier
```

- **Frontend (`frontend/`):** Single-page application with a collapsible sidebar, responsive pure-CSS layout, and centralized `api.js` service.
- **Backend (`backend/`):** Modular Flask application factory (`app.py`) with Blueprints for `students`, `predictions`, and `analytics`.

---

## 4. Core Features

1. **Academic Dashboard:** Live KPI cards (Total Students, Average Marks, Average Attendance, At-Risk Students), performance distribution chart, attendance overview, and recent student activity.
2. **Student Management:** Add, view, edit, and delete student records; search by name/roll number; filter by semester; sort by attendance/marks; pagination.
3. **Performance Prediction:** Interactive ML predictor using 4 features (`attendance_percentage`, `previous_exam_marks`, `assignment_marks`, `internal_marks`), returning category, risk level, confidence score, and personalized study recommendations.
4. **At-Risk Analysis:** Highlights students classified as `At Risk`, with attendance `< 75%`, exam marks `< 50%`, or declining marks, along with explicit risk reasons.
5. **Analytics & Reports:** Bar, Pie, Line (semester-wise comparison), and Scatter (attendance vs. marks) charts, plus downloadable **CSV** and **PDF** reports.

---

## 5. Database Schema (SQLite + SQLAlchemy)

- **`students`**: `id` (PK), `student_name`, `roll_number` (Unique), `department`, `semester`, `email` (Unique), `created_at`
- **`academic_records`**: `id` (PK), `student_id` (FK -> `students.id`), `attendance_percentage`, `previous_exam_marks`, `assignment_marks`, `internal_marks`, `created_at`
- **`prediction_results`**: `id` (PK), `student_id` (FK -> `students.id`), `predicted_category`, `risk_level`, `prediction_score`, `model_version`, `created_at`

---

## 6. Machine Learning Methodology

- **Dataset:** Clearly labeled **synthetic** academic dataset (`1,000` samples, `random_state=42`) generated in `backend/ml/dataset.py` for development and demonstration.
- **Split:** 80% training (`800` samples) / 20% testing (`200` samples), stratified by category.
- **Model Comparison (`backend/ml/train.py`):**
  - `LogisticRegression` (with `StandardScaler`): `86.0%` accuracy (`0.8596` weighted F1)
  - `GradientBoostingClassifier`: `96.5%` accuracy (`0.9650` weighted F1)
  - `RandomForestClassifier` (**Selected**): `97.0%` accuracy (`0.9697` weighted F1)
- **Persistence:** Saved via `joblib` to `backend/ml/model_artifacts/performance_model.joblib` and loaded once at Flask startup.

---

## 7. Installation & Execution Instructions

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm

### Step 1: Backend Setup
```powershell
cd backend
pip install -r requirements.txt
```

### Step 2: Train ML Model & Initialize Database
```powershell
# Train and save the Scikit-learn model
python -m ml.train

# Initialize SQLite database and seed sample students
python init_db.py
```

*(Optional — if running Flask-Migrate commands manually:)*
```powershell
$env:FLASK_APP="app.py"
flask db upgrade
```

### Step 3: Start the Flask Backend
```powershell
python app.py
```
The backend API runs at `http://127.0.0.1:5000`.

### Step 4: Frontend Setup & Start (in a second terminal)
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser. Vite proxies `/api` requests to `http://127.0.0.1:5000`.

---

## 8. Limitations & Future Scope

- **Synthetic Data:** Current ML metrics reflect synthetic training patterns rather than historical institutional data.
- **Future Scope:** Role-based authentication (faculty/admin), real institutional LMS/ERP data import, and automated email/SMS alerts for at-risk students.
