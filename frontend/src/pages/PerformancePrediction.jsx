import React, { useEffect, useState } from 'react';
import { TrendingUp } from 'lucide-react';
import { api } from '../services/api';
import StatusBadge from '../components/StatusBadge';

export default function PerformancePrediction() {
  const [students, setStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [attendance, setAttendance] = useState('78');
  const [examMarks, setExamMarks] = useState('72');
  const [assignmentMarks, setAssignmentMarks] = useState('76');
  const [internalMarks, setInternalMarks] = useState('74');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api
      .getStudents()
      .then((data) => setStudents(data.students || []))
      .catch(() => {});
  }, []);

  const handleStudentSelect = (e) => {
    const id = e.target.value;
    setSelectedStudentId(id);
    const found = students.find((s) => String(s.id) === id);
    if (found?.latest_record) {
      setAttendance(String(found.latest_record.attendance_percentage));
      setExamMarks(String(found.latest_record.previous_exam_marks));
      setAssignmentMarks(String(found.latest_record.assignment_marks ?? 75));
      setInternalMarks(String(found.latest_record.internal_marks ?? 75));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = {
        attendance_percentage: Number(attendance),
        previous_exam_marks: Number(examMarks),
        assignment_marks: Number(assignmentMarks),
        internal_marks: Number(internalMarks),
      };
      if (selectedStudentId) {
        payload.student_id = Number(selectedStudentId);
      }
      const res = await api.predictPerformance(payload);
      setResult(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Performance Prediction</h1>
          <p className="page-subtitle">
            Predict academic performance using the trained Scikit-learn model (saved via Joblib).
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Input Features</h2>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="form-group mb-4">
              <label className="form-label">Link to Student (Optional — saves to database)</label>
              <select
                className="form-control"
                value={selectedStudentId}
                onChange={handleStudentSelect}
              >
                <option value="">Custom Input (Not linked to a student)</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.roll_number} &mdash; {s.student_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Attendance Percentage (0–100)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  className="form-control"
                  value={attendance}
                  onChange={(e) => setAttendance(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Previous Exam Marks (0–100)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  className="form-control"
                  value={examMarks}
                  onChange={(e) => setExamMarks(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Assignment Marks (0–100)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  className="form-control"
                  value={assignmentMarks}
                  onChange={(e) => setAssignmentMarks(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Internal Marks (0–100)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  className="form-control"
                  value={internalMarks}
                  onChange={(e) => setInternalMarks(e.target.value)}
                  required
                />
              </div>
            </div>

            <div style={{ marginTop: '16px' }}>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                <TrendingUp size={16} />
                {loading ? 'Predicting...' : 'Predict Performance'}
              </button>
            </div>
          </form>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Prediction Result</h2>
          </div>
          {!result ? (
            <p style={{ color: 'var(--text-secondary)' }}>
              Enter the 4 academic features and click <strong>Predict Performance</strong>.
            </p>
          ) : (
            <div>
              <div className="detail-row">
                <span className="detail-label">Predicted Category</span>
                <span className="detail-value">
                  <StatusBadge category={result.predicted_category} />
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Academic Risk Level</span>
                <span className="detail-value">{result.risk_level}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Model Confidence</span>
                <span className="detail-value">
                  {(result.confidence_score * 100).toFixed(1)}%
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Model Version</span>
                <span className="detail-value">{result.model_version}</span>
              </div>

              {result.category_explanation && (
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '12px' }}>
                  {result.category_explanation}
                </p>
              )}

              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '6px' }}>
                Note: Model confidence reflects class probability on synthetic training patterns, not
                guaranteed real-world accuracy.
              </p>

              <h3 style={{ fontSize: '0.88rem', fontWeight: 600, marginTop: '16px', marginBottom: '8px' }}>
                Personalized Study Recommendations
              </h3>
              <ul className="rec-list">
                {result.recommendations.map((rec, i) => (
                  <li key={i}>{rec}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
