import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Edit2, Trash2 } from 'lucide-react';
import { api } from '../services/api';
import StatusBadge from '../components/StatusBadge';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function StudentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({});
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadStudent = () => {
    setLoading(true);
    api
      .getStudent(id)
      .then((data) => {
        const s = data.student;
        setStudent(s);
        setForm({
          student_name: s.student_name,
          email: s.email,
          department: s.department,
          semester: s.semester,
          attendance_percentage: s.latest_record?.attendance_percentage ?? '',
          previous_exam_marks: s.latest_record?.previous_exam_marks ?? '',
          assignment_marks: s.latest_record?.assignment_marks ?? 0,
          internal_marks: s.latest_record?.internal_marks ?? 0,
        });
        setError('');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadStudent();
  }, [id]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!EMAIL_REGEX.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    try {
      await api.updateStudent(id, {
        student_name: form.student_name.trim(),
        email: form.email.trim(),
        department: form.department,
        semester: Number(form.semester),
        attendance_percentage: Number(form.attendance_percentage),
        previous_exam_marks: Number(form.previous_exam_marks),
        assignment_marks: Number(form.assignment_marks),
        internal_marks: Number(form.internal_marks),
      });
      setEditMode(false);
      setMessage('Student record updated and new prediction saved.');
      loadStudent();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${student.student_name}" and all associated records?`)) return;
    try {
      await api.deleteStudent(id);
      navigate('/students');
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="card">Loading student details...</div>;
  if (error && !student) return <div className="alert alert-error">{error}</div>;
  if (!student) return null;

  const rec = student.latest_record;
  const pred = student.latest_prediction;
  const predictions = student.predictions || [];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{student.student_name}</h1>
          <p className="page-subtitle">
            {student.roll_number} &middot; {student.department} &middot; Semester {student.semester}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-outline" onClick={() => navigate('/students')}>
            <ArrowLeft size={15} /> Back
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setEditMode(!editMode);
              setMessage('');
            }}
          >
            <Edit2 size={15} /> {editMode ? 'Cancel Edit' : 'Edit Record'}
          </button>
          <button type="button" className="btn btn-danger" onClick={handleDelete}>
            <Trash2 size={15} /> Delete
          </button>
        </div>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {editMode && (
        <div className="card mb-4">
          <div className="card-header">
            <h2 className="card-title">Edit Student &amp; Academic Record</h2>
          </div>
          <form onSubmit={handleUpdate}>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Student Name</label>
                <input
                  className="form-control"
                  value={form.student_name}
                  onChange={(e) => setForm({ ...form, student_name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  className="form-control"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Department</label>
                <select
                  className="form-control"
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                >
                  <option value="CSBS">CSBS</option>
                  <option value="CSE">CSE</option>
                  <option value="IT">IT</option>
                  <option value="ECE">ECE</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Semester (1–8)</label>
                <input
                  type="number"
                  min="1"
                  max="8"
                  className="form-control"
                  value={form.semester}
                  onChange={(e) => setForm({ ...form, semester: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Attendance (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  className="form-control"
                  value={form.attendance_percentage}
                  onChange={(e) => setForm({ ...form, attendance_percentage: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Previous Exam Marks (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  className="form-control"
                  value={form.previous_exam_marks}
                  onChange={(e) => setForm({ ...form, previous_exam_marks: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Assignment Marks (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  className="form-control"
                  value={form.assignment_marks}
                  onChange={(e) => setForm({ ...form, assignment_marks: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Internal Marks (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  className="form-control"
                  value={form.internal_marks}
                  onChange={(e) => setForm({ ...form, internal_marks: e.target.value })}
                  required
                />
              </div>
            </div>
            <div style={{ marginTop: '16px' }}>
              <button type="submit" className="btn btn-primary">
                <Save size={15} /> Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Student Information</h2>
          </div>
          <div className="detail-row">
            <span className="detail-label">Roll Number</span>
            <span className="detail-value">{student.roll_number}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Email</span>
            <span className="detail-value">{student.email}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Department</span>
            <span className="detail-value">{student.department}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Semester</span>
            <span className="detail-value">{student.semester}</span>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Academic Performance &amp; Attendance</h2>
          </div>
          <div className="detail-row">
            <span className="detail-label">Attendance</span>
            <span className="detail-value">
              {rec ? `${rec.attendance_percentage}%` : 'N/A'}
            </span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Previous Exam Marks</span>
            <span className="detail-value">
              {rec ? `${rec.previous_exam_marks}%` : 'N/A'}
            </span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Assignment Marks</span>
            <span className="detail-value">
              {rec ? `${rec.assignment_marks}%` : 'N/A'}
            </span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Internal Marks</span>
            <span className="detail-value">
              {rec ? `${rec.internal_marks}%` : 'N/A'}
            </span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Latest Prediction</span>
            <span className="detail-value">
              <StatusBadge category={pred?.predicted_category} />
            </span>
          </div>
        </div>
      </div>

      <div className="card mt-4">
        <div className="card-header">
          <h2 className="card-title">Prediction History</h2>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Predicted Category</th>
                <th>Risk Level</th>
                <th>Prediction Score</th>
                <th>Model Version</th>
              </tr>
            </thead>
            <tbody>
              {predictions.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '20px' }}>
                    No prediction history recorded yet.
                  </td>
                </tr>
              ) : (
                predictions.map((p) => (
                  <tr key={p.id}>
                    <td>{p.created_at ? p.created_at.slice(0, 10) : '-'}</td>
                    <td>
                      <StatusBadge category={p.predicted_category} />
                    </td>
                    <td>{p.risk_level}</td>
                    <td>{(p.prediction_score * 100).toFixed(1)}%</td>
                    <td>{p.model_version}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
