import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AddStudent() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    student_name: '',
    roll_number: '',
    department: 'CSBS',
    semester: 5,
    email: '',
    attendance_percentage: '',
    previous_exam_marks: '',
    assignment_marks: '',
    internal_marks: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validateForm = () => {
    if (!form.student_name.trim()) return 'Student name is required.';
    if (!form.roll_number.trim()) return 'Roll number is required.';
    if (!EMAIL_REGEX.test(form.email.trim())) return 'Please enter a valid email address.';

    const sem = Number(form.semester);
    if (!Number.isInteger(sem) || sem < 1 || sem > 8) return 'Semester must be between 1 and 8.';

    const checks = [
      ['Attendance percentage', form.attendance_percentage],
      ['Previous exam marks', form.previous_exam_marks],
      ['Assignment marks', form.assignment_marks],
      ['Internal marks', form.internal_marks],
    ];
    for (const [label, val] of checks) {
      const num = Number(val);
      if (val === '' || Number.isNaN(num) || num < 0 || num > 100) {
        return `${label} must be between 0 and 100.`;
      }
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const res = await api.createStudent({
        student_name: form.student_name.trim(),
        roll_number: form.roll_number.trim(),
        department: form.department,
        semester: Number(form.semester),
        email: form.email.trim(),
        attendance_percentage: Number(form.attendance_percentage),
        previous_exam_marks: Number(form.previous_exam_marks),
        assignment_marks: Number(form.assignment_marks),
        internal_marks: Number(form.internal_marks),
      });
      navigate(`/students/${res.student.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Add Student</h1>
          <p className="page-subtitle">
            Register a new student and save academic records to the database.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Student Name</label>
              <input
                name="student_name"
                className="form-control"
                required
                value={form.student_name}
                onChange={handleChange}
                placeholder="e.g. Riya Sen"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Roll Number</label>
              <input
                name="roll_number"
                className="form-control"
                required
                value={form.roll_number}
                onChange={handleChange}
                placeholder="e.g. CSBS2024010"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                name="email"
                className="form-control"
                required
                value={form.email}
                onChange={handleChange}
                placeholder="riya.sen@college.edu"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Department</label>
              <select
                name="department"
                className="form-control"
                value={form.department}
                onChange={handleChange}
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
                name="semester"
                min="1"
                max="8"
                className="form-control"
                required
                value={form.semester}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Attendance Percentage (0–100)</label>
              <input
                type="number"
                name="attendance_percentage"
                min="0"
                max="100"
                step="0.1"
                className="form-control"
                required
                value={form.attendance_percentage}
                onChange={handleChange}
                placeholder="e.g. 82.5"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Previous Examination Marks (0–100)</label>
              <input
                type="number"
                name="previous_exam_marks"
                min="0"
                max="100"
                step="0.1"
                className="form-control"
                required
                value={form.previous_exam_marks}
                onChange={handleChange}
                placeholder="e.g. 76.0"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Assignment Marks (0–100)</label>
              <input
                type="number"
                name="assignment_marks"
                min="0"
                max="100"
                step="0.1"
                className="form-control"
                required
                value={form.assignment_marks}
                onChange={handleChange}
                placeholder="e.g. 80.0"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Internal Marks (0–100)</label>
              <input
                type="number"
                name="internal_marks"
                min="0"
                max="100"
                step="0.1"
                className="form-control"
                required
                value={form.internal_marks}
                onChange={handleChange}
                placeholder="e.g. 78.0"
              />
            </div>
          </div>

          <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save Student'}
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => navigate('/students')}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
